import psycopg2

# Connexion à la base de données
conn = psycopg2.connect('postgresql://postgres:naima@localhost:5432/recrutement')
cur = conn.cursor()

# Récupérer les types d'énumération
cur.execute("SELECT typname FROM pg_type WHERE typtype = 'e'")
print('Enum types in database:')
for row in cur.fetchall():
    print(row[0])

print('\nColumns using enum types:')
# Récupérer les colonnes qui utilisent ces types d'énumération
cur.execute("""
    SELECT table_name, column_name, udt_name 
    FROM information_schema.columns 
    WHERE udt_name IN (
        'user_role', 'job_offer_status', 'application_status', 
        'skill_level', 'interview_status', 'question_type', 'question_category'
    )
""")

for row in cur.fetchall():
    print(f"{row[0]}.{row[1]} -> {row[2]}")

# Fermer la connexion
conn.close()