from typing import Optional
from pydantic import BaseModel

class LanguageBase(BaseModel):
    name: str
    proficiency: str

class LanguageCreate(LanguageBase):
    candidate_id: str

class LanguageUpdate(LanguageBase):
    name: Optional[str] = None
    proficiency: Optional[str] = None

class Language(LanguageBase):
    id: str
    candidate_id: str

    class Config:
        from_attributes = True
