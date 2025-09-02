# 🚀 Migration de la Base de Données

Ce dossier contient les scripts nécessaires pour migrer votre base de données vers la nouvelle structure.

## 📋 Modifications Apportées

### 1. Table `user` - Informations de base
- ✅ **Champs existants conservés** : `id`, `name`, `email`, `hashed_password`, `image`, `role`
- ➕ **Nouveaux champs ajoutés** : `date_of_birth`, `phone`, `address`, `city`, `nationality`, `skills`, `bio`
- 🔄 **Champs déplacés** : `phone`, `address`, `city`, `nationality` depuis la table `candidat`

### 2. Table `candidat` - Informations spécifiques
- ✅ **Champs conservés** : `cnie`, `years_of_experience`, `current_job_title`
- ➕ **Nouveaux champs** : `education_level`, `availability_date`, `preferred_job_type`, `preferred_location`, `preferred_salary`
- 🔗 **Nouvelles relations** : `educations`, `experiences`

### 3. Nouvelles Tables
- 📚 **`education`** : Formation liée directement au candidat
- 💼 **`experience`** : Expérience professionnelle liée directement au candidat

## 🛠️ Installation et Exécution

### Option 1 : Script PowerShell (Recommandé)
```powershell
# Dans le dossier backend
.\run_migration.ps1
```

### Option 2 : Manuel
```bash
# 1. Installer les dépendances
python install_migration_deps.py

# 2. Exécuter la migration
python migrate_user_table.py
```

## ⚠️ Prérequis

- Python 3.7+
- pip installé
- Accès à la base de données PostgreSQL
- Base de données `recrutement` existante

## 🔧 Configuration

Modifiez les paramètres de connexion dans `migrate_user_table.py` si nécessaire :

```python
DB_CONFIG = {
    'host': 'localhost',
    'port': 5432,
    'database': 'recrutement',
    'user': 'postgres',
    'password': 'postgres'
}
```

## 📊 Processus de Migration

1. **Vérification** : Connexion à la base de données
2. **Ajout de champs** : `date_of_birth` dans `user`
3. **Création des tables** : `education_new`, `experience_new`
4. **Migration des données** : Copie des données existantes
5. **Remplacement** : Renommage des tables
6. **Nettoyage** : Suppression des anciennes tables

## 🧪 Test Post-Migration

### 1. Créer un nouvel utilisateur
```sql
INSERT INTO "user" (id, name, email, hashed_password, role, phone, date_of_birth, address, city, nationality)
VALUES (
    'user_123',
    'John Doe',
    'john@example.com',
    'hashed_password_here',
    'CANDIDATE',
    '+212 6XX XXX XXX',
    '1990-01-01',
    '123 Rue Example',
    'Casablanca',
    'Marocaine'
);
```

### 2. Créer un candidat
```sql
INSERT INTO candidat (user_id, cnie, current_job_title, years_of_experience)
VALUES (
    'user_123',
    'AB123456',
    'Développeur Full Stack',
    5
);
```

### 3. Ajouter une formation
```sql
INSERT INTO education (id, candidate_id, institution, degree, field_of_study, start_date, end_date)
VALUES (
    'edu_123',
    'user_123',
    'Université Hassan II',
    'Master',
    'Informatique',
    '2015-09-01',
    '2017-06-30'
);
```

### 4. Ajouter une expérience
```sql
INSERT INTO experience (id, candidate_id, company, position, start_date, end_date)
VALUES (
    'exp_123',
    'user_123',
    'Tech Company',
    'Développeur Senior',
    '2018-01-01',
    '2023-12-31'
);
```

## 🔍 Vérification

```sql
-- Vérifier la structure de la table user
\d "user"

-- Vérifier la structure de la table candidat
\d candidat

-- Vérifier les nouvelles tables
\d education
\d experience

-- Vérifier les relations
SELECT u.name, u.email, u.phone, c.cnie, c.current_job_title
FROM "user" u
JOIN candidat c ON u.id = c.user_id
WHERE u.role = 'CANDIDATE';
```

## 🚨 En Cas de Problème

### Rollback automatique
Les anciennes tables sont renommées en `education_old` et `experience_old` pour permettre un rollback.

### Restauration manuelle
```sql
-- Restaurer les anciennes tables
ALTER TABLE education RENAME TO education_new;
ALTER TABLE experience RENAME TO experience_new;
ALTER TABLE education_old RENAME TO education;
ALTER TABLE experience_old RENAME TO experience;
```

## 📞 Support

En cas de problème, vérifiez :
1. Les logs de migration
2. La connexion à la base de données
3. Les permissions utilisateur
4. L'espace disque disponible

## 🎯 Prochaines Étapes

Après la migration :
1. Redémarrer l'application backend
2. Mettre à jour les modèles SQLAlchemy
3. Tester les nouvelles fonctionnalités
4. Mettre à jour l'interface utilisateur
