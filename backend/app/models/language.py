from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Language(Base):
    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    proficiency = Column(String, nullable=False)  # e.g., "Beginner", "Intermediate", "Fluent", "Native"
    candidate_id = Column(String, ForeignKey("candidat.user_id"), nullable=False)

    candidate = relationship("Candidat", back_populates="languages")
