from datetime import datetime
from typing import Optional

from pydantic import BaseModel


# Schéma de base pour Experience
class ExperienceBase(BaseModel):
    company: str
    position: str
    location: Optional[str] = None
    start_date: datetime
    end_date: Optional[datetime] = None
    description: Optional[str] = None


# Schéma pour la création d'une expérience
class ExperienceCreate(ExperienceBase):
    candidate_id: str


# Schéma pour la mise à jour d'une expérience
class ExperienceUpdate(ExperienceBase):
    pass


# Schéma pour la réponse d'expérience
class Experience(ExperienceBase):
    id: str
    candidate_id: str

    class Config:
        from_attributes = True