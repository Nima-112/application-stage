'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/ui/Card';
import Link from 'next/link';

export default function CandidatPage() {
  const router = useRouter();
  const auth = useAuth();

  // Cette page affiche maintenant le contenu des candidatures directement
  // au lieu de rediriger vers le dashboard
  return (
    <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Ahmed Benali"}>
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold mb-6">Bienvenue sur votre espace candidat</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Mes candidatures</h2>
              <p className="text-gray-600 mb-4">Consultez et gérez vos candidatures en cours.</p>
              <Link href="/candidat/candidatures" className="text-primary-600 hover:text-primary-700 font-medium">
                Voir mes candidatures →
              </Link>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Offres d'emploi</h2>
              <p className="text-gray-600 mb-4">Découvrez les offres d'emploi qui correspondent à votre profil.</p>
              <Link href="/candidat/offres" className="text-primary-600 hover:text-primary-700 font-medium">
                Explorer les offres →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}