'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function LogoutPage() {
  const router = useRouter();
  const { logout } = useAuth();

  useEffect(() => {
    const handleLogout = async () => {
      try {
        // Déconnecter l'utilisateur (fonction asynchrone maintenant)
        await logout();
        
        // Rediriger vers la page d'accueil après déconnexion réussie
        router.push('/');
      } catch (error) {
        console.error('Erreur lors de la déconnexion:', error);
        // Rediriger quand même vers la page d'accueil en cas d'erreur
        router.push('/');
      }
    };
    
    handleLogout();
  }, [logout, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Déconnexion en cours...</h1>
        <p className="text-gray-600">Vous allez être redirigé vers la page d'accueil.</p>
      </div>
    </div>
  );
}