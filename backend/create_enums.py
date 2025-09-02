import os
import logging
import psycopg2
from app.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_enums():
    try:
        # Connexion à la base de données
        conn = psycopg2.connect(
            host=settings.POSTGRES_SERVER,
            database=settings.POSTGRES_DB,
            user=settings.POSTGRES_USER,
            password=settings.POSTGRES_PASSWORD
        )
        conn.autocommit = True
        cursor = conn.cursor()
        
        # Liste des types énumérés à créer
        enum_types = [
            "user_role",
            "job_offer_status",
            "application_status",
            "skill_level",
            "interview_status",
            "question_type",
            "question_category"
        ]
        
        # Vérifier et créer chaque type énuméré
        for enum_type in enum_types:
            cursor.execute(f"SELECT EXISTS(SELECT 1 FROM pg_type WHERE typname = '{enum_type}');")
            exists = cursor.fetchone()[0]
            
            if not exists:
                logger.info(f"Création du type énuméré {enum_type}")
                # Lire le fichier SQL pour trouver la définition du type
                sql_file_path = os.path.join(os.path.dirname(__file__), 'app', 'db', 'create_enums.sql')
                with open(sql_file_path, 'r') as f:
                    sql_content = f.read()
                
                # Extraire la commande de création pour ce type spécifique
                import re
                pattern = f"CREATE TYPE {enum_type} AS ENUM \(.*?\);\n"
                match = re.search(pattern, sql_content, re.DOTALL)
                
                if match:
                    create_command = match.group(0)
                    cursor.execute(create_command)
                    logger.info(f"Type énuméré {enum_type} créé avec succès")
                else:
                    logger.error(f"Définition du type {enum_type} non trouvée dans le fichier SQL")
            else:
                logger.info(f"Le type énuméré {enum_type} existe déjà")
        
        logger.info("Vérification des types énumérés terminée")
        
    except Exception as e:
        logger.error(f"Erreur lors de la création des types énumérés: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    create_enums()