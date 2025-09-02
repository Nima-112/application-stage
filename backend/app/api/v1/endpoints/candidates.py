from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app import models, schemas
from app.api import deps
import uuid
import os

router = APIRouter()

@router.post("/me/cv", response_model=schemas.Candidate)
async def upload_cv(
    db: Session = Depends(deps.get_db),
    file: UploadFile = File(...),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Upload a CV for the current candidate.
    """
    candidate = db.query(models.candidate.Candidat).filter(models.candidate.Candidat.user_id == current_user.id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    uploads_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "uploads", "cv")
    os.makedirs(uploads_dir, exist_ok=True)
    file_ext = os.path.splitext(file.filename)[1]
    file_name = f"cv_{current_user.id}{file_ext}"
    file_path = os.path.join(uploads_dir, file_name)
    with open(file_path, "wb") as f:
        f.write(await file.read())
    
    candidate.cv_path = f"/uploads/cv/{file_name}"
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    return candidate

@router.put("/me", response_model=schemas.Candidate)
async def update_candidate_me(
    candidate_in: schemas.CandidateUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Update current candidate's details.
    """
    candidate = db.query(models.candidate.Candidat).filter(models.candidate.Candidat.user_id == current_user.id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    for field, value in candidate_in.dict(exclude_unset=True).items():
        setattr(candidate, field, value)
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    return candidate

@router.get("/me/profile", response_model=schemas.CandidateProfile)
async def get_my_profile(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
):
    """
    Retrieve current candidate's complete profile.
    """
    candidate = db.query(models.candidate.Candidat).filter(models.candidate.Candidat.user_id == current_user.id).first()

    if not candidate:
        # If candidate profile does not exist, create it
        db_candidate = models.candidate.Candidat(
            user_id=current_user.id,
            # Initialize other fields with default values if necessary
            current_job_title="",
            years_of_experience=0,
            education_level="",
            preferred_job_type="CDI",
            preferred_location="",
            preferred_salary="",
            linkedin_url="",
            github_url="",
            cv_path="",
            portfolio_url="",
            match_score=0,
        )
        db.add(db_candidate)
        db.commit()
        db.refresh(db_candidate)
        candidate = db_candidate # Assign the newly created candidate

    # Explicitly load relationships
    db.refresh(candidate) # Refresh to ensure relationships are loaded

    # Fetch educations, experiences, and languages directly associated with the candidate
    educations = db.query(models.education.Education).filter(models.education.Education.candidate_id == candidate.user_id).all()
    experiences = db.query(models.experience.Experience).filter(models.experience.Experience.candidate_id == candidate.user_id).all()
    languages = db.query(models.language.Language).filter(models.language.Language.candidate_id == candidate.user_id).all()

    return schemas.CandidateProfile(
        user=current_user,
        candidate=candidate,
        educations=educations,
        experiences=experiences,
        languages=languages,
    )

@router.post("/me/educations/", response_model=schemas.Education)
async def create_candidate_education(
    education_in: schemas.EducationCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Create a new education entry for the current candidate.
    """
    # Ensure the education is for the current user's candidate profile
    if education_in.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to create education for this candidate")
    
    # Generate a unique ID for the education entry
    education_data = education_in.dict()
    education_data["id"] = str(uuid.uuid4())

    db_education = models.education.Education(**education_data)
    db.add(db_education)
    db.commit()
    db.refresh(db_education)
    return db_education

@router.put("/me/educations/{education_id}", response_model=schemas.Education)
async def update_candidate_education(
    education_id: str,
    education_in: schemas.EducationUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Update an existing education entry for the current candidate.
    """
    education = db.query(models.education.Education).filter(
        models.education.Education.id == education_id,
        models.education.Education.candidate_id == current_user.id
    ).first()

    if not education:
        raise HTTPException(status_code=404, detail="Education entry not found or not authorized")

    for field, value in education_in.dict(exclude_unset=True).items():
        setattr(education, field, value)
    db.add(education)
    db.commit()
    db.refresh(education)
    return education

@router.delete("/me/educations/{education_id}", response_model=schemas.Education)
async def delete_candidate_education(
    education_id: str,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Delete an education entry for the current candidate.
    """
    education = db.query(models.education.Education).filter(
        models.education.Education.id == education_id,
        models.education.Education.candidate_id == current_user.id
    ).first()

    if not education:
        raise HTTPException(status_code=404, detail="Education entry not found or not authorized")

    db.delete(education)
    db.commit()
    return education

@router.post("/me/experiences/", response_model=schemas.Experience)
async def create_candidate_experience(
    experience_in: schemas.ExperienceCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Create a new experience entry for the current candidate.
    """
    if experience_in.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to create experience for this candidate")
    
    experience_data = experience_in.dict()
    experience_data["id"] = str(uuid.uuid4())

    db_experience = models.experience.Experience(**experience_data)
    db.add(db_experience)
    db.commit()
    db.refresh(db_experience)
    return db_experience

@router.put("/me/experiences/{experience_id}", response_model=schemas.Experience)
async def update_candidate_experience(
    experience_id: str,
    experience_in: schemas.ExperienceUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Update an existing experience entry for the current candidate.
    """
    experience = db.query(models.experience.Experience).filter(
        models.experience.Experience.id == experience_id,
        models.experience.Experience.candidate_id == current_user.id
    ).first()

    if not experience:
        raise HTTPException(status_code=404, detail="Experience entry not found or not authorized")

    for field, value in experience_in.dict(exclude_unset=True).items():
        setattr(experience, field, value)
    db.add(experience)
    db.commit()
    db.refresh(experience)
    return experience

@router.delete("/me/experiences/{experience_id}", response_model=schemas.Experience)
async def delete_candidate_experience(
    experience_id: str,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Delete an experience entry for the current candidate.
    """
    experience = db.query(models.experience.Experience).filter(
        models.experience.Experience.id == experience_id,
        models.experience.Experience.candidate_id == current_user.id
    ).first()

    if not experience:
        raise HTTPException(status_code=404, detail="Experience entry not found or not authorized")

    db.delete(experience)
    db.commit()
    return experience

@router.post("/me/languages/", response_model=schemas.Language)
async def create_candidate_language(
    language_in: schemas.LanguageCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Create a new language entry for the current candidate.
    """
    if language_in.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to create language for this candidate")

    language_data = language_in.dict()
    language_data["id"] = str(uuid.uuid4())

    db_language = models.language.Language(**language_data)
    db.add(db_language)
    db.commit()
    db.refresh(db_language)
    return db_language

@router.put("/me/languages/{language_id}", response_model=schemas.Language)
async def update_candidate_language(
    language_id: str,
    language_in: schemas.LanguageUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Update an existing language entry for the current candidate.
    """
    language = db.query(models.language.Language).filter(
        models.language.Language.id == language_id,
        models.language.Language.candidate_id == current_user.id
    ).first()

    if not language:
        raise HTTPException(status_code=404, detail="Language entry not found or not authorized")

    for field, value in language_in.dict(exclude_unset=True).items():
        setattr(language, field, value)
    db.add(language)
    db.commit()
    db.refresh(language)
    return language

@router.delete("/me/languages/{language_id}", response_model=schemas.Language)
async def delete_candidate_language(
    language_id: str,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_candidate),
):
    """
    Delete a language entry for the current candidate.
    """
    language = db.query(models.language.Language).filter(
        models.language.Language.id == language_id,
        models.language.Language.candidate_id == current_user.id
    ).first()

    if not language:
        raise HTTPException(status_code=404, detail="Language entry not found or not authorized")

    db.delete(language)
    db.commit()
    return language