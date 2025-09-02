from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Any, Dict, List

from app import models
from app.api import deps

router = APIRouter()

@router.get("/{recruiter_id}/dashboard", response_model=Dict[str, Any])
async def recruiter_dashboard(
    *,
    db: Session = Depends(deps.get_db),
    recruiter_id: str,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Aggregate stats for recruiter dashboard.
    """
    # Permission: recruiter can see their own, admin can see any
    if current_user.role == models.user.UserRole.RECRUITER and current_user.id != recruiter_id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    job_offers = db.query(models.JobOffer).filter(models.JobOffer.recruiter_id == recruiter_id).all()
    offer_ids = [o.id for o in job_offers]

    applications = []
    if offer_ids:
        applications = (
            db.query(models.JobApplication)
            .filter(models.JobApplication.job_offer_id.in_(offer_ids))
            .all()
        )

    total_job_offers = len(job_offers)
    active_job_offers = len([o for o in job_offers if o.status == models.job_offer.JobOfferStatus.OPEN])
    total_applications = len(applications)
    new_applications = len([a for a in applications if a.status == models.job_application.JobApplicationStatus.PENDING])

    interviews_completed = len([a for a in applications if a.status == models.job_application.JobApplicationStatus.INTERVIEW_COMPLETED])
    candidates_hired = len([a for a in applications if a.status == models.job_application.JobApplicationStatus.ACCEPTED])
    average_applications_per_offer = (total_applications / total_job_offers) if total_job_offers > 0 else 0
    conversion_rate = (candidates_hired / interviews_completed * 100) if interviews_completed > 0 else 0

    return {
        "totalJobOffers": total_job_offers,
        "activeJobOffers": active_job_offers,
        "totalApplications": total_applications,
        "newApplications": new_applications,
        "interviewsCompleted": interviews_completed,
        "candidatesHired": candidates_hired,
        "averageApplicationsPerOffer": round(average_applications_per_offer, 2),
        "conversionRate": round(conversion_rate, 1),
    }

@router.get("/{recruiter_id}/recent-applications", response_model=List[Dict[str, Any]])
async def recruiter_recent_applications(
    *,
    db: Session = Depends(deps.get_db),
    recruiter_id: str,
    limit: int = Query(5, ge=1, le=50),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Recent applications for offers of recruiter with candidate name and job title.
    """
    if current_user.role == models.user.UserRole.RECRUITER and current_user.id != recruiter_id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    job_offers = db.query(models.JobOffer).filter(models.JobOffer.recruiter_id == recruiter_id).all()
    offer_by_id = {o.id: o for o in job_offers}

    if not offer_by_id:
        return []

    applications = (
        db.query(models.JobApplication)
        .filter(models.JobApplication.job_offer_id.in_(list(offer_by_id.keys())))
        .order_by(models.JobApplication.created_at.desc())
        .limit(limit)
        .all()
    )

    results: List[Dict[str, Any]] = []
    for app in applications:
        candidate = db.query(models.User).filter(models.User.id == app.candidate_id).first()
        offer = offer_by_id.get(app.job_offer_id)
        if candidate and offer:
            results.append({
                "id": app.id,
                "candidateName": candidate.name,
                "jobTitle": offer.title,
                "date": app.created_at,
                "status": app.status.value.lower() if hasattr(app.status, 'value') else str(app.status).lower(),
            })
    return results

@router.get("/{recruiter_id}/recent-job-offers", response_model=List[Dict[str, Any]])
async def recruiter_recent_job_offers(
    *,
    db: Session = Depends(deps.get_db),
    recruiter_id: str,
    limit: int = Query(5, ge=1, le=50),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Recent job offers for a recruiter.
    """
    if current_user.role == models.user.UserRole.RECRUITER and current_user.id != recruiter_id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    job_offers = (
        db.query(models.JobOffer)
        .filter(models.JobOffer.recruiter_id == recruiter_id)
        .order_by(models.JobOffer.created_at.desc())
        .limit(limit)
        .all()
    )

    results: List[Dict[str, Any]] = []
    for offer in job_offers:
        results.append({
            "id": offer.id,
            "title": offer.title,
            "company": offer.company,
            "location": offer.location,
            "date": offer.created_at,
            "applications": db.query(models.JobApplication).filter(models.JobApplication.job_offer_id == offer.id).count(),
            "status": offer.status.value.lower() if hasattr(offer.status, 'value') else str(offer.status).lower(),
        })
    return results 