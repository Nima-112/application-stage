#!/usr/bin/env python3
"""
Configuration centralisée pour la base de données
"""

# Configuration de la base de données PostgreSQL
DB_CONFIG = {
    'host': 'localhost',
    'port': 5432,
    'database': 'recrutement',
    'user': 'postgres',
    'password': 'postgres'
}

# Configuration de connexion pour SQLAlchemy
DATABASE_URL = f"postgresql://{DB_CONFIG['user']}:{DB_CONFIG['password']}@{DB_CONFIG['host']}:{DB_CONFIG['port']}/{DB_CONFIG['database']}"

# Configuration pour les migrations
MIGRATION_CONFIG = {
    'backup_before_migration': True,
    'create_backup_tables': True,
    'migrate_existing_data': True,
    'test_after_migration': True
}

# Configuration des tables à migrer
TABLES_TO_MIGRATE = [
    'user',
    'candidat',
    'education',
    'experience'
]

# Configuration des champs à ajouter/modifier
USER_TABLE_CHANGES = {
    'add_columns': [
        'date_of_birth DATE',
        'phone VARCHAR',
        'address VARCHAR',
        'city VARCHAR',
        'nationality VARCHAR',
        'skills VARCHAR',
        'bio TEXT'
    ],
    'modify_columns': [
        'name VARCHAR NOT NULL'
    ]
}

CANDIDAT_TABLE_CHANGES = {
    'add_columns': [
        'education_level VARCHAR',
        'availability_date DATE',
        'preferred_job_type VARCHAR',
        'preferred_location VARCHAR',
        'preferred_salary VARCHAR'
    ],
    'remove_columns': [
        'date_of_birth',
        'nationality'
    ]
}

# Configuration des nouvelles tables
NEW_TABLES = {
    'education': {
        'columns': [
            'id VARCHAR PRIMARY KEY',
            'candidate_id VARCHAR NOT NULL',
            'institution VARCHAR NOT NULL',
            'degree VARCHAR NOT NULL',
            'field_of_study VARCHAR NOT NULL',
            'start_date TIMESTAMP NOT NULL',
            'end_date TIMESTAMP',
            'description TEXT'
        ],
        'foreign_keys': [
            'CONSTRAINT fk_education_candidate FOREIGN KEY (candidate_id) REFERENCES candidat(user_id) ON DELETE CASCADE'
        ],
        'indexes': [
            'CREATE INDEX idx_education_candidate ON education(candidate_id)'
        ]
    },
    'experience': {
        'columns': [
            'id VARCHAR PRIMARY KEY',
            'candidate_id VARCHAR NOT NULL',
            'company VARCHAR NOT NULL',
            'position VARCHAR NOT NULL',
            'location VARCHAR',
            'start_date TIMESTAMP NOT NULL',
            'end_date TIMESTAMP',
            'description TEXT'
        ],
        'foreign_keys': [
            'CONSTRAINT fk_experience_candidate FOREIGN KEY (candidate_id) REFERENCES candidat(user_id) ON DELETE CASCADE'
        ],
        'indexes': [
            'CREATE INDEX idx_experience_candidate ON experience(candidate_id)'
        ]
    }
}

# Configuration des tests
TEST_CONFIG = {
    'create_test_data': True,
    'cleanup_test_data': True,
    'test_user_count': 1,
    'test_education_count': 1,
    'test_experience_count': 1
}

# Configuration des logs
LOG_CONFIG = {
    'level': 'INFO',
    'format': '%(asctime)s - %(levelname)s - %(message)s',
    'file': 'migration.log'
}

def get_connection_string():
    """Retourne la chaîne de connexion pour la base de données"""
    return DATABASE_URL

def get_db_config():
    """Retourne la configuration de la base de données"""
    return DB_CONFIG.copy()

def get_migration_config():
    """Retourne la configuration des migrations"""
    return MIGRATION_CONFIG.copy()

def get_new_tables_config():
    """Retourne la configuration des nouvelles tables"""
    return NEW_TABLES.copy()

def get_test_config():
    """Retourne la configuration des tests"""
    return TEST_CONFIG.copy()

if __name__ == "__main__":
    print("🔧 Configuration de la base de données")
    print("=====================================")
    print(f"Host: {DB_CONFIG['host']}")
    print(f"Port: {DB_CONFIG['port']}")
    print(f"Database: {DB_CONFIG['database']}")
    print(f"User: {DB_CONFIG['user']}")
    print(f"URL: {DATABASE_URL}")
    
    print("\n📋 Tables à migrer:")
    for table in TABLES_TO_MIGRATE:
        print(f"  - {table}")
    
    print("\n🆕 Nouvelles tables:")
    for table_name, config in NEW_TABLES.items():
        print(f"  - {table_name}")
        for column in config['columns']:
            print(f"    {column}")
