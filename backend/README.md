# API Backend du Système de Recrutement

Cette API backend est développée avec FastAPI et fournit les fonctionnalités nécessaires pour gérer un système de recrutement complet.

## Fonctionnalités

- Gestion des utilisateurs (administrateurs, recruteurs, candidats)
- Gestion des offres d'emploi
- Gestion des candidatures
- Gestion des entretiens
- Authentification JWT

## Prérequis

- Python 3.8+
- PostgreSQL (ou Docker pour l'exécuter dans un conteneur)

## Installation

### Méthode 1: Installation automatique avec PowerShell (Windows)

1. Exécutez le script d'installation automatique:
```powershell
.\setup.ps1
```

Ce script va:
- Vérifier si Python est installé
- Créer un environnement virtuel
- Installer les dépendances
- Démarrer PostgreSQL avec Docker (si Docker est installé)
- Exécuter les migrations de base de données
- Initialiser la base de données avec des données de test

2. Démarrez l'application:
```powershell
.\start.ps1
```

### Méthode 2: Installation manuelle

1. Cloner le dépôt

2. Créer un environnement virtuel
```bash
python -m venv .venv
```

3. Activer l'environnement virtuel
```bash
# Windows
.venv\Scripts\activate

# Linux/Mac
source .venv/bin/activate
```

4. Installer les dépendances
```bash
pip install -r requirements.txt
```

5. Configurer la base de données PostgreSQL

   a. Avec Docker:
   ```bash
   docker-compose up -d
   ```
   
   b. Installation locale de PostgreSQL:
   - Créer une base de données nommée `recrutement`
   - Configurer les variables d'environnement dans le fichier `.env`

6. Exécuter les migrations de base de données
```bash
python -m alembic upgrade head
```

7. Initialiser la base de données avec des données de test
```bash
python init_db.py
```

## Démarrage

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

L'API sera disponible à l'adresse http://localhost:8000

La documentation Swagger sera disponible à l'adresse http://localhost:8000/docs

## Structure du projet

```
backend/
├── alembic/              # Migrations de base de données
├── app/
│   ├── api/              # Endpoints API
│   │   └── v1/
│   │       ├── endpoints/
│   │       └── api.py
│   ├── core/             # Configuration et sécurité
│   ├── db/               # Configuration de la base de données
│   ├── models/           # Modèles SQLAlchemy
│   ├── schemas/          # Schémas Pydantic
│   └── main.py           # Point d'entrée de l'application
├── .env                  # Variables d'environnement
├── docker-compose.yml    # Configuration Docker pour PostgreSQL
├── setup.ps1             # Script d'installation automatique
├── start.ps1             # Script de démarrage de l'application
└── requirements.txt      # Dépendances
```

## Développement

### Générer une nouvelle migration

Après avoir modifié les modèles SQLAlchemy, générez une nouvelle migration avec :

```bash
alembic revision --autogenerate -m "description de la migration"
```

### Appliquer les migrations

```bash
alembic upgrade head
```

## API Endpoints

### Authentification
- `POST /api/v1/auth/login` - Obtenir un token JWT
- `GET /api/v1/auth/login/test-token` - Tester un token JWT

### Utilisateurs
- `GET /api/v1/users/` - Lister les utilisateurs
- `POST /api/v1/users/` - Créer un utilisateur
- `GET /api/v1/users/{user_id}` - Obtenir un utilisateur
- `PUT /api/v1/users/{user_id}` - Mettre à jour un utilisateur
- `DELETE /api/v1/users/{user_id}` - Supprimer un utilisateur

### Offres d'emploi
- `GET /api/v1/job-offers/` - Lister les offres d'emploi
- `POST /api/v1/job-offers/` - Créer une offre d'emploi
- `GET /api/v1/job-offers/{job_offer_id}` - Obtenir une offre d'emploi
- `PUT /api/v1/job-offers/{job_offer_id}` - Mettre à jour une offre d'emploi
- `DELETE /api/v1/job-offers/{job_offer_id}` - Supprimer une offre d'emploi

### Candidatures
- `GET /api/v1/job-applications/` - Lister les candidatures
- `POST /api/v1/job-applications/` - Créer une candidature
- `GET /api/v1/job-applications/{job_application_id}` - Obtenir une candidature
- `PUT /api/v1/job-applications/{job_application_id}` - Mettre à jour une candidature
- `DELETE /api/v1/job-applications/{job_application_id}` - Supprimer une candidature