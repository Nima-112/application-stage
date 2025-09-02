from datetime import datetime
from enum import Enum as PyEnum
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Enum, Integer, Float
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class ApplicationStatus(str, PyEnum):
    PENDING = "PENDING"
    INTERVIEW_SCHEDULED = "INTERVIEW_SCHEDULED"
    INTERVIEW_COMPLETED = "INTERVIEW_COMPLETED"
    ACCEPTED = "ACCEPTED"
    REJECTED = "REJECTED"
    
    # Spécifier le nom du type énuméré dans PostgreSQL
    __enum_name__ = "application_status"


class JobApplication(Base):
    id = Column(String, primary_key=True, index=True)
    candidate_id = Column(String, ForeignKey("candidat.user_id"), nullable=False)
    job_offer_id = Column(String, ForeignKey("joboffer.id"), nullable=False)
    status = Column(Enum(ApplicationStatus, name=ApplicationStatus.__enum_name__), default=ApplicationStatus.PENDING, nullable=False)
    cv = Column(String, nullable=False)  # URL du CV
    cover_letter = Column(Text, nullable=True)
    interview_score = Column(Float, nullable=True)
    interview_report = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relations
    candidate = relationship("Candidat", back_populates="job_applications")
    job_offer = relationship("JobOffer", back_populates="applications")
    skills = relationship("ApplicationSkill", back_populates="job_application", cascade="all, delete-orphan")
    interview_sessions = relationship("InterviewSession", back_populates="job_application", cascade="all, delete-orphan")