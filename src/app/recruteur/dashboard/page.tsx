'use client';

import { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Badge, { badgeVariants } from '@/components/ui/Badge';
import Link from 'next/link';
import { UserRole } from '@/types';
import { recruiterAPI } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const recruiterId = user?.id || '1'; // Utiliser l'ID de l'utilisateur connecté ou une valeur par défaut
  
  // États pour stocker les données dynamiques
  const [stats, setStats] = useState({
    totalJobOffers: 0,
    activeJobOffers: 0,
    totalApplications: 0,
    newApplications: 0,
    interviewsCompleted: 0,
    candidatesHired: 0,
    averageApplicationsPerOffer: 0,
    conversionRate: 0,
  });

  const [recentApplications, setRecentApplications] = useState([]);
  const [recentJobOffers, setRecentJobOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les données au chargement du composant
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Récupérer les statistiques
        const statsData = await recruiterAPI.getDashboardStats(recruiterId);
        setStats(statsData);
        
        // Récupérer les candidatures récentes
        const applicationsData = await recruiterAPI.getRecentApplications(recruiterId, 5);
        setRecentApplications(applicationsData);
        
        // Récupérer les offres d'emploi récentes
        const jobOffersData = await recruiterAPI.getRecentJobOffers(recruiterId, 5);
        
        // Adapter le format des offres d'emploi pour correspondre à l'interface existante
        const formattedJobOffers = jobOffersData.map(offer => ({
          id: offer.id,
          title: offer.title,
          department: offer.company || 'Non spécifié', // Utiliser company comme department
          postedDate: offer.date,
          applicationsCount: offer.applications || 0,
          status: offer.status,
        }));
        
        setRecentJobOffers(formattedJobOffers);
      } catch (err) {
        console.error('Erreur lors du chargement des données du tableau de bord:', err);
        setError(err.message || 'Une erreur est survenue lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, [recruiterId]);

  // Fonction pour obtenir la classe CSS du badge en fonction du statut
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'reviewing':
        return 'bg-blue-100 text-blue-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      case 'draft':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Fonction pour obtenir le texte du statut en français
  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'reviewing':
        return 'En cours de révision';
      case 'accepted':
        return 'Accepté';
      case 'rejected':
        return 'Refusé';
      case 'active':
        return 'Active';
      case 'closed':
        return 'Clôturée';
      case 'draft':
        return 'Brouillon';
      default:
        return status;
    }
  };

  return (
    <MainLayout userRole={UserRole.RECRUITER} userName={user?.name || "Sarah Recruteuse"}>
      <div className="py-6">
        <div className="mx-auto px-4 sm:px-6 md:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">Tableau de bord recruteur</h1>
        </div>
        <div className="mx-auto px-4 sm:px-6 md:px-8">
          {/* Afficher un message d'erreur si nécessaire */}
          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Erreur de chargement</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Afficher un indicateur de chargement si nécessaire */}
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
              <span className="ml-3 text-lg text-gray-700">Chargement des données...</span>
            </div>
          ) : (
          {/* Statistiques */}
          <div className="mt-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {/* Offres d'emploi */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 rounded-md bg-primary-100 p-3">
                      <svg
                        className="h-6 w-6 text-primary-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Offres d'emploi</dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900">{stats.totalJobOffers}</div>
                        </dd>
                      </dl>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        <span className="font-medium text-green-600">{stats.activeJobOffers}</span> offres actives
                      </div>
                      <Link href="/recruteur/offres">
                        <div className="text-sm font-medium text-primary-600 hover:text-primary-500 cursor-pointer">
                          Voir toutes
                        </div>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Candidatures */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 rounded-md bg-blue-100 p-3">
                      <svg
                        className="h-6 w-6 text-blue-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                        />
                      </svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Candidatures</dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900">{stats.totalApplications}</div>
                        </dd>
                      </dl>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        <span className="font-medium text-blue-600">{stats.newApplications}</span> nouvelles
                      </div>
                      <Link href="/recruteur/candidats">
                        <div className="text-sm font-medium text-primary-600 hover:text-primary-500 cursor-pointer">
                          Voir toutes
                        </div>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Entretiens */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 rounded-md bg-yellow-100 p-3">
                      <svg
                        className="h-6 w-6 text-yellow-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Entretiens réalisés</dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900">{stats.interviewsCompleted}</div>
                        </dd>
                      </dl>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        <span className="font-medium text-yellow-600">{stats.candidatesHired}</span> candidats embauchés
                      </div>
                      <Link href="/recruteur/rapports">
                        <div className="text-sm font-medium text-primary-600 hover:text-primary-500 cursor-pointer">
                          Voir détails
                        </div>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Taux de conversion */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 rounded-md bg-green-100 p-3">
                      <svg
                        className="h-6 w-6 text-green-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Taux de conversion</dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900">{stats.conversionRate}%</div>
                        </dd>
                      </dl>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        <span className="font-medium text-gray-900">{stats.averageApplicationsPerOffer}</span> candidatures/offre
                      </div>
                      <div className="text-sm font-medium text-primary-600 hover:text-primary-500 cursor-pointer">
                        Voir rapport
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Candidatures récentes */}
            <Card>
              <CardHeader>
                <CardTitle>Candidatures récentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flow-root">
                  <ul className="-my-5 divide-y divide-gray-200">
                    {recentApplications.map((application) => (
                      <li key={application.id} className="py-4">
                        <div className="flex items-center space-x-4">
                          <div className="flex-shrink-0">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center text-white font-medium">
                              {application.candidateName.split(' ').map(name => name[0]).join('')}
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900">{application.candidateName}</p>
                            <p className="truncate text-sm text-gray-500">{application.jobTitle} • {new Date(application.date).toLocaleDateString('fr-FR')}</p>
                          </div>
                          <div>
                            <Badge className={getStatusBadgeClass(application.status)}>
                              {getStatusText(application.status)}
                            </Badge>
                          </div>
                          <div>
                            <Link href={`/recruteur/candidats/${application.id}`}>
                              <div className="inline-flex items-center rounded-full border border-gray-300 bg-white px-2.5 py-0.5 text-sm font-medium leading-5 text-gray-700 shadow-sm hover:bg-gray-50">
                                Voir
                              </div>
                            </Link>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6">
                  <Link href="/recruteur/candidats">
                    <div className="flex w-full items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50">
                      Voir toutes les candidatures
                    </div>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Offres d'emploi récentes */}
            <Card>
              <CardHeader>
                <CardTitle>Offres d'emploi récentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flow-root">
                  <ul className="-my-5 divide-y divide-gray-200">
                    {recentJobOffers.map((jobOffer) => (
                      <li key={jobOffer.id} className="py-4">
                        <div className="flex items-center space-x-4">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900">{jobOffer.title}</p>
                            <p className="truncate text-sm text-gray-500">
                              {jobOffer.department} • {new Date(jobOffer.postedDate).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div>
                            <Badge className={getStatusBadgeClass(jobOffer.status)}>
                              {getStatusText(jobOffer.status)}
                            </Badge>
                          </div>
                          <div>
                            <Link href={`/recruteur/offres/${jobOffer.id}`}>
                              <div className="inline-flex items-center rounded-full border border-gray-300 bg-white px-2.5 py-0.5 text-sm font-medium leading-5 text-gray-700 shadow-sm hover:bg-gray-50">
                                Voir
                              </div>
                            </Link>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6">
                  <Link href="/recruteur/offres">
                    <div className="flex w-full items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50">
                      Voir toutes les offres
                    </div>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}