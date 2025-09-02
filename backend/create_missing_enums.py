import psycopg2
import os
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# Récupérer les informations de connexion à la base de données
POSTGRES_SERVER = os.getenv("POSTGRES_SERVER", "localhost")
POSTGRES_USER = os.getenv("POSTGRES_USER", "postgres")
POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD", "postgres")
POSTGRES_DB = os.getenv("POSTGRES_DB", "app")

# Définir les types d'énumération à vérifier/créer
enums_to_check = {
    "job_offer_status": ["OPEN", "CLOSED"],
    "application_status": ["PENDING", "INTERVIEW_SCHEDULED", "INTERVIEW_COMPLETED", "ACCEPTED", "REJECTED"],
    "skill_level": ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"],
    "interview_status": ["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
    "question_type": ["TEXT", "QCM", "ORAL"],
    "question_category": ["GENERAL", "TECHNICAL", "BEHAVIORAL"],
    "user_role": ["ADMIN", "RECRUITER", "CANDIDATE"]
}

def create_missing_enums():
    # Se connecter à la base de données
    conn = psycopg2.connect(
        host=POSTGRES_SERVER,
        user=POSTGRES_USER,
        password=POSTGRES_PASSWORD,
        dbname=POSTGRES_DB
    )
    
    # Créer un curseur
    cur = conn.cursor()
    
    try:
        # Récupérer les types d'énumération existants
        cur.execute("""
            SELECT t.typname as enum_name
            FROM pg_type t 
            JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
            WHERE t.typtype = 'e'
            AND n.nspname = 'public'
        """)
        
        existing_enums = [row[0] for row in cur.fetchall()]
        print(f"Types d'énumération existants: {existing_enums}")
        
        # Vérifier et créer les types d'énumération manquants
        for enum_name, enum_values in enums_to_check.items():
            if enum_name not in existing_enums:
                print(f"Création du type d'énumération {enum_name}...")
                values_str = ", ".join([f"'{val}'" for val in enum_values])
                create_enum_sql = f"CREATE TYPE {enum_name} AS ENUM ({values_str})"
                cur.execute(create_enum_sql)
                print(f"Type d'énumération {enum_name} créé avec succès.")
            else:
                print(f"Le type d'énumération {enum_name} existe déjà.")
        
        # Valider les modifications
        conn.commit()
        print("Tous les types d'énumération ont été vérifiés et créés si nécessaire.")
        
    except Exception as e:
        # Annuler les modifications en cas d'erreur
        conn.rollback()
        print(f"Erreur lors de la création des types d'énumération: {e}")
    finally:
        # Fermer le curseur et la connexion
        cur.close()
        conn.close()

if __name__ == "__main__":
    create_missing_enums()