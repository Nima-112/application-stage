from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Recruteur(Base):
    user_id = Column(String, ForeignKey("user.id"), primary_key=True)
    company = Column(String, nullable=False, index=True)
    position = Column(String, nullable=False)
    department = Column(String, nullable=True)
    hiring_quota = Column(Integer, nullable=True)
    specialization = Column(String, nullable=True)
    
    # Relations
    user = relationship("User", back_populates="recruteur")
    activities = relationship("RecruiterActivity", back_populates="recruiter", cascade="all, delete-orphan")
    job_offers = relationship("JobOffer", back_populates="recruiter", cascade="all, delete-orphan")


class RecruiterActivity(Base):
    id = Column(String, primary_key=True, index=True)
    recruiter_id = Column(String, ForeignKey("recruteur.user_id"), nullable=False)
    activity_type = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Relations
    recruiter = relationship("Recruteur", back_populates="activities")