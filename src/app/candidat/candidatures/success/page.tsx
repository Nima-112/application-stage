'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import Button from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';
import { Card, CardContent } from '@/components/ui/Card';
import { jobOffersAPI } from '@/services/api';

interface JobOfferDetails {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary: string;
  job_type: string;
}

export default function ApplicationSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobId = searchParams.get('jobId');
  const [jobDetails, setJobDetails] = useState<JobOfferDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [countdown, setCountdown] = useState(10);
  const [showInterviewOption, setShowInterviewOption] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger les détails de l'offre depuis l'API
  useEffect(() => {
    const fetchJobDetails = async () => {
      if (!jobId) {
        setIsLoading(false);
        return;
      }

      try {
        setError(null);
        const jobOfferData = await jobOffersAPI.getJobOffer(jobId);
        
        setJobDetails({
          id: jobOfferData.id,
          title: jobOfferData.title,
          company: jobOfferData.company,
          location: jobOfferData.location,
          description: jobOfferData.description,
          salary: jobOfferData.salary,
          job_type: jobOfferData.job_type,
        });
      } catch (err) {
        console.error('Erreur lors du chargement des détails de l\'offre:', err);
        setError('Impossible de charger les détails de l\'offre d\'emploi');
        // Utiliser des données par défaut en cas d'erreur
        setJobDetails({
          id: jobId,
          title: 'Poste non disponible',
          company: 'Entreprise non disponible',
          location: 'Lieu non disponible',
          description: 'Description non disponible',
          salary: 'Non spécifié',
          job_type: 'Non spécifié',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchJobDetails();
  }, [jobId]);

  // Compte à rebours pour la redirection
  useEffect(() => {
    if (!isLoading && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      // Redirection par défaut vers la page des candidatures
      router.push('/candidat/candidatures');
    }
  }, [countdown, isLoading, router]);
  
  // Fonctions pour gérer les choix de l'utilisateur
  const handleAcceptInterview = () => {
    // Rediriger vers la page d'entretien avec l'ID de l'offre
    if (jobId) {
      router.push(`/candidat/entretien/${jobId}`);
    } else {
      router.push('/candidat/entretien');
    }
  };
  
  const handleViewApplications = () => {
    // Rediriger vers la page des candidatures
    router.push('/candidat/candidatures');
  };

  // Utiliser le contexte d'authentification
  const auth = useAuth();
  
  if (isLoading) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Candidat"}>
        <div className="container mx-auto py-8 px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
            <div className="h-32 bg-gray-200 rounded mb-6"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Candidat"}>
      <div className="container mx-auto py-16 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="mb-6 flex justify-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Candidature envoyée avec succès !</h1>
          
          {jobDetails ? (
            <div className="mb-6">
              <p className="text-lg text-gray-700 mb-2">
                Votre candidature pour le poste de <span className="font-medium">{jobDetails.title}</span> chez <span className="font-medium">{jobDetails.company}</span> a bien été enregistrée.
              </p>
              <p className="text-sm text-gray-600">
                {jobDetails.location} • {jobDetails.salary} • {jobDetails.job_type}
              </p>
            </div>
          ) : (
            <p className="text-lg text-gray-700 mb-6">
              Votre candidature a bien été enregistrée.
            </p>
          )}
          
          <div className="bg-blue-50 p-4 rounded-md border border-blue-200 mb-8 text-left">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-sm text-blue-700 mb-2">
                  <strong>Prochaines étapes :</strong>
                </p>
                <ul className="text-sm text-blue-700 list-disc pl-5 space-y-1">
                  <li>Le recruteur va examiner votre candidature</li>
                  <li>Vous avez la possibilité de passer un entretien immédiat avec notre agent IA pour améliorer votre dossier</li>
                  <li>Si votre profil correspond, le recruteur vous contactera pour un entretien</li>
                </ul>
              </div>
            </div>
          </div>
          
          {showInterviewOption ? (
            <Card className="mb-8 border border-green-200 bg-green-50">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Voulez-vous passer un entretien maintenant ?</h3>
                <p className="text-gray-700 mb-4">Passer un entretien avec notre agent IA augmente vos chances d'être sélectionné pour ce poste.</p>
                <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
                  <Button variant="primary" onClick={handleAcceptInterview}>Passer l'entretien maintenant</Button>
                  <Button variant="outline" onClick={handleViewApplications}>Voir mes candidatures</Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <p className="text-gray-600 mb-8">
              Vous serez redirigé vers vos candidatures dans <span className="font-medium">{countdown}</span> secondes...
            </p>
          )}
          
          {/* Informations supplémentaires sur l'offre */}
          {jobDetails && jobDetails.description && (
            <Card className="border border-gray-200">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">À propos du poste</h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {jobDetails.description.length > 200 
                    ? `${jobDetails.description.substring(0, 200)}...` 
                    : jobDetails.description
                  }
                </p>
                <div className="mt-4">
                  <Link 
                    href={`/candidat/offres/${jobDetails.id}`}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Voir l'offre complète →
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </MainLayout>
  );
}