from datetime import datetime
from enum import Enum as PyEnum
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class JobOfferStatus(str, PyEnum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"
    
    # Spécifier le nom du type énuméré dans PostgreSQL
    __enum_name__ = "job_offer_status"


class JobOfferType(str, PyEnum):
    CDI = "CDI"
    CDD = "CDD"
    STAGE = "STAGE"
    FREELANCE = "FREELANCE"
    
    # Spécifier le nom du type énuméré dans PostgreSQL
    __enum_name__ = "job_offer_type"


class JobOffer(Base):
    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    description = Column(Text, nullable=False)
    requirements = Column(Text, nullable=False)
    location = Column(String, nullable=False)
    salary = Column(String, nullable=True)
    company = Column(String, nullable=False)
    job_type = Column(Enum(JobOfferType, name=JobOfferType.__enum_name__), default=JobOfferType.CDI, nullable=False)
    recruiter_id = Column(String, ForeignKey("recruteur.user_id"), nullable=False)
    status = Column(Enum(JobOfferStatus, name=JobOfferStatus.__enum_name__), default=JobOfferStatus.OPEN, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relations
    recruiter = relationship("Recruteur", back_populates="job_offers")
    applications = relationship("JobApplication", back_populates="job_offer", cascade="all, delete-orphan")