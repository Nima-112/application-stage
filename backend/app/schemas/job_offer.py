from datetime import datetime
from typing import Optional, List, Dict, Any

from pydantic import BaseModel

from app.models.job_offer import JobOfferStatus, JobOfferType
from app.schemas.user import User


# Schéma de base pour JobOffer
class JobOfferBase(BaseModel):
    title: str
    description: str
    requirements: str
    location: str
    salary: Optional[str] = None
    company: str
    job_type: JobOfferType = JobOfferType.CDI
    status: JobOfferStatus = JobOfferStatus.OPEN


# Schéma pour la création d'une offre d'emploi
class JobOfferCreate(JobOfferBase):
    pass


# Schéma pour la mise à jour d'une offre d'emploi
class JobOfferUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    location: Optional[str] = None
    salary: Optional[str] = None
    company: Optional[str] = None
    job_type: Optional[JobOfferType] = None
    status: Optional[JobOfferStatus] = None


# Schéma pour la réponse d'offre d'emploi
class JobOffer(JobOfferBase):
    id: str
    recruiter_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Schéma pour la réponse d'offre d'emploi avec les détails du recruteur
class JobOfferWithRecruiter(JobOffer):
    recruiter: Optional[User] = None

    class Config:
        from_attributes = True


# Schéma pour la liste des offres d'emploi
class JobOfferList(BaseModel):
    job_offers: List[JobOffer]
    total: int
    
    class Config:
        from_attributes = True