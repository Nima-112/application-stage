import uuid
from typing import Any, List, Dict

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app import models, schemas
from app.api import deps

router = APIRouter()


@router.get("/test", response_model=Dict[str, Any])
async def test_job_offers(db: Session = Depends(deps.get_db)) -> Any:
    """
    Test endpoint to retrieve job offers directly.
    """
    try:
        # Récupérer les offres d'emploi directement avec SQLAlchemy
        job_offers_raw = db.query(models.JobOffer).limit(10).all()
        
        # Convertir les résultats en dictionnaire
        job_offers = []
        for offer in job_offers_raw:
            job_offers.append({
                "id": offer.id,
                "title": offer.title,
                "job_type": offer.job_type
            })
        
        return {"status": "success", "job_offers": job_offers}
    except Exception as e:
        return {"status": "error", "message": str(e)}


@router.get("/", response_model=List[schemas.JobOffer])
async def read_job_offers(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    status: str = None,
    search: str = Query(None, description="Search in title, company, requirements"),
    location: str = Query(None, description="Filter by location"),
) -> Any:
    """
    Retrieve job offers.
    """
    query = db.query(models.JobOffer)
    
    if status:
        query = query.filter(models.JobOffer.status == status)
    
    if location:
        query = query.filter(models.JobOffer.location.ilike(f"%{location}%"))
    
    if search:
        like = f"%{search}%"
        query = query.filter(
            or_(
                models.JobOffer.title.ilike(like),
                models.JobOffer.company.ilike(like),
                models.JobOffer.requirements.ilike(like),
                models.JobOffer.description.ilike(like),
            )
        )
    
    job_offers = query.order_by(models.JobOffer.created_at.desc()).offset(skip).limit(limit).all()
    
    return job_offers


@router.post("/", response_model=schemas.JobOffer)
async def create_job_offer(
    *,
    db: Session = Depends(deps.get_db),
    job_offer_in: schemas.JobOfferCreate,
    current_user: models.User = Depends(deps.get_current_recruiter),
) -> Any:
    """
    Create new job offer.
    """
    job_offer_id = str(uuid.uuid4())
    job_offer = models.JobOffer(
        id=job_offer_id,
        title=job_offer_in.title,
        description=job_offer_in.description,
        requirements=job_offer_in.requirements,
        location=job_offer_in.location,
        salary=job_offer_in.salary,
        company=job_offer_in.company,
        job_type=job_offer_in.job_type,
        recruiter_id=current_user.id,
        status=job_offer_in.status,
    )
    
    db.add(job_offer)
    db.commit()
    db.refresh(job_offer)
    return job_offer


@router.get("/{job_offer_id}", response_model=schemas.JobOffer)
async def read_job_offer(
    *,
    db: Session = Depends(deps.get_db),
    job_offer_id: str,
) -> Any:
    """
    Get job offer by ID.
    """
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == job_offer_id).first()
    if not job_offer:
        raise HTTPException(status_code=404, detail="Job offer not found")
    return job_offer


@router.put("/{job_offer_id}", response_model=schemas.JobOffer)
async def update_job_offer(
    *,
    db: Session = Depends(deps.get_db),
    job_offer_id: str,
    job_offer_in: schemas.JobOfferUpdate,
    current_user: models.User = Depends(deps.get_current_recruiter),
) -> Any:
    """
    Update a job offer.
    """
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == job_offer_id).first()
    if not job_offer:
        raise HTTPException(status_code=404, detail="Job offer not found")
    
    # Vérifier que l'utilisateur est le recruteur qui a créé l'offre ou un admin
    if job_offer.recruiter_id != current_user.id and current_user.role != models.user.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if job_offer_in.title is not None:
        job_offer.title = job_offer_in.title
    
    if job_offer_in.description is not None:
        job_offer.description = job_offer_in.description
    
    if job_offer_in.requirements is not None:
        job_offer.requirements = job_offer_in.requirements
    
    if job_offer_in.location is not None:
        job_offer.location = job_offer_in.location
    
    if job_offer_in.salary is not None:
        job_offer.salary = job_offer_in.salary
    
    if job_offer_in.company is not None:
        job_offer.company = job_offer_in.company
    
    if job_offer_in.job_type is not None:
        job_offer.job_type = job_offer_in.job_type
    
    if job_offer_in.status is not None:
        job_offer.status = job_offer_in.status
    
    if getattr(job_offer_in, "expiry_date", None) is not None:
        job_offer.expiry_date = job_offer_in.expiry_date
    
    db.add(job_offer)
    db.commit()
    db.refresh(job_offer)
    return job_offer


@router.delete("/{job_offer_id}", response_model=schemas.JobOffer)
async def delete_job_offer(
    *,
    db: Session = Depends(deps.get_db),
    job_offer_id: str,
    current_user: models.User = Depends(deps.get_current_recruiter),
) -> Any:
    """
    Delete a job offer.
    """
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == job_offer_id).first()
    if not job_offer:
        raise HTTPException(status_code=404, detail="Job offer not found")
    
    # Vérifier que l'utilisateur est le recruteur qui a créé l'offre ou un admin
    if job_offer.recruiter_id != current_user.id and current_user.role != models.user.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    db.delete(job_offer)
    db.commit()
    return job_offer


@router.get("/recruiter/{recruiter_id}", response_model=schemas.JobOfferList)
async def read_recruiter_job_offers(
    *,
    db: Session = Depends(deps.get_db),
    recruiter_id: str,
    skip: int = 0,
    limit: int = 100,
    status: str = None,
) -> Any:
    """
    Get all job offers for a specific recruiter.
    """
    query = db.query(models.JobOffer).filter(models.JobOffer.recruiter_id == recruiter_id)
    
    if status:
        query = query.filter(models.JobOffer.status == status)
    
    job_offers = query.offset(skip).limit(limit).all()
    total = query.count()
    
    return {"job_offers": job_offers, "total": total}