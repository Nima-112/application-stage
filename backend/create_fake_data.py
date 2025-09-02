import os
import sys
import uuid
from datetime import datetime, timedelta
import random
from typing import List, Dict, Any

# Ajouter le répertoire parent au chemin de recherche Python
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from faker import Faker

from app.db.session import SessionLocal
from app.models.user import User, UserRole
from app.models.admin import Admin, AdminTask
from app.models.recruiter import Recruteur, RecruiterActivity
from app.models.candidate import Candidat
from app.models.job_offer import JobOffer, JobOfferStatus, JobOfferType
from app.models.job_application import JobApplication, ApplicationStatus
from app.models.skill import Skill, ApplicationSkill, SkillLevel
from app.models.education import Education
from app.models.experience import Experience
from app.models.interview import (
    InterviewSession, InterviewStatus, 
    InterviewQuestion, QuestionType, QuestionCategory, 
    InterviewAnswer
)

# Initialiser Faker
fake = Faker(['fr_FR'])

# Nombre d'entités à créer
NUM_ADMINS = 2
NUM_RECRUITERS = 5
NUM_CANDIDATES = 20
NUM_JOB_OFFERS = 15
NUM_SKILLS = 30
NUM_APPLICATIONS_PER_CANDIDATE = 3  # Maximum

# Listes pour stocker les IDs créés
admin_ids = []
recruiter_ids = []
candidate_ids = []
job_offer_ids = []
skill_ids = []


def create_user(db: Session, role: UserRole, **kwargs) -> User:
    """Crée un utilisateur avec le rôle spécifié"""
    user_id = str(uuid.uuid4())
    
    # Valeurs par défaut
    name = kwargs.get('name', fake.name())
    email = kwargs.get('email', fake.email())
    password = kwargs.get('password', 'password123')
    
    user = User(
        id=user_id,
        name=name,
        email=email,
        role=role,
        image=kwargs.get('image', fake.image_url()),
        phone=kwargs.get('phone', fake.phone_number()),
        address=kwargs.get('address', fake.address()),
    )
    user.set_password(password)
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    return user


def create_admin(db: Session) -> str:
    """Crée un administrateur et retourne son ID"""
    user = create_user(db, UserRole.ADMIN)
    
    admin = Admin(
        user_id=user.id,
        access_level=random.randint(1, 3),
        department=random.choice(['IT', 'HR', 'Finance', 'Operations']),
        permissions={'can_manage_users': True, 'can_manage_jobs': True},
        last_login_time=datetime.utcnow() - timedelta(days=random.randint(0, 30))
    )
    
    db.add(admin)
    db.commit()
    
    # Créer quelques tâches pour l'admin
    for _ in range(random.randint(1, 5)):
        task = AdminTask(
            id=str(uuid.uuid4()),
            admin_id=user.id,
            task_name=fake.sentence(nb_words=4),
            description=fake.paragraph(),
            status=random.choice(['PENDING', 'IN_PROGRESS', 'COMPLETED']),
            created_at=datetime.utcnow() - timedelta(days=random.randint(1, 30)),
            completed_at=datetime.utcnow() if random.random() > 0.5 else None
        )
        db.add(task)
    
    db.commit()
    return user.id


def create_recruiter(db: Session) -> str:
    """Crée un recruteur et retourne son ID"""
    user = create_user(db, UserRole.RECRUITER)
    
    recruiter = Recruteur(
        user_id=user.id,
        company=fake.company(),
        position=fake.job(),
        department=random.choice(['IT', 'HR', 'Finance', 'Marketing', 'Sales']),
        hiring_quota=random.randint(1, 10),
        specialization=random.choice(['Technical', 'Management', 'Entry-level', 'Executive'])
    )
    
    db.add(recruiter)
    db.commit()
    
    # Créer quelques activités pour le recruteur
    for _ in range(random.randint(1, 5)):
        activity = RecruiterActivity(
            id=str(uuid.uuid4()),
            recruiter_id=user.id,
            activity_type=random.choice(['POST_JOB', 'REVIEW_APPLICATION', 'SCHEDULE_INTERVIEW', 'HIRE_CANDIDATE']),
            description=fake.paragraph(),
            timestamp=datetime.utcnow() - timedelta(days=random.randint(0, 30))
        )
        db.add(activity)
    
    db.commit()
    return user.id


def create_candidate(db: Session) -> str:
    """Crée un candidat et retourne son ID"""
    user = create_user(db, UserRole.CANDIDATE)
    
    candidate = Candidat(
        user_id=user.id,
        cnie=fake.numerify(text='#########'),
        date_of_birth=fake.date_of_birth(minimum_age=18, maximum_age=65),
        nationality=fake.country(),
        current_job_title=fake.job(),
        years_of_experience=random.randint(0, 20),
        education_level=random.choice(['Baccalauréat', 'Licence', 'Master', 'Doctorat']),
        availability_date=fake.date_between(start_date='today', end_date='+3m'),
        preferred_job_type=random.choice(['CDI', 'CDD', 'Freelance', 'Stage']),
        preferred_location=fake.city()
    )
    
    db.add(candidate)
    db.commit()
    return user.id


def create_skills(db: Session, num_skills: int) -> List[str]:
    """Crée des compétences et retourne leurs IDs"""
    skill_ids = []
    
    # Liste de compétences techniques
    technical_skills = [
        'Python', 'JavaScript', 'React', 'Angular', 'Vue.js', 'Node.js', 'Django', 'Flask',
        'SQL', 'NoSQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'AWS', 'Azure', 'GCP',
        'Docker', 'Kubernetes', 'CI/CD', 'Git', 'DevOps', 'Machine Learning', 'Data Science',
        'TensorFlow', 'PyTorch', 'NLP', 'Computer Vision', 'Big Data', 'Hadoop', 'Spark',
        'Java', 'C#', '.NET', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin',
        'HTML', 'CSS', 'SASS', 'LESS', 'Bootstrap', 'Tailwind CSS', 'Material UI',
        'RESTful API', 'GraphQL', 'WebSockets', 'Microservices', 'Serverless',
        'Linux', 'Windows Server', 'Network Security', 'Cybersecurity', 'Ethical Hacking'
    ]
    
    # Liste de compétences non techniques
    soft_skills = [
        'Communication', 'Travail d\'équipe', 'Résolution de problèmes', 'Adaptabilité',
        'Gestion du temps', 'Leadership', 'Créativité', 'Pensée critique',
        'Négociation', 'Présentation', 'Gestion de projet', 'Gestion du stress',
        'Empathie', 'Intelligence émotionnelle', 'Prise de décision', 'Autonomie',
        'Flexibilité', 'Organisation', 'Attention aux détails', 'Esprit d\'analyse'
    ]
    
    # Combiner les deux listes et prendre un échantillon aléatoire
    all_skills = technical_skills + soft_skills
    selected_skills = random.sample(all_skills, min(num_skills, len(all_skills)))
    
    for skill_name in selected_skills:
        skill_id = str(uuid.uuid4())
        skill = Skill(
            id=skill_id,
            name=skill_name
        )
        db.add(skill)
        skill_ids.append(skill_id)
    
    db.commit()
    return skill_ids


def create_job_offer(db: Session, recruiter_id: str) -> str:
    """Crée une offre d'emploi et retourne son ID"""
    job_id = str(uuid.uuid4())
    
    # Générer un titre d'emploi réaliste
    job_titles = [
        'Développeur Full Stack', 'Ingénieur DevOps', 'Data Scientist', 'Analyste Business Intelligence',
        'Chef de Projet IT', 'Architecte Cloud', 'Spécialiste Cybersécurité', 'Développeur Mobile',
        'Administrateur Système', 'Ingénieur QA', 'UX/UI Designer', 'Product Owner',
        'Scrum Master', 'Développeur Frontend', 'Développeur Backend', 'Administrateur Base de Données',
        'Technicien Support IT', 'Responsable Infrastructure', 'Analyste Fonctionnel', 'Consultant ERP'
    ]
    
    # Générer une description d'emploi réaliste
    job_description = f"""# Description du poste

{fake.paragraph(nb_sentences=5)}

## Responsabilités principales

- {fake.sentence()}
- {fake.sentence()}
- {fake.sentence()}
- {fake.sentence()}
- {fake.sentence()}

## À propos de l'entreprise

{fake.paragraph(nb_sentences=3)}
"""
    
    # Générer des exigences d'emploi réalistes
    job_requirements = f"""# Qualifications requises

## Formation et expérience
- {fake.sentence()}
- {fake.sentence()}

## Compétences techniques
- {fake.sentence()}
- {fake.sentence()}
- {fake.sentence()}

## Compétences personnelles
- {fake.sentence()}
- {fake.sentence()}
"""
    
    # Générer une date d'expiration (entre 30 et 90 jours à partir de maintenant)
    expiry_date = datetime.utcnow() + timedelta(days=random.randint(30, 90))
    
    # Choisir aléatoirement un type de contrat
    job_types = [JobOfferType.CDI, JobOfferType.CDD, JobOfferType.STAGE, JobOfferType.FREELANCE]
    job_type_weights = [0.5, 0.3, 0.15, 0.05]  # Ajuster selon les besoins
    
    job_offer = JobOffer(
        id=job_id,
        title=random.choice(job_titles),
        description=job_description,
        requirements=job_requirements,
        location=fake.city(),
        salary=f"{random.randint(30, 120)}K € - {random.randint(120, 200)}K €",
        company=fake.company(),
        job_type=random.choices(job_types, weights=job_type_weights, k=1)[0],
        recruiter_id=recruiter_id,
        status=random.choices(
            [JobOfferStatus.OPEN, JobOfferStatus.CLOSED],
            weights=[0.8, 0.2],
            k=1
        )[0],
        expiry_date=expiry_date,
        created_at=datetime.utcnow() - timedelta(days=random.randint(1, 90))
    )
    
    db.add(job_offer)
    db.commit()
    return job_id


def create_job_application(db: Session, candidate_id: str, job_offer_id: str, available_skills: List[str]) -> str:
    """Crée une candidature et retourne son ID"""
    application_id = str(uuid.uuid4())
    
    # Statuts possibles avec leurs poids (probabilités)
    statuses = [
        ApplicationStatus.PENDING,
        ApplicationStatus.INTERVIEW_SCHEDULED,
        ApplicationStatus.INTERVIEW_COMPLETED,
        ApplicationStatus.ACCEPTED,
        ApplicationStatus.REJECTED
    ]
    weights = [0.3, 0.3, 0.2, 0.1, 0.1]  # Ajuster selon les besoins
    
    application = JobApplication(
        id=application_id,
        candidate_id=candidate_id,
        job_offer_id=job_offer_id,
        status=random.choices(statuses, weights=weights, k=1)[0],
        cv=f"https://storage.example.com/cvs/{uuid.uuid4()}.pdf",
        cover_letter=fake.paragraph(nb_sentences=5),
        interview_score=random.uniform(0, 10) if random.random() > 0.5 else None,
        interview_report=fake.paragraph(nb_sentences=3) if random.random() > 0.5 else None,
        created_at=datetime.utcnow() - timedelta(days=random.randint(1, 30))
    )
    
    db.add(application)
    db.commit()
    
    # Ajouter des compétences à la candidature
    num_skills = random.randint(3, 8)
    selected_skills = random.sample(available_skills, min(num_skills, len(available_skills)))
    
    for skill_id in selected_skills:
        app_skill = ApplicationSkill(
            id=str(uuid.uuid4()),
            job_application_id=application_id,
            skill_id=skill_id,
            level=random.choice(list(SkillLevel))
        )
        db.add(app_skill)
    
    # Ajouter des formations directement au candidat (pas liées aux candidatures)
    for _ in range(random.randint(1, 3)):
        education = Education(
            id=str(uuid.uuid4()),
            candidate_id=candidate_id,  # Utiliser candidate_id au lieu de job_application_id
            institution=fake.company(),
            degree=random.choice(['Baccalauréat', 'Licence', 'Master', 'Doctorat']),
            field_of_study=random.choice(['Informatique', 'Génie Logiciel', 'Sciences des Données', 'Cybersécurité', 'Réseaux']),
            start_date=datetime(random.randint(2010, 2018), random.randint(1, 12), random.randint(1, 28)),
            end_date=datetime(random.randint(2019, 2023), random.randint(1, 12), random.randint(1, 28)) if random.random() > 0.1 else None,
            description=fake.paragraph()
        )
        db.add(education)
    
    # Ajouter des expériences professionnelles directement au candidat
    for _ in range(random.randint(1, 4)):
        start_year = random.randint(2010, 2020)
        start_month = random.randint(1, 12)
        start_date = datetime(start_year, start_month, random.randint(1, 28))
        
        # 20% de chance que l'expérience soit en cours (end_date = None)
        if random.random() > 0.2:
            end_year = start_year + random.randint(1, 3)
            end_month = random.randint(1, 12)
            end_date = datetime(end_year, end_month, random.randint(1, 28))
        else:
            end_date = None
        
        experience = Experience(
            id=str(uuid.uuid4()),
            candidate_id=candidate_id,  # Utiliser candidate_id au lieu de job_application_id
            company=fake.company(),
            position=fake.job(),
            location=fake.city(),
            start_date=start_date,
            end_date=end_date,
            description=fake.paragraph()
        )
        db.add(experience)
    
    db.commit()
    
    # Si le statut est INTERVIEW_SCHEDULED ou INTERVIEW_COMPLETED, créer une session d'entretien
    if application.status in [ApplicationStatus.INTERVIEW_SCHEDULED, ApplicationStatus.INTERVIEW_COMPLETED]:
        create_interview_session(db, application_id, candidate_id, job_offer_id)
    
    return application_id


def create_interview_session(db: Session, application_id: str, candidate_id: str, job_offer_id: str) -> str:
    """Crée une session d'entretien et retourne son ID"""
    session_id = str(uuid.uuid4())
    
    # Déterminer le statut de l'entretien
    interview_status = random.choice(list(InterviewStatus))
    
    # Calculer les dates d'entretien
    start_time = datetime.utcnow() - timedelta(days=random.randint(0, 14))
    
    # Si l'entretien est terminé, définir end_time et duration
    if interview_status in [InterviewStatus.COMPLETED, InterviewStatus.CANCELLED]:
        end_time = start_time + timedelta(minutes=random.randint(30, 120))
        duration = int((end_time - start_time).total_seconds())
        total_score = random.uniform(0, 10) if interview_status == InterviewStatus.COMPLETED else None
    else:
        end_time = None
        duration = None
        total_score = None
    
    session = InterviewSession(
        id=session_id,
        job_application_id=application_id,
        candidate_id=candidate_id,
        job_offer_id=job_offer_id,
        start_time=start_time,
        end_time=end_time,
        duration=duration,
        total_score=total_score,
        report=fake.paragraph() if interview_status == InterviewStatus.COMPLETED else None,
        recommendation=random.choice(['Hire', 'Consider', 'Reject']) if interview_status == InterviewStatus.COMPLETED else None,
        status=interview_status
    )
    
    db.add(session)
    db.commit()
    
    # Créer des questions d'entretien
    num_questions = random.randint(5, 15)
    for _ in range(num_questions):
        question_id = create_interview_question(db, session_id)
        
        # Si l'entretien est terminé, créer des réponses
        if interview_status == InterviewStatus.COMPLETED:
            create_interview_answer(db, session_id, question_id)
    
    return session_id


def create_interview_question(db: Session, session_id: str) -> str:
    """Crée une question d'entretien et retourne son ID"""
    question_id = str(uuid.uuid4())
    
    question_type = random.choice(list(QuestionType))
    question_category = random.choice(list(QuestionCategory))
    
    # Générer des questions selon la catégorie
    if question_category == QuestionCategory.TECHNICAL:
        questions = [
            "Expliquez la différence entre REST et GraphQL.",
            "Comment fonctionne le garbage collector en Java?",
            "Qu'est-ce que la complexité temporelle et spatiale d'un algorithme?",
            "Expliquez le concept de closure en JavaScript.",
            "Quelle est la différence entre un thread et un processus?",
            "Comment implémenteriez-vous une file de priorité?",
            "Expliquez le principe SOLID en programmation orientée objet.",
            "Comment fonctionne l'indexation dans une base de données?",
            "Qu'est-ce que le TDD (Test-Driven Development)?",
            "Expliquez le concept de conteneurisation et ses avantages."
        ]
    elif question_category == QuestionCategory.BEHAVIORAL:
        questions = [
            "Décrivez une situation où vous avez dû résoudre un conflit au sein d'une équipe.",
            "Comment gérez-vous les délais serrés et la pression?",
            "Parlez-moi d'un projet dont vous êtes particulièrement fier.",
            "Comment réagissez-vous face à la critique?",
            "Décrivez votre approche pour apprendre une nouvelle technologie.",
            "Comment gérez-vous les situations ambiguës?",
            "Parlez-moi d'un échec professionnel et de ce que vous en avez appris.",
            "Comment établissez-vous des priorités lorsque vous avez plusieurs tâches urgentes?",
            "Décrivez votre style de travail en équipe.",
            "Comment gérez-vous les désaccords avec vos supérieurs?"
        ]
    else:  # GENERAL
        questions = [
            "Parlez-moi de vous et de votre parcours.",
            "Pourquoi souhaitez-vous rejoindre notre entreprise?",
            "Où vous voyez-vous dans 5 ans?",
            "Quelles sont vos forces et faiblesses?",
            "Pourquoi devrions-nous vous embaucher?",
            "Qu'est-ce qui vous motive au quotidien?",
            "Comment avez-vous entendu parler de ce poste?",
            "Quel est votre salaire attendu?",
            "Avez-vous des questions à nous poser?",
            "Qu'est-ce qui vous passionne dans ce domaine?"
        ]
    
    question_text = random.choice(questions)
    
    # Pour les questions QCM, générer des options
    options = None
    correct_answer = None
    
    if question_type == QuestionType.QCM:
        if question_category == QuestionCategory.TECHNICAL:
            options = {
                "A": fake.sentence(),
                "B": fake.sentence(),
                "C": fake.sentence(),
                "D": fake.sentence()
            }
            correct_answer = random.choice(list(options.keys()))
        else:
            options = {
                "A": "Tout à fait d'accord",
                "B": "Plutôt d'accord",
                "C": "Neutre",
                "D": "Plutôt pas d'accord",
                "E": "Pas du tout d'accord"
            }
    
    question = InterviewQuestion(
        id=question_id,
        interview_session_id=session_id,
        question=question_text,
        type=question_type,
        options=options,
        correct_answer=correct_answer,
        category=question_category,
        skill_required=random.choice(['Communication', 'Problem Solving', 'Technical Knowledge', 'Leadership']) if random.random() > 0.5 else None
    )
    
    db.add(question)
    db.commit()
    return question_id


def create_interview_answer(db: Session, session_id: str, question_id: str) -> str:
    """Crée une réponse à une question d'entretien et retourne son ID"""
    answer_id = str(uuid.uuid4())
    
    # Récupérer la question pour adapter la réponse
    question = db.query(InterviewQuestion).filter(InterviewQuestion.id == question_id).first()
    
    answer_text = ""
    is_correct = None
    score = None
    
    if question.type == QuestionType.QCM and question.options:
        # Pour les QCM, sélectionner une option
        selected_option = random.choice(list(question.options.keys()))
        answer_text = selected_option
        
        # Si une réponse correcte est définie, vérifier si la réponse est correcte
        if question.correct_answer:
            is_correct = (selected_option == question.correct_answer)
            score = 10.0 if is_correct else random.uniform(0, 5.0)
    else:
        # Pour les questions textuelles ou orales
        answer_text = fake.paragraph()
        score = random.uniform(0, 10.0)
    
    answer = InterviewAnswer(
        id=answer_id,
        interview_session_id=session_id,
        question_id=question_id,
        answer=answer_text,
        is_correct=is_correct,
        score=score
    )
    
    db.add(answer)
    db.commit()
    return answer_id


def main():
    db = SessionLocal()
    
    try:
        print("Création des administrateurs...")
        for _ in range(NUM_ADMINS):
            admin_id = create_admin(db)
            admin_ids.append(admin_id)
        
        print("Création des recruteurs...")
        for _ in range(NUM_RECRUITERS):
            recruiter_id = create_recruiter(db)
            recruiter_ids.append(recruiter_id)
        
        print("Création des candidats...")
        for _ in range(NUM_CANDIDATES):
            candidate_id = create_candidate(db)
            candidate_ids.append(candidate_id)
        
        print("Création des compétences...")
        skill_ids.extend(create_skills(db, NUM_SKILLS))
        
        print("Création des offres d'emploi...")
        for _ in range(NUM_JOB_OFFERS):
            recruiter_id = random.choice(recruiter_ids)
            job_offer_id = create_job_offer(db, recruiter_id)
            job_offer_ids.append(job_offer_id)
        
        print("Création des candidatures...")
        for candidate_id in candidate_ids:
            # Chaque candidat postule à un nombre aléatoire d'offres
            num_applications = random.randint(1, min(NUM_APPLICATIONS_PER_CANDIDATE, len(job_offer_ids)))
            selected_job_offers = random.sample(job_offer_ids, num_applications)
            
            for job_offer_id in selected_job_offers:
                create_job_application(db, candidate_id, job_offer_id, skill_ids)
        
        print("Données factices créées avec succès!")
        
        # Créer un utilisateur de test pour chaque rôle avec des identifiants connus
        print("Création des utilisateurs de test...")
        
        # Admin de test
        admin_user = create_user(
            db, 
            UserRole.ADMIN,
            name="Admin Test",
            email="admin@example.com",
            password="password123"
        )
        admin = Admin(
            user_id=admin_user.id,
            access_level=3,
            department='IT',
            permissions={'can_manage_users': True, 'can_manage_jobs': True},
            last_login_time=datetime.utcnow()
        )
        db.add(admin)
        db.commit()
        
        # Recruteur de test
        recruiter_user = create_user(
            db, 
            UserRole.RECRUITER,
            name="Recruteur Test",
            email="recruteur@example.com",
            password="password123"
        )
        recruiter = Recruteur(
            user_id=recruiter_user.id,
            company="Entreprise Test",
            position="Responsable RH",
            department="Ressources Humaines",
            hiring_quota=5,
            specialization="Technical"
        )
        db.add(recruiter)
        db.commit()
        
        # Candidat de test
        candidate_user = create_user(
            db, 
            UserRole.CANDIDATE,
            name="Candidat Test",
            email="candidat@example.com",
            password="password123"
        )
        candidate = Candidat(
            user_id=candidate_user.id,
            cnie="AB123456",
            date_of_birth=datetime(1990, 1, 1),
            nationality="Maroc",
            current_job_title="Développeur Web",
            years_of_experience=5,
            education_level="Master",
            availability_date=datetime.utcnow() + timedelta(days=30),
            preferred_job_type="CDI",
            preferred_location="Casablanca"
        )
        db.add(candidate)
        db.commit()
        
        print("Utilisateurs de test créés avec succès!")
        print("\nIdentifiants de connexion:")
        print("Admin: admin@example.com / password123")
        print("Recruteur: recruteur@example.com / password123")
        print("Candidat: candidat@example.com / password123")
        
    except Exception as e:
        print(f"Erreur lors de la création des données: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()