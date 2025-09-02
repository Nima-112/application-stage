from datetime import datetime, date
from enum import Enum as PyEnum
from sqlalchemy import Column, String, DateTime, Enum, Date
from sqlalchemy.orm import relationship

from app.db.base_class import Base
from app.core.security import get_password_hash


class UserRole(str, PyEnum):
    ADMIN = "ADMIN"
    RECRUITER = "RECRUITER"
    CANDIDATE = "CANDIDATE"
    
    # Spécifier le nom du type énuméré dans PostgreSQL
    __enum_name__ = "user_role"


class User(Base):
    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    image = Column(String, nullable=True)
    role = Column(Enum(UserRole), nullable=False)
    phone = Column(String, nullable=True)
    date_of_birth = Column(Date, nullable=True)  # Nouveau champ
    address = Column(String, nullable=True)
    city = Column(String, nullable=True)
    nationality = Column(String, nullable=True)
    skills = Column(String, nullable=True)
    bio = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relations
    admin = relationship("Admin", uselist=False, cascade="all, delete-orphan", back_populates="user")
    recruteur = relationship("Recruteur", uselist=False, cascade="all, delete-orphan", back_populates="user")
    candidat = relationship("Candidat", uselist=False, cascade="all, delete-orphan", back_populates="user")
    
    def set_password(self, password: str) -> None:
        self.hashed_password = get_password_hash(password)