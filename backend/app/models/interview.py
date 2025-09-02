from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Enum, Integer, Float, Boolean, JSON
from sqlalchemy.orm import relationship
from enum import Enum as PyEnum

from app.db.base_class import Base


class InterviewStatus(str, PyEnum):
    SCHEDULED = "SCHEDULED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    
    # Spécifier le nom du type énuméré dans PostgreSQL
    __enum_name__ = "interview_status"


class QuestionType(str, PyEnum):
    TEXT = "TEXT"
    QCM = "QCM"
    ORAL = "ORAL"
    
    # Spécifier le nom du type énuméré dans PostgreSQL
    __enum_name__ = "question_type"


class QuestionCategory(str, PyEnum):
    GENERAL = "GENERAL"
    TECHNICAL = "TECHNICAL"
    BEHAVIORAL = "BEHAVIORAL"
    
    # Spécifier le nom du type énuméré dans PostgreSQL
    __enum_name__ = "question_category"


class InterviewSession(Base):
    id = Column(String, primary_key=True, index=True)
    job_application_id = Column(String, ForeignKey("jobapplication.id"), nullable=False)
    candidate_id = Column(String, ForeignKey("candidat.user_id"), nullable=False)
    job_offer_id = Column(String, ForeignKey("joboffer.id"), nullable=False)
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=True)
    duration = Column(Integer, nullable=True)  # en secondes
    total_score = Column(Float, nullable=True)
    report = Column(Text, nullable=True)
    recommendation = Column(Text, nullable=True)
    status = Column(Enum(InterviewStatus, name=InterviewStatus.__enum_name__), default=InterviewStatus.SCHEDULED, nullable=False)
    
    # Relations
    job_application = relationship("JobApplication", back_populates="interview_sessions")
    candidate = relationship("Candidat", back_populates="interview_sessions", foreign_keys=[candidate_id])
    job_offer = relationship("JobOffer")
    questions = relationship("InterviewQuestion", back_populates="interview_session", cascade="all, delete-orphan")
    answers = relationship("InterviewAnswer", back_populates="interview_session", cascade="all, delete-orphan")


class InterviewQuestion(Base):
    id = Column(String, primary_key=True, index=True)
    interview_session_id = Column(String, ForeignKey("interviewsession.id"), nullable=False)
    question = Column(Text, nullable=False)
    type = Column(Enum(QuestionType, name=QuestionType.__enum_name__), nullable=False)
    options = Column(JSON, nullable=True)  # Pour les questions à choix multiples
    correct_answer = Column(String, nullable=True)
    category = Column(Enum(QuestionCategory, name=QuestionCategory.__enum_name__), nullable=False)
    skill_required = Column(String, nullable=True)
    
    # Relations
    interview_session = relationship("InterviewSession", back_populates="questions")
    answers = relationship("InterviewAnswer", back_populates="question", cascade="all, delete-orphan")


class InterviewAnswer(Base):
    id = Column(String, primary_key=True, index=True)
    interview_session_id = Column(String, ForeignKey("interviewsession.id"), nullable=False)
    question_id = Column(String, ForeignKey("interviewquestion.id"), nullable=False)
    answer = Column(Text, nullable=False)
    is_correct = Column(Boolean, nullable=True)
    score = Column(Float, nullable=True)
    
    # Relations
    interview_session = relationship("InterviewSession", back_populates="answers")
    question = relationship("InterviewQuestion", back_populates="answers")