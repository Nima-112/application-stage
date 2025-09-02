# Script PowerShell pour démarrer l'application FastAPI

# Activer l'environnement virtuel et démarrer FastAPI avec le bon chemin Python
Write-Host "Activation de l'environnement virtuel..."
$venvPython = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
if (-Not (Test-Path $venvPython)) {
	Write-Host "Erreur : L'environnement virtuel n'existe pas dans $($venvPython)"
	exit 1
}

# Démarrer l'application FastAPI avec uvicorn via le bon python
Write-Host "Démarrage de l'application FastAPI..."
& $venvPython -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000