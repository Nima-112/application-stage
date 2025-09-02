
import uuid
from typing import Any, List
import os
from fastapi import APIRouter, Body, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from app import models, schemas
from app.api import deps
from app.core.security import get_password_hash

router = APIRouter()

# Endpoint to upload a profile photo for the current user
@router.post("/me/photo", response_model=schemas.User)
async def upload_profile_photo(
    db: Session = Depends(deps.get_db),
    file: UploadFile = File(...),
    current_user: models.User = Depends(deps.get_current_user),
):
    """
    Upload a profile photo for the current user.
    """
    uploads_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "uploads")
    os.makedirs(uploads_dir, exist_ok=True)
    file_ext = os.path.splitext(file.filename)[1]
    file_name = f"user_{current_user.id}{file_ext}"
    file_path = os.path.join(uploads_dir, file_name)
    print(f"DEBUG: uploads_dir: {uploads_dir}")
    print(f"DEBUG: file_name: {file_name}")
    print(f"DEBUG: file_path: {file_path}")
    with open(file_path, "wb") as f:
        f.write(await file.read())
    # Save the relative path or URL to the user's image field
    current_user.image = f"/uploads/{file_name}"
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user

# Ajouter un gestionnaire OPTIONS explicite pour le endpoint /users/
@router.options("/", include_in_schema=False)
async def options_users():
    return {"methods": ["GET", "POST", "OPTIONS"], "message": "OK"}

@router.get("/", response_model=schemas.UserList)
async def read_users(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    """
    Retrieve users.
    """
    users = db.query(models.User).offset(skip).limit(limit).all()
    total = db.query(models.User).count()
    return {"users": users, "total": total}

@router.post("/", response_model=schemas.User)
async def create_user(
    *,
    db: Session = Depends(deps.get_db),
    user_in: schemas.UserCreate,
) -> Any:
    """
    Create new user.
    """
    user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    
    user_id = str(uuid.uuid4())
    db_user = models.User(
        id=user_id,
        email=user_in.email,
        name=user_in.name,
        role=user_in.role,
        image=user_in.image,
        phone=user_in.phone,
        address=user_in.address,
        city=user_in.city,
        nationality=user_in.nationality,
        skills=user_in.skills,
        bio=user_in.bio,
    )
    db_user.set_password(user_in.password)
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    # If the user is a candidate, create a corresponding candidate entry
    if user_in.role == models.user.UserRole.CANDIDATE:
        db_candidate = models.candidate.Candidat(
            user_id=db_user.id, # Link to the newly created user
            # You can initialize other candidate-specific fields here if needed
            # For example, preferred_job_type="CDI", etc.
        )
        db.add(db_candidate)
        db.commit()
        db.refresh(db_candidate)

    return db_user

@router.get("/me", response_model=schemas.User)
async def read_user_me(
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Get current user.
    """
    return current_user

@router.put("/me", response_model=schemas.User)
async def update_user_me(
    *,
    db: Session = Depends(deps.get_db),
    user_in: schemas.UserUpdate,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Update own user.
    """
    if user_in.email is not None:
        user = db.query(models.User).filter(models.User.email == user_in.email).first()
        if user and user.id != current_user.id:
            raise HTTPException(
                status_code=400,
                detail="The user with this email already exists in the system.",
            )

    if user_in.password is not None:
        current_user.hashed_password = get_password_hash(user_in.password)

    if user_in.email is not None:
        current_user.email = user_in.email

    if user_in.name is not None:
        current_user.name = user_in.name

    if user_in.image is not None:
        current_user.image = user_in.image

    # if user_in.cnie is not None:
    #     current_user.cnie = user_in.cnie # cnie moved to candidate

    if user_in.phone is not None:
        current_user.phone = user_in.phone

    if user_in.address is not None:
        current_user.address = user_in.address

    if user_in.city is not None:
        current_user.city = user_in.city

    if user_in.nationality is not None:
        current_user.nationality = user_in.nationality

    if user_in.skills is not None:
        current_user.skills = user_in.skills

    if user_in.bio is not None:
        current_user.bio = user_in.bio

    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user

@router.get("/{user_id}", response_model=schemas.User)
async def read_user_by_id(
    user_id: str,
    current_user: models.User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    Get a specific user by id.
    Recruiters can access candidate profiles if the candidate applied to their offers.
    """
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=404,
            detail="The user with this id does not exist in the system",
        )
    
    # Admins can read any user, and users can read themselves
    if current_user.role == models.user.UserRole.ADMIN or current_user.id == user_id:
        return user
    
    # Recruiters: allow access to candidates who applied to their job offers
    if current_user.role == models.user.UserRole.RECRUITER:
        applied = (
            db.query(models.JobApplication)
            .join(models.JobOffer, models.JobApplication.job_offer_id == models.JobOffer.id)
            .filter(
                models.JobApplication.candidate_id == user_id,
                models.JobOffer.recruiter_id == current_user.id,
            )
            .first()
        )
        if applied:
            return user
    
    raise HTTPException(
        status_code=403,
        detail="The user doesn't have enough privileges",
    )

@router.put("/{user_id}", response_model=schemas.User)
async def update_user(
    *,
    db: Session = Depends(deps.get_db),
    user_id: str,
    user_in: schemas.UserUpdate,
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    """
    Update a user.
    """
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user with this id does not exist in the system",
        )
    
    if user_in.email is not None:
        email_exists = db.query(models.User).filter(
            models.User.email == user_in.email,
            models.User.id != user_id
        ).first()
        if email_exists:
            raise HTTPException(
                status_code=400,
                detail="The user with this email already exists in the system.",
            )
        user.email = user_in.email
    
    if user_in.password is not None:
        user.hashed_password = get_password_hash(user_in.password)
    
    if user_in.name is not None:
        user.name = user_in.name
    
    if user_in.image is not None:
        user.image = user_in.image
    
    # if user_in.cnie is not None:
    #     user.cnie = user_in.cnie # cnie moved to candidate
    
    if user_in.phone is not None:
        user.phone = user_in.phone
    
    if user_in.address is not None:
        user.address = user_in.address
    
    if user_in.city is not None:
        user.city = user_in.city
    
    if user_in.nationality is not None:
        user.nationality = user_in.nationality
    
    if user_in.skills is not None:
        user.skills = user_in.skills
    
    if user_in.bio is not None:
        user.bio = user_in.bio

    if user_in.cv_path is not None: # Add cv_path update
        user.cv_path = user_in.cv_path
    
    db.add(user)
    db.commit()
    db.refresh(user)
    return user