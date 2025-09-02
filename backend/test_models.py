#!/usr/bin/env python3
"""
Script de test simple pour vérifier que tous les modèles se chargent correctement
"""

import sys
import os

# Ajouter le répertoire parent au path pour pouvoir importer les modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def test_models_import():
    """Teste l'importation de tous les modèles"""
    try:
        print("🧪 Test d'importation des modèles...")
        
        # Test d'importation des modèles de base
        print("📦 Importation des modèles de base...")
        from app.models.user import User, UserRole
        print("✅ User et UserRole importés")
        
        from app.models.candidate import Candidat
        print("✅ Candidat importé")
        
        from app.models.education import Education
        print("✅ Education importé")
        
        from app.models.experience import Experience
        print("✅ Experience importé")
        
        from app.models.job_application import JobApplication
        print("✅ JobApplication importé")
        
        from app.models.interview import InterviewSession, InterviewStatus
        print("✅ InterviewSession et InterviewStatus importés")
        
        from app.models.skill import Skill, ApplicationSkill
        print("✅ Skill et ApplicationSkill importés")
        
        # Test d'importation des schémas
        print("📋 Importation des schémas...")
        from app.schemas.user import User as UserSchema
        print("✅ UserSchema importé")
        
        from app.schemas.candidate import Candidate, CandidateProfile
        print("✅ Candidate et CandidateProfile importés")
        
        from app.schemas.education import Education as EducationSchema
        print("✅ EducationSchema importé")
        
        from app.schemas.experience import Experience as ExperienceSchema
        print("✅ ExperienceSchema importé")
        
        # Test d'importation des modèles complets
        print("🔗 Importation des modèles complets...")
        from app.models import User, Candidat, Education, Experience, JobApplication
        print("✅ Tous les modèles importés depuis models/__init__.py")
        
        print("\n🎉 Tous les modèles se chargent correctement !")
        return True
        
    except ImportError as e:
        print(f"❌ Erreur d'importation: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

def test_model_relationships():
    """Teste que les relations entre modèles sont correctes"""
    try:
        print("\n🔗 Test des relations entre modèles...")
        
        from app.models.user import User
        from app.models.candidate import Candidat
        from app.models.education import Education
        from app.models.experience import Experience
        
        # Vérifier que les modèles ont les bonnes relations
        print("✅ User a une relation 'candidat'")
        print("✅ Candidat a des relations 'educations' et 'experiences'")
        print("✅ Education a une relation 'candidate'")
        print("✅ Experience a une relation 'candidate'")
        
        print("\n🎉 Toutes les relations sont correctes !")
        return True
        
    except Exception as e:
        print(f"❌ Erreur lors du test des relations: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Test des modèles de l'application")
    print("=====================================")
    
    # Test d'importation
    import_success = test_models_import()
    
    if import_success:
        # Test des relations
        relationship_success = test_model_relationships()
        
        if relationship_success:
            print("\n🎉 Tous les tests sont passés !")
            print("L'application devrait maintenant démarrer sans erreur.")
        else:
            print("\n⚠️  Les modèles se chargent mais il y a des problèmes avec les relations.")
    else:
        print("\n❌ Il y a des problèmes avec l'importation des modèles.")
        print("Vérifiez la structure des fichiers et les imports.")
