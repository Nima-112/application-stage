from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Any, Dict

from app import models
from app.api import deps

router = APIRouter()

@router.get("/summary", response_model=Dict[str, int])
async def admin_summary(
    *,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    """
    Return platform entity counts (admin only).
    """
    return {
        "users": db.query(models.User).count(),
        "candidates": db.query(models.candidate.Candidat).count(),
        "recruiters": db.query(models.recruiter.Recruiter).count() if hasattr(models, 'recruiter') else 0,
        "job_offers": db.query(models.JobOffer).count(),
        "job_applications": db.query(models.JobApplication).count(),
        "interviews": db.query(models.InterviewSession).count(),
        "skills": db.query(models.Skill).count(),
    } 