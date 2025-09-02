'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/ui/Card';
import Link from 'next/link';

export default function RecruiterPage() {
  const router = useRouter();
  const auth = useAuth();

  return (
    <MainLayout userRole={auth.userRole || UserRole.RECRUITER} userName={auth.userName || "Sarah Recruteuse"}>
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold mb-6">Bienvenue dans votre espace recruteur</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Tableau de bord</h2>
              <p className="text-gray-600 mb-4">Consultez les statistiques et gérez vos activités de recrutement.</p>
              <Link href="/recruteur/dashboard" className="text-primary-600 hover:text-primary-700 font-medium">
                Accéder au tableau de bord →
              </Link>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Candidatures</h2>
              <p className="text-gray-600 mb-4">Gérez les candidatures reçues pour vos offres d'emploi.</p>
              <Link href="/recruteur/candidats" className="text-primary-600 hover:text-primary-700 font-medium">
                Voir les candidatures →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}