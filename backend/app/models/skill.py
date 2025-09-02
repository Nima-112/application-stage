from sqlalchemy import Column, String, Enum, ForeignKey
from sqlalchemy.orm import relationship
from enum import Enum as PyEnum

from app.db.base_class import Base


class SkillLevel(str, PyEnum):
    BEGINNER = "BEGINNER"
    INTERMEDIATE = "INTERMEDIATE"
    ADVANCED = "ADVANCED"
    EXPERT = "EXPERT"
    
    # Spécifier le nom du type énuméré dans PostgreSQL
    __enum_name__ = "skill_level"


class Skill(Base):
    id = Column(String, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    
    # Relations
    application_skills = relationship("ApplicationSkill", back_populates="skill")


class ApplicationSkill(Base):
    id = Column(String, primary_key=True, index=True)
    job_application_id = Column(String, ForeignKey("jobapplication.id"), nullable=False)
    skill_id = Column(String, ForeignKey("skill.id"), nullable=False)
    level = Column(Enum(SkillLevel, name=SkillLevel.__enum_name__), nullable=False)
    
    # Relations
    job_application = relationship("JobApplication", back_populates="skills")
    skill = relationship("Skill", back_populates="application_skills")