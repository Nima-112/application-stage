from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field

from app.models.job_application import ApplicationStatus
from app.schemas.user import User
from app.schemas.job_offer import JobOffer
from app.schemas.education import Education, EducationCreate
from app.schemas.experience import Experience, ExperienceCreate
from app.schemas.skill import ApplicationSkill, ApplicationSkillCreate


# Schéma de base pour JobApplication
class JobApplicationBase(BaseModel):
    cv: str  # URL du CV
    cover_letter: Optional[str] = None
    status: ApplicationStatus = ApplicationStatus.PENDING


# Schéma pour la création d'une candidature
class JobApplicationCreate(JobApplicationBase):
    job_offer_id: str
    education: List[EducationCreate] = Field(default_factory=list)
    experiences: List[ExperienceCreate] = Field(default_factory=list)
    skills: List[ApplicationSkillCreate] = Field(default_factory=list)


# Schéma pour la mise à jour d'une candidature
class JobApplicationUpdate(BaseModel):
    cv: Optional[str] = None
    cover_letter: Optional[str] = None
    status: Optional[ApplicationStatus] = None
    interview_score: Optional[float] = None
    interview_report: Optional[str] = None


# Schéma pour la réponse de candidature
class JobApplication(JobApplicationBase):
    id: str
    candidate_id: str
    job_offer_id: str
    interview_score: Optional[float] = None
    interview_report: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Schéma pour la réponse de candidature avec les détails du candidat et de l'offre
class JobApplicationWithDetails(JobApplication):
    candidate: User
    job_offer: JobOffer
    education: List[Education] = []
    experiences: List[Experience] = []
    skills: List[ApplicationSkill] = []

    class Config:
        from_attributes = True


# Schéma pour la liste des candidatures
class JobApplicationList(BaseModel):
    job_applications: List[JobApplication]
    total: int