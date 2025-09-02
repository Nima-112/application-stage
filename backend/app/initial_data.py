import logging
import uuid
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app import models, schemas
from app.db.session import SessionLocal
from app.core.config import settings
from app.models.user import UserRole
from app.models.job_offer import JobOfferStatus, JobOfferType
from app.models.job_application import ApplicationStatus
from app.models.skill import SkillLevel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def init_db() -> None:
    db = SessionLocal()
    try:
        # Créer les utilisateurs
        create_users(db)
        
        # Créer les compétences
        create_skills(db)
        
        # Créer les offres d'emploi
        create_job_offers(db)
        
        # Créer les candidatures
        create_job_applications(db)
    finally:
        db.close()


def create_users(db: Session) -> None:
    # Vérifier si des utilisateurs existent déjà
    user = db.query(models.User).first()
    if user:
        logger.info("Des utilisateurs existent déjà dans la base de données")
        return

    logger.info("Création des utilisateurs")
    
    # Créer un administrateur
    admin_id = str(uuid.uuid4())
    admin = models.User(
        id=admin_id,
        name="Admin User",
        email="admin@example.com",
        role=UserRole.ADMIN,
    )
    admin.set_password("admin123")
    db.add(admin)
    
    # Créer des recruteurs
    recruiter1_id = str(uuid.uuid4())
    recruiter1 = models.User(
        id=recruiter1_id,
        name="Recruiter One",
        email="recruiter1@example.com",
        role=UserRole.RECRUITER,
    )
    recruiter1.set_password("recruiter123")
    db.add(recruiter1)
    
    recruiter2_id = str(uuid.uuid4())
    recruiter2 = models.User(
        id=recruiter2_id,
        name="Recruiter Two",
        email="recruiter2@example.com",
        role=UserRole.RECRUITER,
    )
    recruiter2.set_password("recruiter123")
    db.add(recruiter2)
    
    # Créer des candidats
    candidate1_id = str(uuid.uuid4())
    candidate1 = models.User(
        id=candidate1_id,
        name="Candidate One",
        email="candidate1@example.com",
        role=UserRole.CANDIDATE,
    )
    candidate1.set_password("candidate123")
    db.add(candidate1)
    
    candidate2_id = str(uuid.uuid4())
    candidate2 = models.User(
        id=candidate2_id,
        name="Candidate Two",
        email="candidate2@example.com",
        role=UserRole.CANDIDATE,
    )
    candidate2.set_password("candidate123")
    db.add(candidate2)
    
    db.commit()
    logger.info("Utilisateurs créés avec succès")


def create_skills(db: Session) -> None:
    # Vérifier si des compétences existent déjà
    skill = db.query(models.Skill).first()
    if skill:
        logger.info("Des compétences existent déjà dans la base de données")
        return

    logger.info("Création des compétences")
    
    skills = [
        {"id": str(uuid.uuid4()), "name": "Python"},
        {"id": str(uuid.uuid4()), "name": "JavaScript"},
        {"id": str(uuid.uuid4()), "name": "React"},
        {"id": str(uuid.uuid4()), "name": "Angular"},
        {"id": str(uuid.uuid4()), "name": "Vue.js"},
        {"id": str(uuid.uuid4()), "name": "Node.js"},
        {"id": str(uuid.uuid4()), "name": "Django"},
        {"id": str(uuid.uuid4()), "name": "Flask"},
        {"id": str(uuid.uuid4()), "name": "FastAPI"},
        {"id": str(uuid.uuid4()), "name": "SQL"},
        {"id": str(uuid.uuid4()), "name": "MongoDB"},
        {"id": str(uuid.uuid4()), "name": "Docker"},
        {"id": str(uuid.uuid4()), "name": "Kubernetes"},
        {"id": str(uuid.uuid4()), "name": "AWS"},
        {"id": str(uuid.uuid4()), "name": "Azure"},
        {"id": str(uuid.uuid4()), "name": "GCP"},
        {"id": str(uuid.uuid4()), "name": "Git"},
        {"id": str(uuid.uuid4()), "name": "CI/CD"},
        {"id": str(uuid.uuid4()), "name": "Agile"},
        {"id": str(uuid.uuid4()), "name": "Scrum"},
    ]
    
    for skill_data in skills:
        skill = models.Skill(**skill_data)
        db.add(skill)
    
    db.commit()
    logger.info("Compétences créées avec succès")


def create_job_offers(db: Session) -> None:
    # Vérifier si des offres d'emploi existent déjà
    job_offer = db.query(models.JobOffer).first()
    if job_offer:
        logger.info("Des offres d'emploi existent déjà dans la base de données")
        return

    logger.info("Création des offres d'emploi")
    
    # Récupérer les recruteurs
    recruiters = db.query(models.User).filter(models.User.role == UserRole.RECRUITER).all()
    if not recruiters:
        logger.error("Aucun recruteur trouvé dans la base de données")
        return
    
    # Calculer la date d'expiration (30 jours après la date actuelle)
    expiry_date = datetime.now() + timedelta(days=30)
    
    job_offers = [
        {
            "id": str(uuid.uuid4()),
            "title": "Développeur Python Senior",
            "description": "Nous recherchons un développeur Python expérimenté pour rejoindre notre équipe.",
            "requirements": "5+ ans d'expérience en Python, connaissance de Django ou FastAPI, SQL.",
            "location": "Paris, France",
            "salary": "60000-75000 EUR",
            "company": "TechCorp",
            "job_type": JobOfferType.CDI,
            "recruiter_id": recruiters[0].id,
            "status": JobOfferStatus.OPEN,
            "expiry_date": expiry_date,
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Développeur Frontend React",
            "description": "Poste de développeur frontend spécialisé en React.",
            "requirements": "3+ ans d'expérience en React, JavaScript, HTML, CSS.",
            "location": "Lyon, France",
            "salary": "45000-55000 EUR",
            "company": "WebSolutions",
            "job_type": JobOfferType.CDI,
            "recruiter_id": recruiters[0].id,
            "status": JobOfferStatus.OPEN,
            "expiry_date": expiry_date,
        },
        {
            "id": str(uuid.uuid4()),
            "title": "DevOps Engineer",
            "description": "Nous recherchons un ingénieur DevOps pour gérer notre infrastructure cloud.",
            "requirements": "Expérience avec Docker, Kubernetes, AWS ou Azure, CI/CD.",
            "location": "Bordeaux, France",
            "salary": "55000-70000 EUR",
            "company": "CloudTech",
            "job_type": JobOfferType.CDI,
            "recruiter_id": recruiters[1].id,
            "status": JobOfferStatus.OPEN,
            "expiry_date": expiry_date,
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Data Scientist",
            "description": "Poste de data scientist pour travailler sur des projets d'IA.",
            "requirements": "Expérience en Python, machine learning, statistiques.",
            "location": "Toulouse, France",
            "salary": "50000-65000 EUR",
            "company": "DataInsights",
            "job_type": JobOfferType.CDD,
            "recruiter_id": recruiters[1].id,
            "status": JobOfferStatus.OPEN,
            "expiry_date": expiry_date,
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Développeur Full Stack",
            "description": "Nous recherchons un développeur full stack pour travailler sur notre plateforme web.",
            "requirements": "Expérience en JavaScript, Node.js, React, SQL.",
            "location": "Marseille, France",
            "salary": "45000-60000 EUR",
            "company": "WebTech",
            "job_type": JobOfferType.FREELANCE,
            "recruiter_id": recruiters[0].id,
            "status": JobOfferStatus.OPEN,
            "expiry_date": expiry_date,
        },
    ]
    
    for job_offer_data in job_offers:
        job_offer = models.JobOffer(**job_offer_data)
        db.add(job_offer)
    
    db.commit()
    logger.info("Offres d'emploi créées avec succès")


def create_job_applications(db: Session) -> None:
    # Vérifier si des candidatures existent déjà
    job_application = db.query(models.JobApplication).first()
    if job_application:
        logger.info("Des candidatures existent déjà dans la base de données")
        return

    logger.info("Création des candidatures")
    
    # Récupérer les candidats
    candidates = db.query(models.User).filter(models.User.role == UserRole.CANDIDATE).all()
    if not candidates:
        logger.error("Aucun candidat trouvé dans la base de données")
        return
    
    # Récupérer les offres d'emploi
    job_offers = db.query(models.JobOffer).all()
    if not job_offers:
        logger.error("Aucune offre d'emploi trouvée dans la base de données")
        return
    
    # Récupérer les compétences
    skills = db.query(models.Skill).all()
    if not skills:
        logger.error("Aucune compétence trouvée dans la base de données")
        return
    
    # Créer des candidatures
    for i, candidate in enumerate(candidates):
        # Chaque candidat postule à 2 offres
        for j in range(2):
            job_offer_index = (i + j) % len(job_offers)
            job_offer = job_offers[job_offer_index]
            
            # Créer la candidature
            job_application_id = str(uuid.uuid4())
            job_application = models.JobApplication(
                id=job_application_id,
                candidate_id=candidate.id,
                job_offer_id=job_offer.id,
                cv="https://example.com/cv.pdf",
                cover_letter="Je suis très intéressé par ce poste et je pense que mes compétences correspondent parfaitement à vos besoins.",
                status=ApplicationStatus.PENDING,
            )
            db.add(job_application)
            db.flush()  # Pour obtenir l'ID de la candidature
            
            # Ajouter des compétences
            for k in range(5):  # 5 compétences par candidature
                skill_index = (i + j + k) % len(skills)
                skill = skills[skill_index]
                
                application_skill = models.ApplicationSkill(
                    id=str(uuid.uuid4()),
                    job_application_id=job_application.id,
                    skill_id=skill.id,
                    level=SkillLevel.values()[k % len(SkillLevel.values())],
                )
                db.add(application_skill)
            
            # Ajouter des formations directement au candidat (pas liées aux candidatures)
            education1 = models.Education(
                id=str(uuid.uuid4()),
                candidate_id=candidate.id,
                institution="Université de Paris",
                degree="Master",
                field_of_study="Informatique",
                start_date=datetime.now() - timedelta(days=365*5),
                end_date=datetime.now() - timedelta(days=365*3),
                description="Master en informatique avec spécialisation en développement logiciel.",
            )
            db.add(education1)
            
            education2 = models.Education(
                id=str(uuid.uuid4()),
                candidate_id=candidate.id,
                institution="Lycée Technique",
                degree="Baccalauréat",
                field_of_study="Sciences",
                start_date=datetime.now() - timedelta(days=365*8),
                end_date=datetime.now() - timedelta(days=365*5),
                description="Baccalauréat scientifique avec mention.",
            )
            db.add(education2)
            
            # Ajouter des expériences professionnelles directement au candidat
            experience1 = models.Experience(
                id=str(uuid.uuid4()),
                candidate_id=candidate.id,
                company="TechCompany",
                position="Développeur Junior",
                location="Paris, France",
                start_date=datetime.now() - timedelta(days=365*3),
                end_date=datetime.now() - timedelta(days=365*1),
                description="Développement d'applications web avec React et Node.js.",
            )
            db.add(experience1)
            
            experience2 = models.Experience(
                id=str(uuid.uuid4()),
                candidate_id=candidate.id,
                company="StartupInc",
                position="Stagiaire",
                location="Lyon, France",
                start_date=datetime.now() - timedelta(days=365*4),
                end_date=datetime.now() - timedelta(days=365*3 + 180),
                description="Stage de fin d'études en développement logiciel.",
            )
            db.add(experience2)
    
    db.commit()
    logger.info("Candidatures créées avec succès")


if __name__ == "__main__":
    logger.info("Initialisation de la base de données")
    init_db()
    logger.info("Base de données initialisée avec succès")