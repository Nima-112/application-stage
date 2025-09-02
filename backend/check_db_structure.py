#!/usr/bin/env python3
"""
Script simple pour vérifier la structure de la base de données
"""

import asyncio
import asyncpg

# Configuration de la base de données
DB_CONFIG = {
    'host': 'localhost',
    'port': 5432,
    'database': 'recrutement',
    'user': 'postgres',
    'password': 'naima'
}

async def check_database_structure():
    """Vérifie la structure de la base de données"""
    conn = None
    try:
        # Connexion à la base de données
        print("Connexion a la base de donnees...")
        conn = await asyncpg.connect(**DB_CONFIG)
        print("Connexion etablie avec succes")
        
        # Vérifier la structure de la table user
        print("\n=== Structure de la table user ===")
        user_columns = await conn.fetch("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'user'
            ORDER BY ordinal_position
        """)
        
        for col in user_columns:
            print(f"  {col['column_name']}: {col['data_type']} ({'NULL' if col['is_nullable'] == 'YES' else 'NOT NULL'})")
        
        # Vérifier la structure de la table candidat
        print("\n=== Structure de la table candidat ===")
        candidat_columns = await conn.fetch("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'candidat'
            ORDER BY ordinal_position
        """)
        
        for col in candidat_columns:
            print(f"  {col['column_name']}: {col['data_type']} ({'NULL' if col['is_nullable'] == 'YES' else 'NOT NULL'})")
        
        # Vérifier la structure de la table education
        print("\n=== Structure de la table education ===")
        education_columns = await conn.fetch("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'education'
            ORDER BY ordinal_position
        """)
        
        for col in education_columns:
            print(f"  {col['column_name']}: {col['data_type']} ({'NULL' if col['is_nullable'] == 'YES' else 'NOT NULL'})")
        
        # Vérifier la structure de la table experience
        print("\n=== Structure de la table experience ===")
        experience_columns = await conn.fetch("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'experience'
            ORDER BY ordinal_position
        """)
        
        for col in experience_columns:
            print(f"  {col['column_name']}: {col['data_type']} ({'NULL' if col['is_nullable'] == 'YES' else 'NOT NULL'})")
        
        # Vérifier les contraintes de clés étrangères
        print("\n=== Contraintes de clés étrangères ===")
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
        
        for fk in foreign_keys:
            print(f"  {fk['table_name']}.{fk['column_name']} -> {fk['foreign_table_name']}.{fk['foreign_column_name']}")
        
    except Exception as e:
        print(f"Erreur: {e}")
        raise
    finally:
        if conn:
            await conn.close()
            print("\nConnexion fermee")

if __name__ == "__main__":
    print("Verification de la structure de la base de donnees")
    print("=" * 50)
    asyncio.run(check_database_structure())
