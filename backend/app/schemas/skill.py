from typing import Optional, List

from pydantic import BaseModel

from app.models.skill import SkillLevel


# Schéma de base pour Skill
class SkillBase(BaseModel):
    name: str


# Schéma pour la création d'une compétence
class SkillCreate(SkillBase):
    pass


# Schéma pour la mise à jour d'une compétence
class SkillUpdate(BaseModel):
    name: Optional[str] = None


# Schéma pour la réponse de compétence
class Skill(SkillBase):
    id: str

    class Config:
        from_attributes = True


# Schéma pour la liste des compétences
class SkillList(BaseModel):
    skills: List[Skill]
    total: int


# Schéma de base pour ApplicationSkill
class ApplicationSkillBase(BaseModel):
    skill_id: str
    level: SkillLevel


# Schéma pour la création d'une compétence de candidature
class ApplicationSkillCreate(ApplicationSkillBase):
    pass


# Schéma pour la mise à jour d'une compétence de candidature
class ApplicationSkillUpdate(BaseModel):
    level: Optional[SkillLevel] = None


# Schéma pour la réponse de compétence de candidature
class ApplicationSkill(ApplicationSkillBase):
    id: str
    job_application_id: str
    skill: Skill

    class Config:
        from_attributes = True