#!/usr/bin/env python3
"""
Script pour améliorer les tables de profil avec toutes les colonnes nécessaires
pour une page de profil candidat 100% fonctionnelle
"""

import asyncio
import asyncpg
import logging

# Configuration de la base de données
DB_CONFIG = {
    'host': 'localhost',
    'port': 5432,
    'database': 'recrutement',
    'user': 'postgres',
    'password': 'naima'
}

# Configuration des logs
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

async def enhance_profile_tables():
    """Améliore les tables de profil avec toutes les colonnes nécessaires"""
    conn = None
    try:
        # 1. Connexion à la base de données
        logger.info("Connexion a la base de donnees...")
        conn = await asyncpg.connect(**DB_CONFIG)
        logger.info("Connexion etablie avec succes")
        
        # 2. Améliorer la table user
        logger.info("Amelioration de la table user...")
        await enhance_user_table(conn)
        
        # 3. Améliorer la table candidat
        logger.info("Amelioration de la table candidat...")
        await enhance_candidat_table(conn)
        
        # 4. Créer la table languages
        logger.info("Creation de la table languages...")
        await create_languages_table(conn)
        
        # 5. Améliorer la table education
        logger.info("Amelioration de la table education...")
        await enhance_education_table(conn)
        
        # 6. Améliorer la table experience
        logger.info("Amelioration de la table experience...")
        await enhance_experience_table(conn)
        
        # 7. Créer la table profile_pictures
        logger.info("Creation de la table profile_pictures...")
        await create_profile_pictures_table(conn)
        
        # 8. Créer la table cv_documents
        logger.info("Creation de la table cv_documents...")
        await create_cv_documents_table(conn)
        
        # 9. Créer la table candidate_skills
        logger.info("Creation de la table candidate_skills...")
        await create_candidate_skills_table(conn)
        
        logger.info("Toutes les ameliorations ont ete appliquees avec succes!")
        
    except Exception as e:
        logger.error(f"Erreur lors de l'amelioration des tables: {e}")
        raise
    finally:
        if conn:
            await conn.close()

async def enhance_user_table(conn):
    """Améliore la table user avec des colonnes supplémentaires"""
    try:
        # Ajouter des colonnes pour le profil complet
        columns_to_add = [
            "linkedin_url VARCHAR(500)",
            "github_url VARCHAR(500)",
            "portfolio_url VARCHAR(500)",
            "website_url VARCHAR(500)",
            "bio TEXT",
            "social_media JSONB",
            "preferences JSONB"
        ]
        
        for column_def in columns_to_add:
            column_name = column_def.split()[0]
            try:
                await conn.execute(f"ALTER TABLE \"user\" ADD COLUMN IF NOT EXISTS {column_def}")
                logger.info(f"Colonne {column_name} ajoutee a la table user")
            except Exception as e:
                logger.info(f"Colonne {column_name} existe deja ou erreur: {e}")
                
    except Exception as e:
        logger.error(f"Erreur lors de l'amelioration de la table user: {e}")
        raise

async def enhance_candidat_table(conn):
    """Améliore la table candidat avec des colonnes supplémentaires"""
    try:
        # Ajouter des colonnes pour le profil candidat complet
        columns_to_add = [
            "summary TEXT",
            "years_of_experience INTEGER",
            "current_salary VARCHAR(100)",
            "expected_salary VARCHAR(100)",
            "notice_period VARCHAR(100)",
            "work_permit VARCHAR(100)",
            "driving_license BOOLEAN DEFAULT false",
            "remote_work_preference VARCHAR(50)",
            "travel_willingness BOOLEAN DEFAULT false",
            "relocation_willingness BOOLEAN DEFAULT false",
            "certifications JSONB",
            "awards JSONB",
            "publications JSONB",
            "volunteer_experience JSONB",
            "interests TEXT[]",
            "soft_skills TEXT[]"
        ]
        
        for column_def in columns_to_add:
            column_name = column_def.split()[0]
            try:
                await conn.execute(f"ALTER TABLE candidat ADD COLUMN IF NOT EXISTS {column_def}")
                logger.info(f"Colonne {column_name} ajoutee a la table candidat")
            except Exception as e:
                logger.info(f"Colonne {column_name} existe deja ou erreur: {e}")
                
    except Exception as e:
        logger.error(f"Erreur lors de l'amelioration de la table candidat: {e}")
        raise

async def create_languages_table(conn):
    """Crée la table languages pour les langues du candidat"""
    try:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS languages (
                id VARCHAR PRIMARY KEY,
                candidate_id VARCHAR NOT NULL REFERENCES candidat(user_id) ON DELETE CASCADE,
                language_name VARCHAR(100) NOT NULL,
                proficiency_level VARCHAR(50) NOT NULL CHECK (proficiency_level IN ('débutant', 'intermédiaire', 'avancé', 'natif')),
                years_of_experience INTEGER DEFAULT 0,
                certificate VARCHAR(500),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """)
        
        # Créer un index pour améliorer les performances
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_languages_candidate_id ON languages(candidate_id)
        """)
        
        logger.info("Table languages creee avec succes")
        
    except Exception as e:
        logger.error(f"Erreur lors de la creation de la table languages: {e}")
        raise

async def enhance_education_table(conn):
    """Améliore la table education avec des colonnes supplémentaires"""
    try:
        # Ajouter des colonnes pour l'éducation complète
        columns_to_add = [
            "degree_type VARCHAR(100)",
            "field_of_study VARCHAR(200)",
            "gpa DECIMAL(3,2)",
            "honors TEXT[]",
            "activities TEXT[]",
            "certificate_url VARCHAR(500)",
            "is_current BOOLEAN DEFAULT false",
            "country VARCHAR(100)",
            "city VARCHAR(100)"
        ]
        
        for column_def in columns_to_add:
            column_name = column_def.split()[0]
            try:
                await conn.execute(f"ALTER TABLE education ADD COLUMN IF NOT EXISTS {column_def}")
                logger.info(f"Colonne {column_name} ajoutee a la table education")
            except Exception as e:
                logger.info(f"Colonne {column_name} existe deja ou erreur: {e}")
                
    except Exception as e:
        logger.error(f"Erreur lors de l'amelioration de la table education: {e}")
        raise

async def enhance_experience_table(conn):
    """Améliore la table experience avec des colonnes supplémentaires"""
    try:
        # Ajouter des colonnes pour l'expérience complète
        columns_to_add = [
            "employment_type VARCHAR(50)",
            "industry VARCHAR(100)",
            "company_size VARCHAR(50)",
            "responsibilities TEXT[]",
            "achievements TEXT[]",
            "technologies_used TEXT[]",
            "team_size INTEGER",
            "reports_to VARCHAR(200)",
            "salary_range VARCHAR(100)",
            "reason_for_leaving TEXT",
            "is_current BOOLEAN DEFAULT false",
            "company_website VARCHAR(500)",
            "company_linkedin VARCHAR(500)"
        ]
        
        for column_def in columns_to_add:
            column_name = column_def.split()[0]
            try:
                await conn.execute(f"ALTER TABLE experience ADD COLUMN IF NOT EXISTS {column_def}")
                logger.info(f"Colonne {column_name} ajoutee a la table experience")
            except Exception as e:
                logger.info(f"Colonne {column_name} existe deja ou erreur: {e}")
                
    except Exception as e:
        logger.error(f"Erreur lors de l'amelioration de la table experience: {e}")
        raise

async def create_profile_pictures_table(conn):
    """Crée la table profile_pictures pour gérer les photos de profil"""
    try:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS profile_pictures (
                id VARCHAR PRIMARY KEY,
                user_id VARCHAR NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
                image_url VARCHAR(500) NOT NULL,
                image_type VARCHAR(50) DEFAULT 'profile',
                file_size INTEGER,
                dimensions VARCHAR(20),
                is_active BOOLEAN DEFAULT true,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """)
        
        # Créer un index pour améliorer les performances
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_profile_pictures_user_id ON profile_pictures(user_id)
        """)
        
        logger.info("Table profile_pictures creee avec succes")
        
    except Exception as e:
        logger.error(f"Erreur lors de la creation de la table profile_pictures: {e}")
        raise

async def create_cv_documents_table(conn):
    """Crée la table cv_documents pour gérer les CVs"""
    try:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS cv_documents (
                id VARCHAR PRIMARY KEY,
                candidate_id VARCHAR NOT NULL REFERENCES candidat(user_id) ON DELETE CASCADE,
                document_name VARCHAR(200) NOT NULL,
                document_url VARCHAR(500) NOT NULL,
                document_type VARCHAR(50) DEFAULT 'cv',
                file_size INTEGER,
                file_extension VARCHAR(10),
                is_active BOOLEAN DEFAULT true,
                version VARCHAR(20) DEFAULT '1.0',
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """)
        
        # Créer un index pour améliorer les performances
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_cv_documents_candidate_id ON cv_documents(candidate_id)
        """)
        
        logger.info("Table cv_documents creee avec succes")
        
    except Exception as e:
        logger.error(f"Erreur lors de la creation de la table cv_documents: {e}")
        raise

async def create_candidate_skills_table(conn):
    """Crée la table candidate_skills pour gérer les compétences des candidats"""
    try:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS candidate_skills (
                id VARCHAR PRIMARY KEY,
                candidate_id VARCHAR NOT NULL REFERENCES candidat(user_id) ON DELETE CASCADE,
                skill_name VARCHAR(200) NOT NULL,
                proficiency_level VARCHAR(50) NOT NULL CHECK (proficiency_level IN ('débutant', 'intermédiaire', 'avancé', 'expert')),
                years_of_experience INTEGER DEFAULT 0,
                last_used DATE,
                certification VARCHAR(500),
                projects TEXT[],
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """)
        
        # Créer un index pour améliorer les performances
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_candidate_skills_candidate_id ON candidate_skills(candidate_id)
        """)
        
        logger.info("Table candidate_skills creee avec succes")
        
    except Exception as e:
        logger.error(f"Erreur lors de la creation de la table candidate_skills: {e}")
        raise

if __name__ == "__main__":
    asyncio.run(enhance_profile_tables())
