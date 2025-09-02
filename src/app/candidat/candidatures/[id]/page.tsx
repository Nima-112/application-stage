'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';
import { CandidateApplicationsService, EnrichedJobApplication } from '@/services/candidateApplicationsService';

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const auth = useAuth();
  const [application, setApplication] = useState<EnrichedJobApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchApplication = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const applicationData = await CandidateApplicationsService.getEnrichedApplicationById(id as string);
        
        if (!applicationData) {
          setError('Candidature non trouvée');
          return;
        }
        
        setApplication(applicationData);
      } catch (err) {
        console.error('Erreur lors du chargement de la candidature:', err);
        setError('Erreur lors du chargement de la candidature');
      } finally {
        setLoading(false);
      }
    };

    if (auth.isAuthenticated) {
      fetchApplication();
    }
  }, [id, auth.isAuthenticated]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'interviewed': return 'info';
      case 'accepted': return 'success';
      case 'rejected': return 'danger';
      default: return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Candidat"}>
        <div className="container mx-auto py-8 px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
            <div className="h-32 bg-gray-200 rounded mb-6"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Candidat"}>
        <div className="container mx-auto py-8 px-4">
                <div className="text-center">
            <div className="text-red-600 text-xl mb-4">{error}</div>
            <Button onClick={() => router.push('/candidat/candidatures')}>
                      Retour aux candidatures
            </Button>
                  </div>
                </div>
      </MainLayout>
    );
  }

  if (!application) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Candidat"}>
        <div className="container mx-auto py-8 px-4">
          <div className="text-center">
            <div className="text-gray-600 text-xl mb-4">Candidature non trouvée</div>
            <Button onClick={() => router.push('/candidat/candidatures')}>
              Retour aux candidatures
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Candidat"}>
      <div className="container mx-auto py-8 px-4">
          {/* En-tête avec navigation */}
        <div className="mb-6">
                <Link 
                  href="/candidat/candidatures"
            className="text-blue-600 hover:text-blue-800 mb-4 inline-flex items-center"
                >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Retour aux candidatures
                </Link>
          
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">
              Détails de la candidature
            </h1>
                      <Badge variant={getStatusBadgeVariant(application.status)}>
              {application.status === 'pending' && 'En attente'}
              {application.status === 'interviewed' && 'Entretien effectué'}
              {application.status === 'accepted' && 'Acceptée'}
              {application.status === 'rejected' && 'Refusée'}
                      </Badge>
                    </div>
                  </div>
                  
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Colonne principale - Détails de l'offre */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations de l'offre d'emploi */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Poste et entreprise</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                    {application.jobTitle}
                  </h3>
                  <p className="text-lg text-gray-700 mb-1">
                    {application.company}
                  </p>
                  <p className="text-gray-600 flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {application.location}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                    <p className="text-sm text-gray-500">Salaire</p>
                    <p className="font-medium">{application.salary}</p>
                    </div>
                  <div>
                    <p className="text-sm text-gray-500">Type de contrat</p>
                    <p className="font-medium">{application.contractType}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description du poste */}
            <Card>
            <CardHeader>
              <CardTitle>Description du poste</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {application.jobDescription}
                </p>
              </CardContent>
            </Card>

            {/* Exigences et compétences */}
            {application.requirements && application.requirements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Exigences et compétences</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    {application.requirements.map((req, index) => (
                      <li key={index}>{req}</li>
                  ))}
                </ul>
            </CardContent>
          </Card>
            )}

            {/* Avantages */}
            {application.benefits && application.benefits.length > 0 && (
              <Card>
            <CardHeader>
                  <CardTitle>Avantages</CardTitle>
            </CardHeader>
            <CardContent>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    {application.benefits.map((benefit, index) => (
                      <li key={index}>{benefit}</li>
                    ))}
                  </ul>
            </CardContent>
          </Card>
                        )}
                      </div>
                      
          {/* Colonne latérale - Informations de candidature */}
          <div className="space-y-6">
            {/* Statut et correspondance */}
          <Card>
            <CardHeader>
                <CardTitle>Statut de la candidature</CardTitle>
            </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {application.matchPercentage}%
                  </div>
                  <p className="text-sm text-gray-600">Correspondance avec le poste</p>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Date de candidature</p>
                    <p className="font-medium">{formatDate(application.applicationDate)}</p>
                  </div>
                  
                  {application.interviewDate && (
                    <div>
                      <p className="text-sm text-gray-500">Date d'entretien</p>
                      <p className="font-medium">{formatDate(application.interviewDate)}</p>
                    </div>
                  )}
                    
                  {application.interviewScore && (
                    <div>
                      <p className="text-sm text-gray-500">Score d'entretien</p>
                      <p className="font-medium">{application.interviewScore}/100</p>
                    </div>
                  )}
              </div>
            </CardContent>
          </Card>

            {/* Documents */}
            <Card>
              <CardHeader>
                <CardTitle>Documents</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500 mb-2">CV</p>
                  {application.cv ? (
                    <a 
                      href={application.cv} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      Voir le CV
                    </a>
                  ) : (
                    <p className="text-gray-500">Non fourni</p>
                  )}
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 mb-2">Lettre de motivation</p>
                  {application.coverLetter ? (
                    <a 
                      href={application.coverLetter} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      Voir la lettre
                    </a>
                  ) : (
                    <p className="text-gray-500">Non fournie</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="primary" 
                  className="w-full"
                  onClick={() => router.push(`/candidat/offres/${application.jobOfferId}`)}
                >
                  Voir l'offre complète
                </Button>
                
                {application.status === 'pending' && (
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => router.push(`/candidat/entretien/${application.jobOfferId}`)}
                  >
                    Passer un entretien
                  </Button>
                )}
                
                {application.status === 'accepted' && (
                  <Button 
                    variant="success" 
                    className="w-full"
                    onClick={() => router.push(`/candidat/rapports/${application.id}`)}
                  >
                    Voir le rapport
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
                </div>

        {/* Section feedback et commentaires */}
        {application.feedback && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Feedback et commentaires</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {application.feedback}
                </p>
              </div>
            </CardContent>
          </Card>
          )}
      </div>
    </MainLayout>
  );
}