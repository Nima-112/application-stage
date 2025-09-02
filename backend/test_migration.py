#!/usr/bin/env python3
"""
Script de test pour vérifier que la migration a fonctionné correctement
"""

import asyncio
import asyncpg
from datetime import datetime, date
import uuid

# Configuration de la base de données
DB_CONFIG = {
    'host': 'localhost',
    'port': 5432,
    'database': 'recrutement',
    'user': 'postgres',
    'password': 'naima'
}

async def test_migration():
    """Teste que la migration a fonctionné correctement"""
    conn = None
    try:
        # Connexion à la base de données
        conn = await asyncpg.connect(**DB_CONFIG)
        print("✅ Connexion à la base de données établie")
        
        # 1. Vérifier la structure de la table user
        print("\n🔍 Vérification de la table user...")
        user_columns = await conn.fetch("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'user'
            ORDER BY ordinal_position
        """)
        
        expected_user_columns = {
            'id', 'name', 'email', 'hashed_password', 'image', 'role',
            'phone', 'date_of_birth', 'address', 'city', 'nationality',
            'skills', 'bio', 'created_at', 'updated_at'
        }
        
        actual_user_columns = {col['column_name'] for col in user_columns}
        missing_user_columns = expected_user_columns - actual_user_columns
        extra_user_columns = actual_user_columns - expected_user_columns
        
        if missing_user_columns:
            print(f"❌ Colonnes manquantes dans user: {missing_user_columns}")
        if extra_user_columns:
            print(f"⚠️  Colonnes supplémentaires dans user: {extra_user_columns}")
        if not missing_user_columns and not extra_user_columns:
            print("✅ Structure de la table user correcte")
        
        # 2. Vérifier la structure de la table candidat
        print("\n🔍 Vérification de la table candidat...")
        candidat_columns = await conn.fetch("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'candidat'
            ORDER BY ordinal_position
        """)
        
        expected_candidat_columns = {
            'user_id', 'cnie', 'current_job_title', 'years_of_experience',
            'education_level', 'availability_date', 'preferred_job_type',
            'preferred_location', 'preferred_salary'
        }
        
        actual_candidat_columns = {col['column_name'] for col in candidat_columns}
        missing_candidat_columns = expected_candidat_columns - actual_candidat_columns
        extra_candidat_columns = actual_candidat_columns - expected_candidat_columns
        
        if missing_candidat_columns:
            print(f"❌ Colonnes manquantes dans candidat: {missing_candidat_columns}")
        if extra_candidat_columns:
            print(f"⚠️  Colonnes supplémentaires dans candidat: {extra_candidat_columns}")
        if not missing_candidat_columns and not extra_candidat_columns:
            print("✅ Structure de la table candidat correcte")
        
        # 3. Vérifier la table education
        print("\n🔍 Vérification de la table education...")
        education_columns = await conn.fetch("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'education'
            ORDER BY ordinal_position
        """)
        
        expected_education_columns = {
            'id', 'candidate_id', 'institution', 'degree', 'field_of_study',
            'start_date', 'end_date', 'description'
        }
        
        actual_education_columns = {col['column_name'] for col in education_columns}
        missing_education_columns = expected_education_columns - actual_education_columns
        
        if missing_education_columns:
            print(f"❌ Colonnes manquantes dans education: {missing_education_columns}")
        else:
            print("✅ Structure de la table education correcte")
        
        # 4. Vérifier la table experience
        print("\n🔍 Vérification de la table experience...")
        experience_columns = await conn.fetch("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'experience'
            ORDER BY ordinal_position
        """)
        
        expected_experience_columns = {
            'id', 'candidate_id', 'company', 'position', 'location',
            'start_date', 'end_date', 'description'
        }
        
        actual_experience_columns = {col['column_name'] for col in experience_columns}
        missing_experience_columns = expected_experience_columns - actual_experience_columns
        
        if missing_experience_columns:
            print(f"❌ Colonnes manquantes dans experience: {missing_experience_columns}")
        else:
            print("✅ Structure de la table experience correcte")
        
        # 5. Vérifier les contraintes de clés étrangères
        print("\n🔍 Vérification des contraintes de clés étrangères...")
        foreign_keys = await conn.fetch("""
            SELECT 
                tc.table_name, 
                kcu.column_name, 
                ccu.table_name AS foreign_table_name,
                ccu.column_name AS foreign_column_name
            FROM information_schema.table_constraints AS tc
            JOIN information_schema.key_column_usage AS kcu
                ON tc.constraint_name = kcu.constraint_name
                AND tc.table_schema = kcu.table_schema
            JOIN information_schema.constraint_column_usage AS ccu
                ON ccu.constraint_name = tc.constraint_name
                AND ccu.table_schema = tc.table_schema
            WHERE tc.constraint_type = 'FOREIGN KEY'
            AND tc.table_name IN ('candidat', 'education', 'experience')
        """)
        
        expected_foreign_keys = {
            ('candidat', 'user_id', 'user', 'id'),
            ('education', 'candidate_id', 'candidat', 'user_id'),
            ('experience', 'candidate_id', 'candidat', 'user_id')
        }
        
        actual_foreign_keys = {
            (fk['table_name'], fk['column_name'], fk['foreign_table_name'], fk['foreign_column_name'])
            for fk in foreign_keys
        }
        
        missing_fks = expected_foreign_keys - actual_foreign_keys
        extra_fks = actual_foreign_keys - expected_foreign_keys
        
        if missing_fks:
            print(f"❌ Clés étrangères manquantes: {missing_fks}")
        if extra_fks:
            print(f"⚠️  Clés étrangères supplémentaires: {extra_fks}")
        if not missing_fks and not extra_fks:
            print("✅ Contraintes de clés étrangères correctes")
        
        # 6. Test d'insertion et de récupération
        print("\n🧪 Test d'insertion et de récupération...")
        
        # Créer un utilisateur de test
        test_user_id = str(uuid.uuid4())
        test_user_data = {
            'id': test_user_id,
            'name': 'Test User',
            'email': f'test_{test_user_id[:8]}@example.com',
            'hashed_password': 'test_hashed_password',
            'role': 'CANDIDATE',
            'phone': '+212 6XX XXX XXX',
            'date_of_birth': date(1990, 1, 1),
            'address': '123 Test Street',
            'city': 'Test City',
            'nationality': 'Test Nationality'
        }
        
        try:
            # Insérer l'utilisateur
            await conn.execute("""
                INSERT INTO "user" (id, name, email, hashed_password, role, phone, date_of_birth, address, city, nationality)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            """, *test_user_data.values())
            print("✅ Utilisateur de test inséré")
            
            # Créer un candidat de test
            test_candidate_data = {
                'user_id': test_user_id,
                'cnie': 'TEST123456',
                'current_job_title': 'Test Developer',
                'years_of_experience': 3
            }
            
            await conn.execute("""
                INSERT INTO candidat (user_id, cnie, current_job_title, years_of_experience)
                VALUES ($1, $2, $3, $4)
            """, *test_candidate_data.values())
            print("✅ Candidat de test inséré")
            
            # Créer une formation de test
            test_education_id = str(uuid.uuid4())
            test_education_data = {
                'id': test_education_id,
                'candidate_id': test_user_id,
                'institution': 'Test University',
                'degree': 'Bachelor',
                'field_of_study': 'Computer Science',
                'start_date': datetime(2015, 9, 1),
                'end_date': datetime(2019, 6, 30),
                'description': 'Test education description'
            }
            
            await conn.execute("""
                INSERT INTO education (id, candidate_id, institution, degree, field_of_study, start_date, end_date, description)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            """, *test_education_data.values())
            print("✅ Formation de test insérée")
            
            # Créer une expérience de test
            test_experience_id = str(uuid.uuid4())
            test_experience_data = {
                'id': test_experience_id,
                'candidate_id': test_user_id,
                'company': 'Test Company',
                'position': 'Test Position',
                'location': 'Test Location',
                'start_date': datetime(2019, 7, 1),
                'end_date': datetime(2023, 12, 31),
                'description': 'Test experience description'
            }
            
            await conn.execute("""
                INSERT INTO experience (id, candidate_id, company, position, location, start_date, end_date, description)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            """, *test_experience_data.values())
            print("✅ Expérience de test insérée")
            
            # Récupérer et vérifier les données
            user_data = await conn.fetchrow("""
                SELECT * FROM "user" WHERE id = $1
            """, test_user_id)
            
            if user_data:
                print("✅ Récupération de l'utilisateur réussie")
                print(f"   - Nom: {user_data['name']}")
                print(f"   - Email: {user_data['email']}")
                print(f"   - Téléphone: {user_data['phone']}")
                print(f"   - Date de naissance: {user_data['date_of_birth']}")
                print(f"   - Adresse: {user_data['address']}")
                print(f"   - Ville: {user_data['city']}")
                print(f"   - Nationalité: {user_data['nationality']}")
            else:
                print("❌ Échec de la récupération de l'utilisateur")
            
            # Récupérer le profil complet du candidat
            candidate_profile = await conn.fetchrow("""
                SELECT 
                    u.name, u.email, u.phone, u.date_of_birth, u.address, u.city, u.nationality,
                    c.cnie, c.current_job_title, c.years_of_experience,
                    COUNT(e.id) as education_count,
                    COUNT(exp.id) as experience_count
                FROM "user" u
                JOIN candidat c ON u.id = c.user_id
                LEFT JOIN education e ON c.user_id = e.candidate_id
                LEFT JOIN experience exp ON c.user_id = exp.candidate_id
                WHERE u.id = $1
                GROUP BY u.id, u.name, u.email, u.phone, u.date_of_birth, u.address, u.city, u.nationality,
                         c.cnie, c.current_job_title, c.years_of_experience
            """, test_user_id)
            
            if candidate_profile:
                print("✅ Récupération du profil candidat réussie")
                print(f"   - CNIE: {candidate_profile['cnie']}")
                print(f"   - Poste actuel: {candidate_profile['current_job_title']}")
                print(f"   - Années d'expérience: {candidate_profile['years_of_experience']}")
                print(f"   - Nombre de formations: {candidate_profile['education_count']}")
                print(f"   - Nombre d'expériences: {candidate_profile['experience_count']}")
            else:
                print("❌ Échec de la récupération du profil candidat")
            
            # Nettoyer les données de test
            await conn.execute("DELETE FROM experience WHERE id = $1", test_experience_id)
            await conn.execute("DELETE FROM education WHERE id = $1", test_education_id)
            await conn.execute("DELETE FROM candidat WHERE user_id = $1", test_user_id)
            await conn.execute('DELETE FROM "user" WHERE id = $1', test_user_id)
            print("✅ Données de test nettoyées")
            
        except Exception as e:
            print(f"❌ Erreur lors du test d'insertion: {e}")
        
        print("\n🎉 Test de migration terminé!")
        
    except Exception as e:
        print(f"❌ Erreur lors du test: {e}")
        raise
    finally:
        if conn:
            await conn.close()
            print("🔌 Connexion à la base de données fermée")

if __name__ == "__main__":
    print("🧪 Démarrage du test de migration...")
    asyncio.run(test_migration())
