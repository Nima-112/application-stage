from typing import Optional, List
from datetime import date
from pydantic import BaseModel
from .user import User
from .education import Education
from .experience import Experience
from .language import Language

class CandidateBase(BaseModel):
    cnie: Optional[str] = None
    current_job_title: Optional[str] = None
    years_of_experience: Optional[int] = None
    education_level: Optional[str] = None
    availability_date: Optional[date] = None
    preferred_job_type: Optional[str] = None
    preferred_location: Optional[str] = None
    preferred_salary: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    cv_path: Optional[str] = None
    portfolio_url: Optional[str] = None
    match_score: Optional[int] = None

class CandidateCreate(CandidateBase):
    user_id: str

class CandidateUpdate(CandidateBase):
    pass

class Candidate(CandidateBase):
    user_id: str
    portfolio_url: Optional[str] = None
    match_score: Optional[int] = None
    
    class Config:
        from_attributes = True

class CandidateProfile(BaseModel):
    user: User
    candidate: Candidate
    educations: List[Education] = []
    experiences: List[Experience] = []
    languages: List[Language] = []
    
    class Config:
        from_attributes = True
