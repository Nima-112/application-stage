# Script PowerShell pour configurer l'environnement de développement

# Vérifier si Python est installé
try {
    $pythonVersion = python --version
    Write-Host "Python est installé: $pythonVersion"
} catch {
    Write-Host "Python n'est pas installé ou n'est pas dans le PATH. Veuillez installer Python 3.8 ou supérieur."
    exit 1
}

# Créer un environnement virtuel s'il n'existe pas
if (-not (Test-Path -Path ".venv")) {
    Write-Host "Création de l'environnement virtuel..."
    python -m venv .venv
}

# Activer l'environnement virtuel
Write-Host "Activation de l'environnement virtuel..."
& ".venv\Scripts\Activate.ps1"

# Installer les dépendances
Write-Host "Installation des dépendances..."
pip install -r requirements.txt

# Vérifier si Docker est installé
try {
    $dockerVersion = docker --version
    Write-Host "Docker est installé: $dockerVersion"
    
    # Démarrer les services Docker
    Write-Host "Démarrage des services Docker..."
    docker-compose up -d
} catch {
    Write-Host "Docker n'est pas installé ou n'est pas dans le PATH."
    Write-Host "Veuillez installer Docker Desktop pour Windows et l'exécuter."
    Write-Host "Ensuite, exécutez 'docker-compose up -d' pour démarrer les services."
}

# Exécuter les migrations de base de données
Write-Host "Exécution des migrations de base de données..."
python -m alembic upgrade head

# Initialiser la base de données avec des données de test
Write-Host "Initialisation de la base de données avec des données de test..."
python init_db.py

Write-Host "Configuration terminée. Vous pouvez maintenant démarrer l'application avec 'uvicorn app.main:app --reload'"