import uuid
from datetime import datetime, timedelta

from app.db.session import SessionLocal
from app.models.job_offer import JobOffer, JobOfferStatus, JobOfferType

# Créer une session de base de données
db = SessionLocal()

# Vérifier s'il y a déjà des offres d'emploi
existing_offers = db.query(JobOffer).count()
if existing_offers > 0:
    print(f"Il y a déjà {existing_offers} offres d'emploi dans la base de données.")
    exit(0)

# Créer quelques offres d'emploi
job_offers = [
    {
        "id": str(uuid.uuid4()),
        "title": "Développeur Full Stack",
        "description": "Nous recherchons un développeur Full Stack expérimenté pour rejoindre notre équipe.",
        "requirements": "JavaScript, React, Node.js, MongoDB, 3 ans d'expérience",
        "location": "Paris",
        "salary": "45000 - 60000 €",
        "company": "TechCorp",
        "job_type": JobOfferType.CDI,
        "recruiter_id": "1",  # Assurez-vous que cet ID existe dans votre base de données
        "status": JobOfferStatus.OPEN,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "expiry_date": datetime.utcnow() + timedelta(days=30)
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Data Scientist",
        "description": "Rejoignez notre équipe de data science pour travailler sur des projets passionnants.",
        "requirements": "Python, R, Machine Learning, SQL, 2 ans d'expérience",
        "location": "Lyon",
        "salary": "50000 - 65000 €",
        "company": "DataInsight",
        "job_type": JobOfferType.CDI,
        "recruiter_id": "1",  # Assurez-vous que cet ID existe dans votre base de données
        "status": JobOfferStatus.OPEN,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "expiry_date": datetime.utcnow() + timedelta(days=30)
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Développeur Frontend",
        "description": "Nous recherchons un développeur Frontend pour améliorer notre interface utilisateur.",
        "requirements": "HTML, CSS, JavaScript, React, 1 an d'expérience",
        "location": "Marseille",
        "salary": "40000 - 50000 €",
        "company": "WebDesign",
        "job_type": JobOfferType.CDD,
        "recruiter_id": "1",  # Assurez-vous que cet ID existe dans votre base de données
        "status": JobOfferStatus.OPEN,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "expiry_date": datetime.utcnow() + timedelta(days=30)
    },
    {
        "id": str(uuid.uuid4()),
        "title": "DevOps Engineer",
        "description": "Rejoignez notre équipe pour gérer notre infrastructure cloud et nos pipelines CI/CD.",
        "requirements": "Docker, Kubernetes, AWS, Jenkins, 3 ans d'expérience",
        "location": "Toulouse",
        "salary": "55000 - 70000 €",
        "company": "CloudTech",
        "job_type": JobOfferType.CDI,
        "recruiter_id": "1",  # Assurez-vous que cet ID existe dans votre base de données
        "status": JobOfferStatus.OPEN,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "expiry_date": datetime.utcnow() + timedelta(days=30)
    },
    {
        "id": str(uuid.uuid4()),
        "title": "UX/UI Designer",
        "description": "Nous recherchons un designer UX/UI talentueux pour créer des expériences utilisateur exceptionnelles.",
        "requirements": "Figma, Adobe XD, Sketch, 2 ans d'expérience",
        "location": "Bordeaux",
        "salary": "45000 - 55000 €",
        "company": "DesignStudio",
        "job_type": JobOfferType.FREELANCE,
        "recruiter_id": "1",  # Assurez-vous que cet ID existe dans votre base de données
        "status": JobOfferStatus.OPEN,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "expiry_date": datetime.utcnow() + timedelta(days=30)
    }
]

# Insérer les offres d'emploi dans la base de données
for job_offer_data in job_offers:
    job_offer = JobOffer(**job_offer_data)
    db.add(job_offer)

try:
    db.commit()
    print(f"{len(job_offers)} offres d'emploi ont été créées avec succès.")
except Exception as e:
    db.rollback()
    print(f"Erreur lors de la création des offres d'emploi: {e}")
finally:
    db.close()