'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { UserRole } from '@/types';

export default function AdminHomePage() {
  const router = useRouter();
  
  return (
    <MainLayout userRole={UserRole.ADMIN} userName="Admin Système">
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900">Bienvenue dans votre espace administrateur</h1>
            <p className="mt-4 text-lg text-gray-600">
              Gérez les recruteurs, les candidats et les offres d'emploi de la plateforme
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Carte pour le tableau de bord */}
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle>Tableau de bord</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Consultez les statistiques et les indicateurs clés de performance de la plateforme.
                </p>
                <Link 
                  href="/admin/dashboard" 
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-blue-100 hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 w-full justify-center"               
                >
                  Accéder au tableau de bord
                </Link>
              </CardContent>
            </Card>

            {/* Carte pour les recruteurs */}
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle>Recruteurs</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Gérez les comptes recruteurs, approuvez les inscriptions et suivez leur activité.
                </p>
                <Link 
                  href="/admin/recruteurs" 
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-blue-100 hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 w-full justify-center"
                >
                  Gérer les recruteurs
                </Link>
              </CardContent>
            </Card>

            {/* Carte pour les candidats */}
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle>Candidats</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Consultez les profils des candidats, gérez leurs comptes et suivez leur parcours.
                </p>
                <Link 
                  href="/admin/candidats" 
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-blue-100 hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 w-full justify-center"                >
                  Gérer les candidats
                </Link>
              </CardContent>
            </Card>

            {/* Carte pour les offres d'emploi */}
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle>Offres d'emploi</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Supervisez toutes les offres d'emploi publiées, modérez le contenu et suivez les statistiques.
                </p>
                <Link 
                  href="/admin/offres" 
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-blue-100 hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 w-full justify-center"                
                >
                  Gérer les offres
                </Link>
              </CardContent>
            </Card>

            {/* Carte pour les rapports */}
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle>Rapports</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Générez et consultez des rapports détaillés sur l'activité de la plateforme.
                </p>
                <Link 
                  href="/admin/rapports" 
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-blue-100 hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 w-full justify-center"                
                >
                  Voir les rapports
                </Link>
              </CardContent>
            </Card>

            {/* Carte pour les paramètres */}
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle>Paramètres</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Configurez les paramètres de la plateforme, les notifications et les options de sécurité.
                </p>
                <Link 
                  href="/admin/parametres" 
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-blue-100 hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 w-full justify-center"                
                >
                  Configurer
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}