#!/usr/bin/env python3
"""
Script de migration pour mettre à jour la structure de la base de données
"""

import asyncio
import asyncpg
import uuid
import logging
from datetime import datetime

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

async def migrate_database():
    """Effectue la migration de la base de données"""
    conn = None
    try:
        # 1. Connexion à la base de données
        logger.info("Connexion a la base de donnees...")
        conn = await asyncpg.connect(**DB_CONFIG)
        logger.info("Connexion etablie avec succes")
        
        # 2. Ajouter de nouveaux champs à la table user
        logger.info("Ajout de nouveaux champs a la table user...")
        try:
            # Ajouter date_of_birth
            await conn.execute('ALTER TABLE "user" ADD COLUMN IF NOT EXISTS date_of_birth DATE')
            logger.info("Colonne date_of_birth ajoutee")
            
            # Ajouter phone
            await conn.execute('ALTER TABLE "user" ADD COLUMN IF NOT EXISTS phone VARCHAR')
            logger.info("Colonne phone ajoutee")
            
            # Ajouter address
            await conn.execute('ALTER TABLE "user" ADD COLUMN IF NOT EXISTS address VARCHAR')
            logger.info("Colonne address ajoutee")
            
            # Ajouter city
            await conn.execute('ALTER TABLE "user" ADD COLUMN IF NOT EXISTS city VARCHAR')
            logger.info("Colonne city ajoutee")
            
            # Ajouter nationality
            await conn.execute('ALTER TABLE "user" ADD COLUMN IF NOT EXISTS nationality VARCHAR')
            logger.info("Colonne nationality ajoutee")
            
            # Ajouter skills
            await conn.execute('ALTER TABLE "user" ADD COLUMN IF NOT EXISTS skills VARCHAR')
            logger.info("Colonne skills ajoutee")
            
            # Ajouter bio
            await conn.execute('ALTER TABLE "user" ADD COLUMN IF NOT EXISTS bio TEXT')
            logger.info("Colonne bio ajoutee")
            
            # Modifier name pour être NOT NULL
            await conn.execute('ALTER TABLE "user" ALTER COLUMN name SET NOT NULL')
            logger.info("Colonne name modifiee pour etre NOT NULL")
            
        except Exception as e:
            logger.warning(f"Attention lors de l'ajout des colonnes user: {e}")
        
        # 3. Ajouter de nouveaux champs à la table candidat
        logger.info("Ajout de nouveaux champs a la table candidat...")
        try:
            # Ajouter education_level
            await conn.execute('ALTER TABLE candidat ADD COLUMN IF NOT EXISTS education_level VARCHAR')
            logger.info("Colonne education_level ajoutee")
            
            # Ajouter availability_date
            await conn.execute('ALTER TABLE candidat ADD COLUMN IF NOT EXISTS availability_date DATE')
            logger.info("Colonne availability_date ajoutee")
            
            # Ajouter preferred_job_type
            await conn.execute('ALTER TABLE candidat ADD COLUMN IF NOT EXISTS preferred_job_type VARCHAR')
            logger.info("Colonne preferred_job_type ajoutee")
            
            # Ajouter preferred_location
            await conn.execute('ALTER TABLE candidat ADD COLUMN IF NOT EXISTS preferred_location VARCHAR')
            logger.info("Colonne preferred_location ajoutee")
            
            # Ajouter preferred_salary
            await conn.execute('ALTER TABLE candidat ADD COLUMN IF NOT EXISTS preferred_salary VARCHAR')
            logger.info("Colonne preferred_salary ajoutee")
            
        except Exception as e:
            logger.warning(f"Attention lors de l'ajout des colonnes candidat: {e}")
        
        # 4. Créer les nouvelles tables education et experience
        logger.info("Creation des nouvelles tables...")
        
        # Vérifier si les anciennes tables existent
        old_education_exists = await conn.fetchval("""
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_name = 'education' 
                AND table_schema = 'public'
            )
        """)
        
        old_experience_exists = await conn.fetchval("""
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_name = 'experience' 
                AND table_schema = 'public'
            )
        """)
        
        # Créer la table education_new
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS education_new (
                id VARCHAR PRIMARY KEY,
                candidate_id VARCHAR NOT NULL,
                institution VARCHAR NOT NULL,
                degree VARCHAR NOT NULL,
                field_of_study VARCHAR NOT NULL,
                start_date TIMESTAMP NOT NULL,
                end_date TIMESTAMP,
                description TEXT,
                CONSTRAINT fk_education_candidate FOREIGN KEY (candidate_id) REFERENCES candidat(user_id) ON DELETE CASCADE
            )
        """)
        logger.info("Table education_new creee")
        
        # Créer la table experience_new
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS experience_new (
                id VARCHAR PRIMARY KEY,
                candidate_id VARCHAR NOT NULL,
                company VARCHAR NOT NULL,
                position VARCHAR NOT NULL,
                location VARCHAR,
                start_date TIMESTAMP NOT NULL,
                end_date TIMESTAMP,
                description TEXT,
                CONSTRAINT fk_experience_candidate FOREIGN KEY (candidate_id) REFERENCES candidat(user_id) ON DELETE CASCADE
            )
        """)
        logger.info("Table experience_new creee")
        
        # Créer des index pour améliorer les performances
        await conn.execute('CREATE INDEX IF NOT EXISTS idx_education_candidate ON education_new(candidate_id)')
        await conn.execute('CREATE INDEX IF NOT EXISTS idx_experience_candidate ON experience_new(candidate_id)')
        logger.info("Index crees")
        
        # 5. Migrer les données existantes si elles existent
        if old_education_exists or old_experience_exists:
            logger.info("Migration des donnees existantes...")
            try:
                # Vérifier si l'ancienne table education existe
                if old_education_exists:
                    logger.info("Migration des donnees d'education...")
                    # Migrer les données d'éducation existantes
                    old_educations = await conn.fetch("""
                        SELECT e.*, ja.candidate_id 
                        FROM education e
                        JOIN jobapplication ja ON e.job_application_id = ja.id
                    """)
                    
                    for edu in old_educations:
                        new_id = str(uuid.uuid4())
                        await conn.execute("""
                            INSERT INTO education_new (id, candidate_id, institution, degree, field_of_study, start_date, end_date, description)
                            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                        """, new_id, edu['candidate_id'], edu['institution'], edu['degree'], 
                             edu['field_of_study'], edu['start_date'], edu['end_date'], edu['description'])
                    
                    logger.info(f"{len(old_educations)} enregistrements d'education migres")
                
                # Vérifier si l'ancienne table experience existe
                if old_experience_exists:
                    logger.info("Migration des donnees d'experience...")
                    # Migrer les données d'expérience existantes
                    old_experiences = await conn.fetch("""
                        SELECT e.*, ja.candidate_id 
                        FROM experience e
                        JOIN jobapplication ja ON e.job_application_id = ja.id
                    """)
                    
                    for exp in old_experiences:
                        new_id = str(uuid.uuid4())
                        await conn.execute("""
                            INSERT INTO experience_new (id, candidate_id, company, position, location, start_date, end_date, description)
                            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                        """, new_id, exp['candidate_id'], exp['company'], exp['position'], 
                             exp['location'], exp['start_date'], exp['end_date'], exp['description'])
                    
                    logger.info(f"{len(old_experiences)} enregistrements d'experience migres")
                    
            except Exception as e:
                logger.warning(f"Attention lors de la migration des donnees: {e}")
        
        # 6. Remplacer les anciennes tables par les nouvelles
        logger.info("Remplacement des tables...")
        try:
            # Renommer les anciennes tables
            if old_education_exists:
                await conn.execute('ALTER TABLE education RENAME TO education_old')
                logger.info("Table education renommee en education_old")
            
            if old_experience_exists:
                await conn.execute('ALTER TABLE experience RENAME TO experience_old')
                logger.info("Table experience renommee en experience_old")
            
            # Renommer les nouvelles tables
            await conn.execute('ALTER TABLE education_new RENAME TO education')
            await conn.execute('ALTER TABLE experience_new RENAME TO experience')
            logger.info("Nouvelles tables renommees")
            
        except Exception as e:
            logger.warning(f"Attention lors du remplacement des tables: {e}")
        
        logger.info("\nMigration terminee avec succes!")
        logger.info("\nResume des modifications:")
        logger.info("- Champs ajoutes a la table user: date_of_birth, phone, address, city, nationality, skills, bio")
        logger.info("- Champs ajoutes a la table candidat: education_level, availability_date, preferred_job_type, preferred_location, preferred_salary")
        logger.info("- Nouvelles tables education et experience creees")
        logger.info("- Tables liees directement aux candidats (pas aux candidatures)")
        if old_education_exists or old_experience_exists:
            logger.info("- Donnees existantes migrees si disponibles")
        
    except Exception as e:
        logger.error(f"Erreur lors de la migration: {e}")
        raise
    finally:
        if conn:
            await conn.close()
            logger.info("Connexion a la base de donnees fermee")

if __name__ == "__main__":
    logger.info("Demarrage de la migration de la base de donnees...")
    asyncio.run(migrate_database())
