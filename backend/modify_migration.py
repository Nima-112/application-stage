import os
import re
from pathlib import Path

# Chemin vers le fichier de migration
migration_file = Path('alembic/versions/db69848e11b9_mise_a_jour_des_modeles_avec_noms_.py')

# Lire le contenu du fichier
with open(migration_file, 'r') as f:
    content = f.read()

# Modifier le contenu pour utiliser des try-except pour la création des types d'énumération
modified_content = content

# Ajouter les imports nécessaires
if 'import re' not in content:
    modified_content = modified_content.replace(
        'import sqlalchemy as sa',
        'import sqlalchemy as sa\nimport re'
    )

# Ajouter l'import pour psycopg2.errors.DuplicateObject
if 'from psycopg2.errors import DuplicateObject' not in modified_content:
    modified_content = modified_content.replace(
        'from sqlalchemy.dialects import postgresql',
        'from sqlalchemy.dialects import postgresql\nfrom psycopg2.errors import DuplicateObject'
    )

# Remplacer les CREATE TYPE directs par des try-except
enum_patterns = [
    'application_status',
    'skill_level',
    'interview_status',
    'question_type',
    'question_category',
    'user_role',
    'job_offer_status'
]

# Modifier le contenu pour ajouter des try-except pour chaque type d'énumération
for enum_name in enum_patterns:
    # Rechercher les instructions CREATE TYPE
    pattern = f'CREATE TYPE {enum_name}'
    matches = re.finditer(pattern, modified_content)
    for match in matches:
        # Trouver la position de l'instruction CREATE TYPE
        pos = match.start()
        # Trouver la fin de l'instruction (jusqu'au prochain point-virgule)
        end_pos = modified_content.find(';', pos) + 1
        if end_pos > 0:
            # Extraire l'instruction CREATE TYPE complète
            create_type_stmt = modified_content[pos:end_pos]
            # Remplacer par un try-except
            try_except_stmt = f"""
    # Essayer de créer le type {enum_name}, ignorer s'il existe déjà
    try:
        {create_type_stmt}
    except DuplicateObject:
        pass
"""
            modified_content = modified_content[:pos] + try_except_stmt + modified_content[end_pos:]

# Écrire le contenu modifié dans le fichier
with open(migration_file, 'w') as f:
    f.write(modified_content)

print(f"Le fichier de migration {migration_file} a été modifié pour gérer les types d'énumération existants.")