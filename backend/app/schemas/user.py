from datetime import datetime, date
from typing import Optional, List

from pydantic import BaseModel, EmailStr, Field

from app.models.user import UserRole


# Schéma de base pour User
class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: UserRole
    image: Optional[str] = None
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    address: Optional[str] = None
    city: Optional[str] = None
    nationality: Optional[str] = None
    skills: Optional[str] = None
    bio: Optional[str] = None


# Schéma pour la création d'un utilisateur
class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    confirm_password: str = Field(..., min_length=8)


# Schéma pour la mise à jour d'un utilisateur
class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    name: Optional[str] = None
    password: Optional[str] = Field(None, min_length=8)
    image: Optional[str] = None
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    address: Optional[str] = None
    city: Optional[str] = None
    nationality: Optional[str] = None
    skills: Optional[str] = None
    bio: Optional[str] = None


# Schéma pour l'authentification
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Schéma pour la réponse utilisateur (sans mot de passe)
class User(UserBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Schéma pour la liste des utilisateurs
class UserList(BaseModel):
    users: List[User]
    total: int