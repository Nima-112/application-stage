from datetime import date
from sqlalchemy import Column, String, Integer, Date, ForeignKey
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Candidat(Base):
    user_id = Column(String, ForeignKey("user.id"), primary_key=True)
    cnie = Column(String, nullable=True)  # Carte Nationale d'Identité Électronique
    current_job_title = Column(String, nullable=True)
    years_of_experience = Column(Integer, nullable=True, index=True)
    education_level = Column(String, nullable=True)
    availability_date = Column(Date, nullable=True)
    preferred_job_type = Column(String, nullable=True)
    preferred_location = Column(String, nullable=True)
    preferred_salary = Column(String, nullable=True)
    linkedin_url = Column(String, nullable=True) # New field for LinkedIn profile URL
    github_url = Column(String, nullable=True) # New field for GitHub profile URL
    cv_path = Column(String, nullable=True) # New field for CV file path
    portfolio_url = Column(String, nullable=True) # New field for portfolio URL
    match_score = Column(Integer, nullable=True, default=0) # New field for match score
    
    # Relations
    user = relationship("User", back_populates="candidat")
    job_applications = relationship("JobApplication", back_populates="candidate", cascade="all, delete-orphan")
    interview_sessions = relationship("InterviewSession", back_populates="candidate", foreign_keys="InterviewSession.candidate_id")
    educations = relationship("Education", back_populates="candidate", cascade="all, delete-orphan")
    experiences = relationship("Experience", back_populates="candidate", cascade="all, delete-orphan")
    languages = relationship("Language", back_populates="candidate", cascade="all, delete-orphan") # New relationship