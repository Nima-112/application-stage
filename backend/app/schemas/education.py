from datetime import datetime
from typing import Optional

from pydantic import BaseModel


# Schéma de base pour Education
class EducationBase(BaseModel):
    institution: str
    degree: str
    field_of_study: str
    start_date: datetime
    end_date: Optional[datetime] = None
    description: Optional[str] = None


# Schéma pour la création d'une éducation
class EducationCreate(EducationBase):
    candidate_id: str


# Schéma pour la mise à jour d'une éducation
class EducationUpdate(BaseModel):
    pass


# Schéma pour la réponse d'éducation
class Education(EducationBase):
    id: str
    candidate_id: str

    class Config:
        from_attributes = True