from fastapi import APIRouter

from app.api.v1.endpoints import users, auth, job_offers, job_applications, skills, interviews, candidates
from app.api.v1.endpoints import recruiters
from app.api.v1.endpoints import admin

api_router = APIRouter(redirect_slashes=False)

api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(job_offers.router, prefix="/job-offers", tags=["job-offers"])
api_router.include_router(job_applications.router, prefix="/job-applications", tags=["job-applications"])
api_router.include_router(skills.router, prefix="/skills", tags=["skills"])
api_router.include_router(interviews.router, prefix="/interviews", tags=["interviews"])
api_router.include_router(candidates.router, prefix="/candidates", tags=["candidates"])
api_router.include_router(recruiters.router, prefix="/recruiters", tags=["recruiters"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])