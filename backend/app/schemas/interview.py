from datetime import datetime
from typing import Optional, List, Any

from pydantic import BaseModel, Field

from app.models.interview import InterviewStatus, QuestionType, QuestionCategory


# Schémas pour InterviewQuestion
class InterviewQuestionBase(BaseModel):
    question: str
    type: QuestionType
    options: Optional[List[str]] = None
    correct_answer: Optional[str] = None
    category: QuestionCategory
    skill_required: Optional[str] = None


class InterviewQuestionCreate(InterviewQuestionBase):
    pass


class InterviewQuestionUpdate(BaseModel):
    question: Optional[str] = None
    type: Optional[QuestionType] = None
    options: Optional[List[str]] = None
    correct_answer: Optional[str] = None
    category: Optional[QuestionCategory] = None
    skill_required: Optional[str] = None


class InterviewQuestion(InterviewQuestionBase):
    id: str
    interview_session_id: str

    class Config:
        from_attributes = True


# Schémas pour InterviewAnswer
class InterviewAnswerBase(BaseModel):
    question_id: str
    answer: str
    is_correct: Optional[bool] = None
    score: Optional[float] = None


class InterviewAnswerCreate(InterviewAnswerBase):
    pass


class InterviewAnswerUpdate(BaseModel):
    answer: Optional[str] = None
    is_correct: Optional[bool] = None
    score: Optional[float] = None


class InterviewAnswer(InterviewAnswerBase):
    id: str
    interview_session_id: str

    class Config:
        from_attributes = True


# Schémas pour InterviewSession
class InterviewSessionBase(BaseModel):
    job_application_id: str
    candidate_id: str
    job_offer_id: str
    start_time: datetime
    end_time: Optional[datetime] = None
    duration: Optional[int] = None
    total_score: Optional[float] = None
    report: Optional[str] = None
    recommendation: Optional[str] = None
    status: InterviewStatus = InterviewStatus.SCHEDULED


class InterviewSessionCreate(InterviewSessionBase):
    questions: List[InterviewQuestionCreate] = Field(default_factory=list)


class InterviewSessionUpdate(BaseModel):
    end_time: Optional[datetime] = None
    duration: Optional[int] = None
    total_score: Optional[float] = None
    report: Optional[str] = None
    recommendation: Optional[str] = None
    status: Optional[InterviewStatus] = None


class InterviewSession(InterviewSessionBase):
    id: str
    questions: List[InterviewQuestion] = []
    answers: List[InterviewAnswer] = []

    class Config:
        from_attributes = True


# Schéma pour la liste des sessions d'entretien
class InterviewSessionList(BaseModel):
    interview_sessions: List[InterviewSession]
    total: int