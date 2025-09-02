import uuid
from typing import Any, List
from datetime import datetime

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app import models, schemas
from app.api import deps
from app.models.interview import InterviewStatus

router = APIRouter()


@router.get("/", response_model=Any)
async def read_interviews_alias(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    status: InterviewStatus = None,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Compatibility alias: return {"interviews": [...]} for frontend.
    """
    query = db.query(models.InterviewSession)
    if current_user.role == models.user.UserRole.CANDIDATE:
        query = query.filter(models.InterviewSession.candidate_id == current_user.id)
    elif current_user.role == models.user.UserRole.RECRUITER:
        query = query.join(models.JobOffer).filter(models.JobOffer.recruiter_id == current_user.id)
    if status:
        query = query.filter(models.InterviewSession.status == status)
    sessions = query.offset(skip).limit(limit).all()
    return {"interviews": sessions}


@router.get("/{interview_id}", response_model=schemas.InterviewSession)
async def read_interview_alias(
    *,
    db: Session = Depends(deps.get_db),
    interview_id: str,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Compatibility alias for frontend expecting /interviews/{id}.
    """
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == interview_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    if current_user.role == models.user.UserRole.CANDIDATE and session.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    if current_user.role == models.user.UserRole.RECRUITER:
        job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == session.job_offer_id).first()
        if job_offer.recruiter_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not enough permissions")
    return session


@router.get("/sessions/", response_model=List[schemas.InterviewSession])
async def read_interview_sessions(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    status: InterviewStatus = None,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve interview sessions.
    """
    query = db.query(models.InterviewSession)
    
    # Filtrer selon le rôle de l'utilisateur
    if current_user.role == models.user.UserRole.CANDIDATE:
        query = query.filter(models.InterviewSession.candidate_id == current_user.id)
    elif current_user.role == models.user.UserRole.RECRUITER:
        query = query.join(models.JobOffer).filter(models.JobOffer.recruiter_id == current_user.id)
    
    if status:
        query = query.filter(models.InterviewSession.status == status)
    
    sessions = query.offset(skip).limit(limit).all()
    return sessions


@router.post("/sessions/", response_model=schemas.InterviewSession)
async def create_interview_session(
    *,
    db: Session = Depends(deps.get_db),
    session_in: schemas.InterviewSessionCreate,
    current_user: models.User = Depends(deps.get_current_recruiter),
) -> Any:
    """
    Create new interview session.
    """
    # Vérifier que la candidature existe
    job_application = db.query(models.JobApplication).filter(models.JobApplication.id == session_in.job_application_id).first()
    if not job_application:
        raise HTTPException(status_code=404, detail="Job application not found")
    
    # Vérifier que le recruteur est bien celui qui a créé l'offre
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == job_application.job_offer_id).first()
    if current_user.role == models.user.UserRole.RECRUITER and job_offer.recruiter_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Créer la session d'entretien
    session_id = str(uuid.uuid4())
    interview_session = models.InterviewSession(
        id=session_id,
        job_application_id=session_in.job_application_id,
        candidate_id=job_application.candidate_id,
        job_offer_id=job_application.job_offer_id,
        start_time=session_in.start_time,
        end_time=session_in.end_time,
        duration=session_in.duration,
        total_score=session_in.total_score,
        report=session_in.report,
        recommendation=session_in.recommendation,
        status=session_in.status or InterviewStatus.SCHEDULED,
    )
    
    db.add(interview_session)
    db.commit()
    db.refresh(interview_session)
    
    # Mettre à jour le statut de la candidature
    job_application.status = models.job_application.JobApplicationStatus.INTERVIEW_SCHEDULED
    db.add(job_application)
    db.commit()
    
    return interview_session


@router.get("/sessions/{session_id}", response_model=schemas.InterviewSession)
async def read_interview_session(
    *,
    db: Session = Depends(deps.get_db),
    session_id: str,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Get interview session by ID.
    """
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    
    # Vérifier les permissions
    if current_user.role == models.user.UserRole.CANDIDATE and session.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if current_user.role == models.user.UserRole.RECRUITER:
        job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == session.job_offer_id).first()
        if job_offer.recruiter_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return session


@router.put("/sessions/{session_id}", response_model=schemas.InterviewSession)
async def update_interview_session(
    *,
    db: Session = Depends(deps.get_db),
    session_id: str,
    session_in: schemas.InterviewSessionUpdate,
    current_user: models.User = Depends(deps.get_current_recruiter),
) -> Any:
    """
    Update an interview session.
    """
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    
    # Vérifier les permissions
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == session.job_offer_id).first()
    if current_user.role == models.user.UserRole.RECRUITER and job_offer.recruiter_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Mettre à jour les champs
    if session_in.end_time is not None:
        session.end_time = session_in.end_time
    
    if session_in.duration is not None:
        session.duration = session_in.duration
    
    if session_in.total_score is not None:
        session.total_score = session_in.total_score
    
    if session_in.report is not None:
        session.report = session_in.report
    
    if session_in.recommendation is not None:
        session.recommendation = session_in.recommendation
    
    if session_in.status is not None:
        session.status = session_in.status
        
        # Mettre à jour le statut de la candidature en fonction du statut de l'entretien
        job_application = db.query(models.JobApplication).filter(models.JobApplication.id == session.job_application_id).first()
        if session_in.status == InterviewStatus.COMPLETED:
            job_application.status = models.job_application.JobApplicationStatus.INTERVIEW_COMPLETED
            job_application.interview_score = session_in.total_score
            job_application.interview_report = session_in.report
            db.add(job_application)
    
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.delete("/sessions/{session_id}", response_model=schemas.InterviewSession)
async def delete_interview_session(
    *,
    db: Session = Depends(deps.get_db),
    session_id: str,
    current_user: models.User = Depends(deps.get_current_recruiter),
) -> Any:
    """
    Delete an interview session.
    """
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    
    # Vérifier les permissions
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == session.job_offer_id).first()
    if current_user.role == models.user.UserRole.RECRUITER and job_offer.recruiter_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Vérifier que la session n'est pas déjà terminée
    if session.status == InterviewStatus.COMPLETED:
        raise HTTPException(status_code=400, detail="Cannot delete a completed interview session")
    
    # Mettre à jour le statut de la candidature
    job_application = db.query(models.JobApplication).filter(models.JobApplication.id == session.job_application_id).first()
    job_application.status = models.job_application.JobApplicationStatus.PENDING
    db.add(job_application)
    
    db.delete(session)
    db.commit()
    return session


@router.post("/questions/", response_model=schemas.InterviewQuestion)
async def create_interview_question(
    *,
    db: Session = Depends(deps.get_db),
    question_in: schemas.InterviewQuestionCreate,
    current_user: models.User = Depends(deps.get_current_recruiter),
) -> Any:
    """
    Create new interview question.
    """
    # Vérifier que la session d'entretien existe
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == question_in.interview_session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    
    # Vérifier les permissions
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == session.job_offer_id).first()
    if current_user.role == models.user.UserRole.RECRUITER and job_offer.recruiter_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Créer la question
    question = models.InterviewQuestion(
        id=str(uuid.uuid4()),
        interview_session_id=question_in.interview_session_id,
        question=question_in.question,
        type=question_in.type,
        options=question_in.options,
        correct_answer=question_in.correct_answer,
        category=question_in.category,
        skill_required=question_in.skill_required,
    )
    
    db.add(question)
    db.commit()
    db.refresh(question)
    return question


@router.get("/questions/{question_id}", response_model=schemas.InterviewQuestion)
async def read_interview_question(
    *,
    db: Session = Depends(deps.get_db),
    question_id: str,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Get interview question by ID.
    """
    question = db.query(models.InterviewQuestion).filter(models.InterviewQuestion.id == question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="Interview question not found")
    
    # Vérifier les permissions
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == question.interview_session_id).first()
    
    if current_user.role == models.user.UserRole.CANDIDATE and session.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if current_user.role == models.user.UserRole.RECRUITER:
        job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == session.job_offer_id).first()
        if job_offer.recruiter_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return question


@router.post("/answers/", response_model=schemas.InterviewAnswer)
async def create_interview_answer(
    *,
    db: Session = Depends(deps.get_db),
    answer_in: schemas.InterviewAnswerCreate,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Create new interview answer.
    """
    # Vérifier que la question existe
    question = db.query(models.InterviewQuestion).filter(models.InterviewQuestion.id == answer_in.question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="Interview question not found")
    
    # Vérifier les permissions
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == question.interview_session_id).first()
    
    if current_user.role == models.user.UserRole.CANDIDATE and session.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Vérifier si une réponse existe déjà pour cette question
    existing_answer = db.query(models.InterviewAnswer).filter(
        models.InterviewAnswer.question_id == answer_in.question_id
    ).first()
    
    if existing_answer:
        raise HTTPException(status_code=400, detail="An answer already exists for this question")
    
    # Créer la réponse
    answer = models.InterviewAnswer(
        id=str(uuid.uuid4()),
        interview_session_id=session.id,
        question_id=answer_in.question_id,
        answer=answer_in.answer,
    )
    
    # Vérifier si la réponse est correcte (pour les questions à choix multiples)
    if question.type in [models.interview.QuestionType.QCM]:
        answer.is_correct = (answer.answer == question.correct_answer)
    
    db.add(answer)
    db.commit()
    db.refresh(answer)
    return answer


@router.put("/answers/{answer_id}", response_model=schemas.InterviewAnswer)
async def update_interview_answer(
    *,
    db: Session = Depends(deps.get_db),
    answer_id: str,
    answer_in: schemas.InterviewAnswerUpdate,
    current_user: models.User = Depends(deps.get_current_recruiter),
) -> Any:
    """
    Update an interview answer (for scoring).
    """
    answer = db.query(models.InterviewAnswer).filter(models.InterviewAnswer.id == answer_id).first()
    if not answer:
        raise HTTPException(status_code=404, detail="Interview answer not found")
    
    # Vérifier les permissions
    question = db.query(models.InterviewQuestion).filter(models.InterviewQuestion.id == answer.question_id).first()
    session = db.query(models.InterviewSession).filter(models.InterviewSession.id == question.interview_session_id).first()
    job_offer = db.query(models.JobOffer).filter(models.JobOffer.id == session.job_offer_id).first()
    
    if current_user.role == models.user.UserRole.RECRUITER and job_offer.recruiter_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Mettre à jour les champs
    if answer_in.is_correct is not None:
        answer.is_correct = answer_in.is_correct
    
    if answer_in.score is not None:
        answer.score = answer_in.score
    
    db.add(answer)
    db.commit()
    db.refresh(answer)
    return answer