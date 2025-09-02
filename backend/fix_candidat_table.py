#!/usr/bin/env python3
"""
Script pour corriger la structure de la table candidat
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

async def fix_candidat_table():
    """Corrige la structure de la table candidat"""
    conn = None
    try:
        # Connexion à la base de données
        print("Connexion a la base de donnees...")
        conn = await asyncpg.connect(**DB_CONFIG)
        print("Connexion etablie avec succes")
        
        # 1. Supprimer les colonnes incorrectes
        print("Suppression des colonnes incorrectes...")
        try:
            await conn.execute('ALTER TABLE candidat DROP COLUMN IF EXISTS education_id')
            print("Colonne education_id supprimee")
        except Exception as e:
            print(f"Attention lors de la suppression de education_id: {e}")
        
        try:
            await conn.execute('ALTER TABLE candidat DROP COLUMN IF EXISTS experience_id')
            print("Colonne experience_id supprimee")
        except Exception as e:
            print(f"Attention lors de la suppression de experience_id: {e}")
        
        # 2. Ajouter les colonnes manquantes
        print("Ajout des colonnes manquantes...")
        try:
            await conn.execute('ALTER TABLE candidat ADD COLUMN IF NOT EXISTS cnie VARCHAR')
            print("Colonne cnie ajoutee")
        except Exception as e:
            print(f"Attention lors de l'ajout de cnie: {e}")
        
        try:
            await conn.execute('ALTER TABLE candidat ADD COLUMN IF NOT EXISTS current_job_title VARCHAR')
            print("Colonne current_job_title ajoutee")
        except Exception as e:
            print(f"Attention lors de l'ajout de current_job_title: {e}")
        
        # 3. Vérifier la structure finale
        print("\n=== Structure finale de la table candidat ===")
        candidat_columns = await conn.fetch("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'candidat'
            ORDER BY ordinal_position
        """)
        
        for col in candidat_columns:
            print(f"  {col['column_name']}: {col['data_type']} ({'NULL' if col['is_nullable'] == 'YES' else 'NOT NULL'})")
        
        # 4. Vérifier les contraintes de clés étrangères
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
        
        print("\nCorrection de la table candidat terminee avec succes!")
        
    except Exception as e:
        print(f"Erreur: {e}")
        raise
    finally:
        if conn:
            await conn.close()
            print("Connexion fermee")

if __name__ == "__main__":
    print("Correction de la structure de la table candidat")
    print("=" * 50)
    asyncio.run(fix_candidat_table())
