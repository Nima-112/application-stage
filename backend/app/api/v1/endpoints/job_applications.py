import uuid
from typing import Any, List

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app import models, schemas
from app.api import deps

router = APIRouter()


@router.get("/", response_model=schemas.JobApplicationList)
async def read_job_applications(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    status: str = None,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve job applications.
    """
    query = db.query(models.JobApplication)
    
    # Filtrer selon le rôle de l'utilisateur
    if current_user.role == models.user.UserRole.CANDIDATE:
        query = query.filter(models.JobApplication.candidate_id == current_user.id)
    elif current_user.role == models.user.UserRole.RECRUITER:
        query = query.join(models.JobOffer).filter(models.JobOffer.recruiter_id == current_user.id)
    
    if status:
        query = query.filter(models.JobApplication.status == status)
    
    job_applications = query.offset(skip).limit(limit).all()
    total = query.count()
    
    return {"job_applications": job_applications, "total": total}


@router.post("/", response_model=schemas.JobApplication)
async def create_job_application(
    *,
    db: Session = Depends(deps.get_db),
    job_application_in: schemas.JobApplicationCreate,
    current_user: models.User = Depends(deps.get_current_candidate),
) -> Any:
    """
    Create new job application.
    """
    # Vérifier que l'offre d'emploi existe
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == job_application_in.job_offer_id).first()
    if not job_offer:
        raise HTTPException(status_code=404, detail="Job offer not found")
    
    # Vérifier que l'utilisateur n'a pas déjà postulé à cette offre
    existing_application = db.query(models.JobApplication).filter(
        models.JobApplication.candidate_id == current_user.id,
        models.JobApplication.job_offer_id == job_application_in.job_offer_id
    ).first()
    
    if existing_application:
        raise HTTPException(status_code=400, detail="You have already applied to this job offer")
    
    # Créer la candidature
    job_application_id = str(uuid.uuid4())
    job_application = models.JobApplication(
        id=job_application_id,
        candidate_id=current_user.id,
        job_offer_id=job_application_in.job_offer_id,
        cv=job_application_in.cv,
        cover_letter=job_application_in.cover_letter,
        status=job_application_in.status,
    )
    
    db.add(job_application)
    db.commit()
    db.refresh(job_application)
    
    # Ajouter les informations d'éducation
    for edu_in in job_application_in.education:
        education = models.Education(
            id=str(uuid.uuid4()),
            job_application_id=job_application.id,
            institution=edu_in.institution,
            degree=edu_in.degree,
            field_of_study=edu_in.field_of_study,
            start_date=edu_in.start_date,
            end_date=edu_in.end_date,
            description=edu_in.description,
        )
        db.add(education)
    
    # Ajouter les informations d'expérience
    for exp_in in job_application_in.experiences:
        experience = models.Experience(
            id=str(uuid.uuid4()),
            job_application_id=job_application.id,
            company=exp_in.company,
            position=exp_in.position,
            location=exp_in.location,
            start_date=exp_in.start_date,
            end_date=exp_in.end_date,
            description=exp_in.description,
        )
        db.add(experience)
    
    # Ajouter les compétences
    for skill_in in job_application_in.skills:
        # Vérifier si la compétence existe déjà
        skill = db.query(models.Skill).filter(models.Skill.id == skill_in.skill_id).first()
        if not skill:
            raise HTTPException(status_code=404, detail=f"Skill with id {skill_in.skill_id} not found")
        
        application_skill = models.ApplicationSkill(
            id=str(uuid.uuid4()),
            job_application_id=job_application.id,
            skill_id=skill_in.skill_id,
            level=skill_in.level,
        )
        db.add(application_skill)
    
    db.commit()
    db.refresh(job_application)
    return job_application


@router.get("/{job_application_id}", response_model=schemas.JobApplicationWithDetails)
async def read_job_application(
    *,
    db: Session = Depends(deps.get_db),
    job_application_id: str,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Get job application by ID.
    """
    job_application = db.query(models.JobApplication).filter(models.JobApplication.id == job_application_id).first()
    if not job_application:
        raise HTTPException(status_code=404, detail="Job application not found")
    
    # Vérifier les permissions
    if current_user.role == models.user.UserRole.CANDIDATE and job_application.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if current_user.role == models.user.UserRole.RECRUITER:
        job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == job_application.job_offer_id).first()
        if job_offer.recruiter_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return job_application


@router.put("/{job_application_id}", response_model=schemas.JobApplication)
async def update_job_application(
    *,
    db: Session = Depends(deps.get_db),
    job_application_id: str,
    job_application_in: schemas.JobApplicationUpdate,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Update a job application.
    """
    job_application = db.query(models.JobApplication).filter(models.JobApplication.id == job_application_id).first()
    if not job_application:
        raise HTTPException(status_code=404, detail="Job application not found")
    
    # Vérifier les permissions
    if current_user.role == models.user.UserRole.CANDIDATE:
        if job_application.candidate_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not enough permissions")
        
        # Les candidats ne peuvent mettre à jour que le CV et la lettre de motivation
        if job_application_in.cv is not None:
            job_application.cv = job_application_in.cv
        
        if job_application_in.cover_letter is not None:
            job_application.cover_letter = job_application_in.cover_letter
    
    elif current_user.role in [models.user.UserRole.RECRUITER, models.user.UserRole.ADMIN]:
        # Vérifier que le recruteur est bien celui qui a créé l'offre
        if current_user.role == models.user.UserRole.RECRUITER:
            job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == job_application.job_offer_id).first()
            if job_offer.recruiter_id != current_user.id:
                raise HTTPException(status_code=403, detail="Not enough permissions")
        
        # Les recruteurs et admins peuvent mettre à jour le statut, le score et le rapport d'entretien
        if job_application_in.status is not None:
            job_application.status = job_application_in.status
        
        if job_application_in.interview_score is not None:
            job_application.interview_score = job_application_in.interview_score
        
        if job_application_in.interview_report is not None:
            job_application.interview_report = job_application_in.interview_report
    
    db.add(job_application)
    db.commit()
    db.refresh(job_application)
    return job_application


@router.delete("/{job_application_id}", response_model=schemas.JobApplication)
async def delete_job_application(
    *,
    db: Session = Depends(deps.get_db),
    job_application_id: str,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Delete a job application.
    """
    job_application = db.query(models.JobApplication).filter(models.JobApplication.id == job_application_id).first()
    if not job_application:
        raise HTTPException(status_code=404, detail="Job application not found")
    
    # Vérifier les permissions
    if current_user.role == models.user.UserRole.CANDIDATE and job_application.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if current_user.role == models.user.UserRole.RECRUITER:
        job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == job_application.job_offer_id).first()
        if job_offer.recruiter_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not enough permissions")
    
    db.delete(job_application)
    db.commit()
    return job_application


@router.get("/job-offer/{job_offer_id}", response_model=schemas.JobApplicationList)
async def read_job_offer_applications(
    *,
    db: Session = Depends(deps.get_db),
    job_offer_id: str,
    skip: int = 0,
    limit: int = 100,
    status: str = None,
    current_user: models.User = Depends(deps.get_current_recruiter),
) -> Any:
    """
    Get all applications for a specific job offer.
    """
    # Vérifier que l'offre d'emploi existe
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == job_offer_id).first()
    if not job_offer:
        raise HTTPException(status_code=404, detail="Job offer not found")
    
    # Vérifier que le recruteur est bien celui qui a créé l'offre (sauf pour les admins)
    if current_user.role == models.user.UserRole.RECRUITER and job_offer.recruiter_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    query = db.query(models.JobApplication).filter(models.JobApplication.job_offer_id == job_offer_id)
    
    if status:
        query = query.filter(models.JobApplication.status == status)
    
    job_applications = query.offset(skip).limit(limit).all()
    total = query.count()
    
    return {"job_applications": job_applications, "total": total}


@router.get("/candidate/{candidate_id}", response_model=schemas.JobApplicationList)
async def read_candidate_applications(
    *,
    db: Session = Depends(deps.get_db),
    candidate_id: str,
    skip: int = 0,
    limit: int = 100,
    status: str = None,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Get all applications for a specific candidate.
    """
    # Vérifier les permissions
    if current_user.role == models.user.UserRole.CANDIDATE and current_user.id != candidate_id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    query = db.query(models.JobApplication).filter(models.JobApplication.candidate_id == candidate_id)
    
    if status:
        query = query.filter(models.JobApplication.status == status)
    
    job_applications = query.offset(skip).limit(limit).all()
    total = query.count()
    
    return {"job_applications": job_applications, "total": total}