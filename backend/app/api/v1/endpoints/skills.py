import uuid
from typing import Any, List

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app import models, schemas
from app.api import deps

router = APIRouter()


@router.get("/", response_model=schemas.SkillList)
async def read_skills(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Retrieve skills (public endpoint).
    """
    skills = db.query(models.Skill).offset(skip).limit(limit).all()
    total = db.query(models.Skill).count()
    return {"skills": skills, "total": total}


@router.post("/", response_model=schemas.Skill)
async def create_skill(
    *,
    db: Session = Depends(deps.get_db),
    skill_in: schemas.SkillCreate,
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    """
    Create new skill.
    """
    # Vérifier si la compétence existe déjà
    skill = db.query(models.Skill).filter(models.Skill.name == skill_in.name).first()
    if skill:
        raise HTTPException(
            status_code=400,
            detail="The skill with this name already exists in the system",
        )
    
    skill = models.Skill(
        id=str(uuid.uuid4()),
        name=skill_in.name,
    )
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill


@router.get("/{skill_id}", response_model=schemas.Skill)
async def read_skill(
    *,
    db: Session = Depends(deps.get_db),
    skill_id: str,
) -> Any:
    """
    Get skill by ID (public endpoint).
    """
    skill = db.query(models.Skill).filter(models.Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")
    return skill


@router.put("/{skill_id}", response_model=schemas.Skill)
async def update_skill(
    *,
    db: Session = Depends(deps.get_db),
    skill_id: str,
    skill_in: schemas.SkillUpdate,
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    """
    Update a skill.
    """
    skill = db.query(models.Skill).filter(models.Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")
    
    # Vérifier si le nouveau nom existe déjà
    if skill_in.name and skill_in.name != skill.name:
        existing_skill = db.query(models.Skill).filter(models.Skill.name == skill_in.name).first()
        if existing_skill:
            raise HTTPException(
                status_code=400,
                detail="The skill with this name already exists in the system",
            )
    
    if skill_in.name is not None:
        skill.name = skill_in.name
    
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill


@router.delete("/{skill_id}", response_model=schemas.Skill)
async def delete_skill(
    *,
    db: Session = Depends(deps.get_db),
    skill_id: str,
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    """
    Delete a skill.
    """
    skill = db.query(models.Skill).filter(models.Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")
    
    # Vérifier si la compétence est utilisée dans des candidatures
    application_skills = db.query(models.ApplicationSkill).filter(models.ApplicationSkill.skill_id == skill_id).first()
    if application_skills:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete skill as it is used in job applications",
        )
    
    db.delete(skill)
    db.commit()
    return skill