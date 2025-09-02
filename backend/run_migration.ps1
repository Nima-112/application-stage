# Script PowerShell pour exécuter la migration de la base de données
Write-Host "🚀 Démarrage de la migration de la base de données..." -ForegroundColor Green

# Vérifier si Python est installé
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python détecté: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python n'est pas installé ou n'est pas dans le PATH" -ForegroundColor Red
    Write-Host "Veuillez installer Python et l'ajouter au PATH" -ForegroundColor Yellow
    exit 1
}

# Vérifier si pip est installé
try {
    $pipVersion = pip --version 2>&1
    Write-Host "✅ pip détecté: $pipVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ pip n'est pas installé" -ForegroundColor Red
    exit 1
}

# Installer les dépendances
Write-Host "📦 Installation des dépendances..." -ForegroundColor Yellow
python install_migration_deps.py

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erreur lors de l'installation des dépendances" -ForegroundColor Red
    exit 1
}

# Exécuter la migration
Write-Host "🔄 Exécution de la migration..." -ForegroundColor Yellow
python migrate_user_table.py

if ($LASTEXITCODE -eq 0) {
    Write-Host "🎉 Migration terminée avec succès!" -ForegroundColor Green
} else {
    Write-Host "❌ Erreur lors de la migration" -ForegroundColor Red
    exit 1
}

Write-Host "`n📋 Prochaines étapes:" -ForegroundColor Cyan
Write-Host "1. Redémarrer votre application backend" -ForegroundColor White
Write-Host "2. Tester la création d'un nouvel utilisateur avec tous les champs" -ForegroundColor White
Write-Host "3. Vérifier que le profil candidat affiche correctement les informations" -ForegroundColor White
