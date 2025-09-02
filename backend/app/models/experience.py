from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Experience(Base):
    id = Column(String, primary_key=True, index=True)
    candidate_id = Column(String, ForeignKey("candidat.user_id"), nullable=False)
    company = Column(String, nullable=False)
    position = Column(String, nullable=False)
    location = Column(String, nullable=True)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=True)
    description = Column(Text, nullable=True)
    
    # Relations
    candidate = relationship("Candidat", back_populates="experiences")