#!/usr/bin/env python3
"""
Script pour installer les dépendances nécessaires à la migration
"""

import subprocess
import sys

def install_package(package):
    """Installe un package Python"""
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        print(f"✅ {package} installé avec succès")
        return True
    except subprocess.CalledProcessError:
        print(f"❌ Erreur lors de l'installation de {package}")
        return False

def main():
    """Installe les dépendances nécessaires"""
    print("🚀 Installation des dépendances pour la migration...")
    
    packages = [
        "asyncpg",
        "psycopg2-binary"
    ]
    
    success_count = 0
    for package in packages:
        if install_package(package):
            success_count += 1
    
    print(f"\n📊 Résumé: {success_count}/{len(packages)} packages installés avec succès")
    
    if success_count == len(packages):
        print("🎉 Toutes les dépendances sont installées!")
        print("Vous pouvez maintenant exécuter: python migrate_user_table.py")
    else:
        print("⚠️  Certaines dépendances n'ont pas pu être installées")
        print("Veuillez les installer manuellement")

if __name__ == "__main__":
    main()
