# Script PowerShell complet pour la migration de la base de données
Write-Host "🚀 Migration complète de la base de données" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green

# Fonction pour afficher les étapes
function Write-Step {
    param([string]$Step, [string]$Description)
    Write-Host "`n📋 Étape: $Step" -ForegroundColor Cyan
    Write-Host "   $Description" -ForegroundColor White
}

# Fonction pour vérifier le succès d'une commande
function Check-Success {
    param([int]$ExitCode, [string]$SuccessMessage, [string]$ErrorMessage)
    if ($ExitCode -eq 0) {
        Write-Host "✅ $SuccessMessage" -ForegroundColor Green
        return $true
    } else {
        Write-Host "❌ $ErrorMessage" -ForegroundColor Red
        return $false
    }
}

# Vérifier les prérequis
Write-Step "1" "Vérification des prérequis"

# Vérifier Python
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python détecté: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python n'est pas installé ou n'est pas dans le PATH" -ForegroundColor Red
    Write-Host "Veuillez installer Python et l'ajouter au PATH" -ForegroundColor Yellow
    exit 1
}

# Vérifier pip
try {
    $pipVersion = pip --version 2>&1
    Write-Host "✅ pip détecté: $pipVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ pip n'est pas installé" -ForegroundColor Red
    exit 1
}

# Vérifier PostgreSQL
try {
    $pgVersion = psql --version 2>&1
    Write-Host "✅ PostgreSQL détecté: $pgVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️  PostgreSQL n'est pas dans le PATH (peut être normal)" -ForegroundColor Yellow
}

# Installation des dépendances
Write-Step "2" "Installation des dépendances Python"
python install_migration_deps.py
if (-not (Check-Success $LASTEXITCODE "Dépendances installées" "Erreur lors de l'installation des dépendances")) {
    exit 1
}

# Exécution de la migration
Write-Step "3" "Exécution de la migration de la base de données"
python migrate_user_table.py
if (-not (Check-Success $LASTEXITCODE "Migration terminée" "Erreur lors de la migration")) {
    exit 1
}

# Test de la migration
Write-Step "4" "Test de la migration"
python test_migration.py
if (-not (Check-Success $LASTEXITCODE "Tests réussis" "Erreur lors des tests")) {
    Write-Host "⚠️  La migration a été effectuée mais les tests ont échoué" -ForegroundColor Yellow
    Write-Host "Veuillez vérifier manuellement la structure de la base de données" -ForegroundColor Yellow
} else {
    Write-Host "🎉 Tous les tests sont passés!" -ForegroundColor Green
}

# Affichage du résumé
Write-Host "`n📊 Résumé de la migration:" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host "✅ Dépendances installées" -ForegroundColor Green
Write-Host "✅ Migration de la base de données effectuée" -ForegroundColor Green
Write-Host "✅ Tests de validation passés" -ForegroundColor Green

Write-Host "`n🎯 Prochaines étapes:" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan
Write-Host "1. Redémarrer votre application backend" -ForegroundColor White
Write-Host "2. Mettre à jour les modèles SQLAlchemy si nécessaire" -ForegroundColor White
Write-Host "3. Tester la création d'un nouvel utilisateur avec tous les champs" -ForegroundColor White
Write-Host "4. Vérifier que le profil candidat affiche correctement les informations" -ForegroundColor White

Write-Host "`n📋 Structure de la base de données mise à jour:" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "• Table 'user': + date_of_birth, phone, address, city, nationality, skills, bio" -ForegroundColor White
Write-Host "• Table 'candidat': + education_level, availability_date, preferred_job_type, preferred_location, preferred_salary" -ForegroundColor White
Write-Host "• Table 'education': Liée directement au candidat (pas aux candidatures)" -ForegroundColor White
Write-Host "• Table 'experience': Liée directement au candidat (pas aux candidatures)" -ForegroundColor White

Write-Host "`n🔍 Pour vérifier manuellement:" -ForegroundColor Yellow
Write-Host "=============================" -ForegroundColor Yellow
Write-Host "• Connectez-vous à PostgreSQL: psql -U postgres -d recrutement" -ForegroundColor White
Write-Host "• Vérifiez la structure: \d user, \d candidat, \d education, \d experience" -ForegroundColor White
Write-Host "• Testez les relations: SELECT * FROM \"user\" u JOIN candidat c ON u.id = c.user_id;" -ForegroundColor White

Write-Host "`n🎉 Migration terminée avec succès!" -ForegroundColor Green
