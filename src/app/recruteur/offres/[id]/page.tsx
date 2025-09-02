'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';
import { UserRole } from '@/types';

export default function RecruiterJobOfferDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  
  const [jobOffer, setJobOffer] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Simuler le chargement des données depuis une API
  useEffect(() => {
    // Dans une application réelle, cela serait un appel API
    setTimeout(() => {
      try {
        // Simuler une offre d'emploi
        const offerData = {
          id: id,
          title: 'Développeur Frontend React',
          company: 'TechRecruit',
          location: 'Casablanca, Maroc',
          department: 'Développement Produit',
          type: 'full-time',
          category: 'it-software',
          createdAt: '2023-11-15T10:30:00Z',
          updatedAt: '2023-11-20T14:45:00Z',
          applicationDeadline: '2023-12-15T23:59:59Z',
          status: 'active',
          salary: '15 000 - 20 000 MAD',
          experience: '2-4 ans',
          education: 'Bac+5 en informatique ou équivalent',
          description: 'Nous recherchons un développeur Frontend React talentueux pour rejoindre notre équipe dynamique. Vous serez responsable de la conception et du développement d\'interfaces utilisateur réactives et intuitives pour nos applications web.',
          responsibilities: [
            'Développer des interfaces utilisateur réactives et intuitives',
            'Collaborer avec les designers UX/UI pour implémenter des designs',
            'Optimiser les applications pour une performance maximale',
            'Assurer la compatibilité cross-browser et la responsive design',
            'Participer aux revues de code et aux tests',
          ],
          requirements: [
            'Expérience professionnelle en développement Frontend avec React',
            'Maîtrise de JavaScript, HTML5, CSS3',
            'Connaissance des principes de responsive design',
            'Expérience avec les outils de gestion de versions (Git)',
            'Capacité à travailler en équipe et à communiquer efficacement',
          ],
          benefits: [
            'Salaire compétitif',
            'Assurance maladie',
            'Horaires flexibles',
            'Possibilité de télétravail',
            'Formation continue',
          ],
          applicationsCount: 12,
          viewsCount: 245,
          interviewsScheduled: 5,
          questionsCount: 3,
        };
        
        // Simuler des candidatures
        const applicationsData = [
          {
            id: '101',
            candidateName: 'Ahmed Benjelloun',
            applicationDate: '2023-11-16T09:15:00Z',
            status: 'reviewing',
            matchPercentage: 85,
            resumeUrl: '/resumes/ahmed-benjelloun.pdf',
            interviewDate: null,
          },
          {
            id: '102',
            candidateName: 'Fatima Zahra El Alaoui',
            applicationDate: '2023-11-17T14:30:00Z',
            status: 'interview_scheduled',
            matchPercentage: 92,
            resumeUrl: '/resumes/fatima-zahra.pdf',
            interviewDate: '2023-11-25T10:00:00Z',
          },
          {
            id: '103',
            candidateName: 'Karim Tazi',
            applicationDate: '2023-11-18T11:45:00Z',
            status: 'rejected',
            matchPercentage: 65,
            resumeUrl: '/resumes/karim-tazi.pdf',
            interviewDate: null,
          },
          {
            id: '104',
            candidateName: 'Nadia Benkaddour',
            applicationDate: '2023-11-19T16:20:00Z',
            status: 'accepted',
            matchPercentage: 95,
            resumeUrl: '/resumes/nadia-benkaddour.pdf',
            interviewDate: '2023-11-22T14:30:00Z',
          },
        ];
        
        setJobOffer(offerData);
        setApplications(applicationsData);
        setLoading(false);
      } catch (err) {
        setError('Une erreur est survenue lors du chargement des données.');
        setLoading(false);
      }
    }, 1000); // Simuler un délai de chargement
  }, [id]);

  // Fonction pour obtenir la classe de badge en fonction du statut
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'closed':
        return 'danger';
      case 'draft':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Fonction pour obtenir le texte du statut
  const getStatusText = (status) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'closed':
        return 'Clôturée';
      case 'draft':
        return 'Brouillon';
      default:
        return 'Inconnu';
    }
  };

  // Fonction pour obtenir la classe de badge en fonction du statut de candidature
  const getApplicationStatusBadgeVariant = (status) => {
    switch (status) {
      case 'new':
        return 'info';
      case 'reviewing':
        return 'warning';
      case 'interview_scheduled':
        return 'primary';
      case 'accepted':
        return 'success';
      case 'rejected':
        return 'danger';
      default:
        return 'default';
    }
  };

  // Fonction pour obtenir le texte du statut de candidature
  const getApplicationStatusText = (status) => {
    switch (status) {
      case 'new':
        return 'Nouvelle';
      case 'reviewing':
        return 'En cours d\'examen';
      case 'interview_scheduled':
        return 'Entretien planifié';
      case 'accepted':
        return 'Acceptée';
      case 'rejected':
        return 'Refusée';
      default:
        return 'Inconnu';
    }
  };

  // Afficher un état de chargement
  if (loading) {
    return (
      <MainLayout userRole={UserRole.RECRUITER}>
        <div className="bg-gray-50 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
              <span className="ml-3 text-lg font-medium text-gray-700">Chargement des données...</span>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Afficher un message d'erreur
  if (error || !jobOffer) {
    return (
      <MainLayout userRole={UserRole.RECRUITER}>
        <div className="bg-gray-50 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card>
              <CardContent className="py-10">
                <div className="text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <h3 className="mt-2 text-lg font-medium text-gray-900">Offre non trouvée</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {error || "Nous n'avons pas pu trouver l'offre d'emploi demandée."}
                  </p>
                  <div className="mt-6">
                    <Link 
                      href="/recruteur/offres"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Retour aux offres
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout userRole={UserRole.RECRUITER}>
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête avec navigation */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{jobOffer.title}</h1>
                <p className="mt-1 text-sm text-gray-500">
                  {jobOffer.company} • {jobOffer.location}
                </p>
              </div>
              <div className="mt-4 md:mt-0 space-x-3">
                <Link 
                  href="/recruteur/offres"
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Retour aux offres
                </Link>
                <Link 
                  href={`/recruteur/offres/modifier/${jobOffer.id}`}
                  className="inline-flex items-center px-3 py-2 border border-transparent shadow-sm text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Modifier
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Colonne principale */}
            <div className="lg:col-span-2 space-y-6">
              {/* Détails de l'offre */}
              <Card>
                <CardHeader>
                  <CardTitle>Détails de l'offre</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Statut et dates */}
                    <div className="flex flex-wrap gap-4 items-center">
                      <Badge variant={getStatusBadgeVariant(jobOffer.status)}>
                        {getStatusText(jobOffer.status)}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        Publiée le {formatDate(jobOffer.createdAt)}
                      </span>
                      <span className="text-sm text-gray-500">
                        Date limite: {formatDate(jobOffer.applicationDeadline)}
                      </span>
                    </div>

                    {/* Description */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
                      <p className="text-gray-700">{jobOffer.description}</p>
                    </div>

                    {/* Responsabilités */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Responsabilités</h3>
                      <ul className="list-disc pl-5 space-y-1 text-gray-700">
                        {jobOffer.responsibilities.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Exigences */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Exigences</h3>
                      <ul className="list-disc pl-5 space-y-1 text-gray-700">
                        {jobOffer.requirements.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Avantages */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Avantages</h3>
                      <ul className="list-disc pl-5 space-y-1 text-gray-700">
                        {jobOffer.benefits.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Candidatures */}
              <Card>
                <CardHeader>
                  <CardTitle>Candidatures ({applications.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {applications.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Candidat
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Date
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Statut
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Match
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {applications.map((application) => (
                            <tr key={application.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">
                                      {application.candidateName}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-500">
                                  {formatDate(application.applicationDate)}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <Badge variant={getApplicationStatusBadgeVariant(application.status)}>
                                  {getApplicationStatusText(application.status)}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="w-16 bg-gray-200 rounded-full h-2.5 mr-2">
                                    <div 
                                      className={`h-2.5 rounded-full ${application.matchPercentage >= 90 ? 'bg-green-600' : application.matchPercentage >= 70 ? 'bg-blue-600' : 'bg-yellow-500'}`}
                                      style={{ width: `${application.matchPercentage}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-sm text-gray-700">{application.matchPercentage}%</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <Link 
                                  href={`/recruteur/candidats/${application.id}`}
                                  className="text-primary-600 hover:text-primary-900 mr-3"
                                >
                                  Voir
                                </Link>
                                {application.status === 'reviewing' && (
                                  <button 
                                    className="text-primary-600 hover:text-primary-900 mr-3"
                                    onClick={() => console.log('Planifier entretien')}
                                  >
                                    Planifier
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <h3 className="mt-2 text-lg font-medium text-gray-900">Aucune candidature</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Cette offre n'a pas encore reçu de candidatures.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Colonne latérale */}
            <div className="space-y-6">
              {/* Informations sur l'offre */}
              <Card>
                <CardHeader>
                  <CardTitle>Informations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Département</h4>
                      <p className="mt-1 text-sm text-gray-900">{jobOffer.department}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Type de contrat</h4>
                      <p className="mt-1 text-sm text-gray-900">
                        {jobOffer.type === 'full-time' ? 'Temps plein' : 
                         jobOffer.type === 'part-time' ? 'Temps partiel' : 
                         jobOffer.type === 'internship' ? 'Stage' : 
                         jobOffer.type === 'freelance' ? 'Freelance' : jobOffer.type}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Catégorie</h4>
                      <p className="mt-1 text-sm text-gray-900">
                        {jobOffer.category === 'it-software' ? 'IT & Logiciel' : 
                         jobOffer.category === 'marketing' ? 'Marketing' : 
                         jobOffer.category === 'sales' ? 'Ventes' : 
                         jobOffer.category === 'finance' ? 'Finance' : jobOffer.category}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Salaire</h4>
                      <p className="mt-1 text-sm text-gray-900">{jobOffer.salary}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Expérience requise</h4>
                      <p className="mt-1 text-sm text-gray-900">{jobOffer.experience}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Formation</h4>
                      <p className="mt-1 text-sm text-gray-900">{jobOffer.education}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Statistiques */}
              <Card>
                <CardHeader>
                  <CardTitle>Statistiques</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Vues</span>
                      <span className="text-sm font-medium text-gray-900">{jobOffer.viewsCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Candidatures</span>
                      <span className="text-sm font-medium text-gray-900">{jobOffer.applicationsCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Entretiens planifiés</span>
                      <span className="text-sm font-medium text-gray-900">{jobOffer.interviewsScheduled}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Taux de conversion</span>
                      <span className="text-sm font-medium text-gray-900">
                        {jobOffer.applicationsCount > 0 
                          ? `${Math.round((jobOffer.interviewsScheduled / jobOffer.applicationsCount) * 100)}%` 
                          : '0%'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Questions personnalisées */}
              <Card>
                <CardHeader>
                  <CardTitle>Questions personnalisées</CardTitle>
                </CardHeader>
                <CardContent>
                  {jobOffer.questionsCount > 0 ? (
                    <div className="space-y-4">
                      <p className="text-sm text-gray-700">
                        Cette offre comporte {jobOffer.questionsCount} question(s) personnalisée(s) pour les candidats.
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => router.push(`/recruteur/offres/modifier/${jobOffer.id}?tab=questions`)}
                      >
                        Gérer les questions
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-sm text-gray-700">
                        Aucune question personnalisée n'a été ajoutée à cette offre.
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => router.push(`/recruteur/offres/modifier/${jobOffer.id}?tab=questions`)}
                      >
                        Ajouter des questions
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}