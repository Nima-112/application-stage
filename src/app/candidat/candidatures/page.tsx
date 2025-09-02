'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem, SelectSeparator } from '@/components/ui/select/index';
import { UserRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { jobApplicationsAPI, jobOffersAPI, interviewsAPI } from '@/services/api';

export default function CandidateApplicationsPage() {
  const auth = useAuth();
  // États pour les candidatures et les filtres
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [filteredInterviews, setFilteredInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [interviewStatusFilter, setInterviewStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [activeTab, setActiveTab] = useState('applications');
  const [error, setError] = useState(null);
  
  // Charger les données depuis l'API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Récupérer toutes les candidatures
        const applicationsResponse = await jobApplicationsAPI.getJobApplications();
        const applicationsData = applicationsResponse.job_applications || [];
        
        // Récupérer les détails des offres d'emploi pour chaque candidature
        const enrichedApplications = await Promise.all(
          applicationsData.map(async (app) => {
            try {
              // Récupérer les détails de l'offre d'emploi
              const jobOfferDetails = await jobOffersAPI.getJobOffer(app.job_offer_id);
              
              // Récupérer les informations d'entretien si disponibles
              let interviewDetails = null;
              if (app.status === 'INTERVIEW_SCHEDULED' || app.status === 'INTERVIEW_COMPLETED') {
                try {
                  const interviewsResponse = await interviewsAPI.getInterviews();
                  const appInterviews = interviewsResponse.interviews?.filter(
                    interview => interview.job_application_id === app.id
                  ) || [];
                  if (appInterviews.length > 0) {
                    interviewDetails = appInterviews[0]; // Prendre le premier entretien
                  }
                } catch (interviewError) {
                  console.log('Pas d\'entretien trouvé pour cette candidature:', interviewError);
                }
              }
              
              return {
                id: app.id,
                jobTitle: jobOfferDetails.title || 'Titre non disponible',
                company: jobOfferDetails.company || 'Entreprise non disponible',
                location: jobOfferDetails.location || 'Lieu non disponible',
                applicationDate: app.created_at,
                status: mapApiStatusToFrontend(app.status),
                interviewDate: interviewDetails?.start_time || null,
                interviewScore: app.interview_score || interviewDetails?.total_score || null,
                jobDescription: jobOfferDetails.description || 'Description non disponible',
                matchPercentage: calculateMatchPercentage(app, jobOfferDetails),
                feedback: app.interview_report || interviewDetails?.report || null,
                salary: jobOfferDetails.salary || 'Non spécifié',
                contractType: jobOfferDetails.job_type || 'Non spécifié',
                cv: app.cv,
                coverLetter: app.cover_letter,
                jobOfferId: app.job_offer_id,
                candidateId: app.candidate_id,
                // Données supplémentaires de l'offre
                requirements: jobOfferDetails.requirements || [],
                benefits: jobOfferDetails.benefits || [],
                // Données d'entretien
                interviewDuration: interviewDetails?.duration || null,
                interviewType: interviewDetails?.type || null,
                interviewStatus: interviewDetails?.status || null,
              };
            } catch (error) {
              console.error(`Erreur lors du chargement des détails pour la candidature ${app.id}:`, error);
              // Retourner une candidature avec des données partielles
              return {
          id: app.id,
                jobTitle: 'Titre non disponible',
                company: 'Entreprise non disponible',
                location: 'Lieu non disponible',
          applicationDate: app.created_at,
          status: mapApiStatusToFrontend(app.status),
                interviewDate: null,
                interviewScore: app.interview_score || null,
                jobDescription: 'Description non disponible',
                matchPercentage: 0,
                feedback: app.interview_report || null,
                salary: 'Non spécifié',
                contractType: 'Non spécifié',
                cv: app.cv,
                coverLetter: app.cover_letter,
                jobOfferId: app.job_offer_id,
                candidateId: app.candidate_id,
                requirements: [],
                benefits: [],
                interviewDuration: null,
                interviewType: null,
                interviewStatus: null,
              };
            }
          })
        );
        
        setApplications(enrichedApplications);
        setFilteredApplications(enrichedApplications);
        
        // Créer les données d'entretien à partir des candidatures enrichies
        const interviewsData = enrichedApplications
          .filter(app => app.interviewDate || app.status === 'interviewed' || app.status === 'accepted' || app.status === 'rejected')
          .map(app => ({
            id: `interview-${app.id}`,
            jobTitle: app.jobTitle,
            company: app.company,
            location: app.location,
            applicationId: app.id,
            interviewDate: app.interviewDate || app.applicationDate,
            status: app.interviewStatus || mapInterviewStatus(app.status),
            duration: app.interviewDuration || 45,
            type: app.interviewType || 'virtual',
            score: app.interviewScore,
            feedback: app.feedback,
            jobOfferId: app.jobOfferId,
          }));
        
        setInterviews(interviewsData);
        setFilteredInterviews(interviewsData);
        
      } catch (error) {
        console.error('Erreur lors du chargement des candidatures:', error);
        setError('Erreur lors du chargement des candidatures. Veuillez réessayer.');
      } finally {
        setLoading(false);
      }
    };
    
    if (auth.isAuthenticated) {
      fetchData();
    }
  }, [auth.isAuthenticated]);
  
  // Fonction pour calculer le pourcentage de correspondance
  const calculateMatchPercentage = (application, jobOffer) => {
    // Logique simple de calcul de correspondance
    // Dans une implémentation réelle, vous pourriez utiliser l'IA ou des algorithmes plus sophistiqués
    let score = 70; // Score de base
    
    // Bonus pour les compétences correspondantes
    if (application.skills && jobOffer.required_skills) {
      const matchingSkills = application.skills.filter(skill => 
        jobOffer.required_skills.includes(skill)
      );
      score += (matchingSkills.length / jobOffer.required_skills.length) * 20;
    }
    
    // Bonus pour l'expérience
    if (application.yearsOfExperience && jobOffer.min_experience) {
      if (parseInt(application.yearsOfExperience) >= parseInt(jobOffer.min_experience)) {
        score += 10;
      }
    }
    
    return Math.min(Math.floor(score), 100);
  };
  
  // Fonction pour mapper les statuts de l'API vers les statuts du frontend
  const mapApiStatusToFrontend = (apiStatus) => {
    switch (apiStatus) {
      case 'PENDING': return 'pending';
      case 'INTERVIEW_SCHEDULED': return 'pending';
      case 'INTERVIEW_COMPLETED': return 'interviewed';
      case 'ACCEPTED': return 'accepted';
      case 'REJECTED': return 'rejected';
      default: return 'pending';
    }
  };
  
  // Fonction pour mapper le statut d'entretien
  const mapInterviewStatus = (applicationStatus) => {
    switch (applicationStatus) {
      case 'interviewed': return 'completed';
      case 'accepted': return 'completed';
      case 'rejected': return 'completed';
      case 'pending': return 'scheduled';
      default: return 'scheduled';
    }
  };

  // Effet pour filtrer et trier les candidatures
  useEffect(() => {
    let result = [...applications];
    
    // Filtrer par terme de recherche
    if (searchTerm) {
      result = result.filter(app => 
        app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.company.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filtrer par statut
    if (statusFilter !== 'all') {
      result = result.filter(app => app.status === statusFilter);
    }
    
    // Trier les résultats
    result = sortApplications(result, sortBy);
    
    setFilteredApplications(result);
  }, [applications, searchTerm, statusFilter, sortBy]);
  
  // Effet pour filtrer et trier les entretiens
  useEffect(() => {
    let result = [...interviews];
    
    // Filtrer par terme de recherche
    if (searchTerm) {
      result = result.filter(interview => 
        interview.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        interview.company.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filtrer par statut
    if (interviewStatusFilter !== 'all') {
      result = result.filter(interview => interview.status === interviewStatusFilter);
    }
    
    // Trier les résultats
    result = sortInterviews(result, sortBy);
    
    setFilteredInterviews(result);
  }, [interviews, searchTerm, interviewStatusFilter, sortBy]);

  // Fonction pour formater les dates
  const formatDate = (dateString) => {
    if (!dateString) return 'Non planifié';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };
  
  // Fonction pour formater l'heure
  const formatTime = (dateString) => {
    if (!dateString) return '';
    const options = { hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleTimeString('fr-FR', options);
  };

  // Fonction pour obtenir la classe de badge en fonction du statut
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'interviewed':
        return 'info';
      case 'accepted':
        return 'success';
      case 'rejected':
        return 'danger';
      default:
        return 'default';
    }
  };

  // Fonction pour obtenir le texte du statut
  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'interviewed':
        return 'Entretien effectué';
      case 'accepted':
        return 'Accepté';
      case 'rejected':
        return 'Refusé';
      default:
        return 'Inconnu';
    }
  };

  // Fonction pour obtenir la classe de badge en fonction du pourcentage de correspondance
  const getMatchBadgeVariant = (percentage) => {
    if (percentage >= 90) return 'success';
    if (percentage >= 75) return 'info';
    if (percentage >= 60) return 'warning';
    return 'default';
  };
  
  // Fonction pour obtenir la classe de badge en fonction du score d'entretien
  const getScoreBadgeVariant = (score) => {
    if (score === null) return 'default';
    if (score >= 8) return 'success';
    if (score >= 6) return 'info';
    if (score >= 4) return 'warning';
    return 'danger';
  };

  // Fonction pour trier les candidatures
  const sortApplications = (apps, sortOption) => {
    const sorted = [...apps];
    
    switch (sortOption) {
      case 'date-desc':
        return sorted.sort((a, b) => new Date(b.applicationDate) - new Date(a.applicationDate));
      case 'date-asc':
        return sorted.sort((a, b) => new Date(a.applicationDate) - new Date(b.applicationDate));
      case 'match-desc':
        return sorted.sort((a, b) => b.matchPercentage - a.matchPercentage);
      case 'company-asc':
        return sorted.sort((a, b) => a.company.localeCompare(b.company));
      case 'status':
        return sorted.sort((a, b) => {
          const statusOrder = { accepted: 1, interviewed: 2, pending: 3, rejected: 4 };
          return statusOrder[a.status] - statusOrder[b.status];
        });
      default:
        return sorted;
    }
  };
  
  // Fonction pour trier les entretiens
  const sortInterviews = (interviews, sortOption) => {
    const sorted = [...interviews];
    
    switch (sortOption) {
      case 'date-desc':
        return sorted.sort((a, b) => new Date(b.interviewDate) - new Date(a.interviewDate));
      case 'date-asc':
        return sorted.sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));
      case 'company-asc':
        return sorted.sort((a, b) => a.company.localeCompare(b.company));
      case 'status':
        return sorted.sort((a, b) => {
          const statusOrder = { scheduled: 1, completed: 2, cancelled: 3 };
          return statusOrder[a.status] - statusOrder[b.status];
        });
      default:
        return sorted;
    }
  };

  // Fonction pour gérer le changement de terme de recherche
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Fonction pour gérer le changement de filtre de statut
  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
  };
  
  // Fonction pour gérer le changement de filtre de statut d'entretien
  const handleInterviewStatusChange = (value) => {
    setInterviewStatusFilter(value);
  };

  // Fonction pour gérer le changement de tri
  const handleSortChange = (value) => {
    setSortBy(value);
  };

  // Fonction pour réinitialiser les filtres
  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setInterviewStatusFilter('all');
    setSortBy('date-desc');
  };
  
  // Fonction pour gérer le changement d'onglet
  const handleTabChange = (value) => {
    setActiveTab(value);
  };

  // Séparer les entretiens passés et à venir
  const now = new Date();
  const upcomingInterviews = filteredInterviews.filter(interview => 
    new Date(interview.interviewDate) > now
  );
  const pastInterviews = filteredInterviews.filter(interview => 
    new Date(interview.interviewDate) <= now
  );

  return (
    <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Ahmed Benali"}>
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête avec navigation */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Mes candidatures et entretiens</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Suivez l'état de vos candidatures et préparez vos entretiens
                </p>
              </div>
              <div className="mt-4 md:mt-0">
                <Link 
                  href="/candidat/offres"
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Voir les offres
                </Link>
              </div>
            </div>
          </div>
          
          {/* Onglets pour basculer entre candidatures et entretiens */}
          <Tabs value={activeTab} onValueChange={handleTabChange} className="mb-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="applications">Candidatures</TabsTrigger>
              <TabsTrigger value="interviews">Entretiens</TabsTrigger>
            </TabsList>
            
            <TabsContent value="applications">
              {/* Filtres pour les candidatures */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Filtres</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                        Recherche
                      </label>
                      <Input
                        id="search"
                        placeholder="Rechercher par poste ou entreprise"
                        value={searchTerm}
                        onChange={handleSearchChange}
                      />
                    </div>
                    <div>
                      <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                        Statut
                      </label>
                      <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Tous les statuts" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous les statuts</SelectItem>
                          <SelectItem value="pending">En attente</SelectItem>
                          <SelectItem value="interviewed">Entretien effectué</SelectItem>
                          <SelectItem value="accepted">Accepté</SelectItem>
                          <SelectItem value="rejected">Refusé</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-1">
                        Trier par
                      </label>
                      <Select value={sortBy} onValueChange={handleSortChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Trier par" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="date-desc">Date (récent → ancien)</SelectItem>
                          <SelectItem value="date-asc">Date (ancien → récent)</SelectItem>
                          <SelectItem value="match-desc">Correspondance (élevée → faible)</SelectItem>
                          <SelectItem value="company-asc">Entreprise (A → Z)</SelectItem>
                          <SelectItem value="status">Statut</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button variant="outline" onClick={resetFilters} className="w-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Réinitialiser
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Liste des candidatures */}
              <Card>
                <CardHeader>
                  <CardTitle>Mes candidatures</CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Contenu des candidatures */}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="interviews">
              {/* Filtres pour les entretiens */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Filtres des entretiens</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label htmlFor="interview-search" className="block text-sm font-medium text-gray-700 mb-1">
                        Recherche
                      </label>
                      <Input
                        id="interview-search"
                        placeholder="Rechercher par poste ou entreprise"
                        value={searchTerm}
                        onChange={handleSearchChange}
                      />
                    </div>
                    <div>
                      <label htmlFor="interview-status" className="block text-sm font-medium text-gray-700 mb-1">
                        Statut
                      </label>
                      <Select value={interviewStatusFilter} onValueChange={handleInterviewStatusChange}>
                        <SelectTrigger id="interview-status">
                          <SelectValue placeholder="Tous les statuts" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous les statuts</SelectItem>
                          <SelectItem value="scheduled">Planifié</SelectItem>
                          <SelectItem value="completed">Terminé</SelectItem>
                          <SelectItem value="cancelled">Annulé</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label htmlFor="interview-sort" className="block text-sm font-medium text-gray-700 mb-1">
                        Trier par
                      </label>
                      <Select value={sortBy} onValueChange={handleSortChange}>
                        <SelectTrigger id="interview-sort">
                          <SelectValue placeholder="Trier par" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="date-desc">Date (récent → ancien)</SelectItem>
                          <SelectItem value="date-asc">Date (ancien → récent)</SelectItem>
                          <SelectItem value="company-asc">Entreprise (A → Z)</SelectItem>
                          <SelectItem value="status">Statut</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button variant="outline" onClick={resetFilters} className="w-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Réinitialiser
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {loading ? (
            <div className="space-y-6">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="bg-white shadow-sm rounded-lg p-6 animate-pulse">
                  <div className="h-5 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredApplications.length === 0 ? (
            <Card>
              <CardContent className="py-10">
                <div className="text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="mt-2 text-lg font-medium text-gray-900">Aucune candidature trouvée</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Aucune candidature ne correspond à vos critères de recherche.
                  </p>
                  <div className="mt-6">
                    <Button onClick={resetFilters}>
                      Réinitialiser les filtres
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {filteredApplications.map((application) => (
                <Card key={application.id}>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row">
                      <div className="md:w-2/3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-medium text-gray-900">{application.jobTitle}</h3>
                            <p className="text-gray-700">{application.company} - {application.location}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <Badge variant={getStatusBadgeVariant(application.status)}>
                                {getStatusText(application.status)}
                              </Badge>
                              <Badge variant={getMatchBadgeVariant(application.matchPercentage)}>
                                {application.matchPercentage}% de correspondance
                              </Badge>
                              <Badge variant="default">
                                {application.contractType}
                              </Badge>
                              <Badge variant="default">
                                {application.salary}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-4">
                          <p className="text-sm text-gray-500">
                            <span className="font-medium">Date de candidature:</span> {formatDate(application.applicationDate)}
                          </p>
                          {application.interviewDate && (
                            <p className="text-sm text-gray-500 mt-1">
                              <span className="font-medium">Date d'entretien:</span> {formatDate(application.interviewDate)}
                            </p>
                          )}
                          {application.interviewScore && (
                            <p className="text-sm text-gray-500 mt-1">
                              <span className="font-medium">Score d'entretien:</span> {application.interviewScore}/10
                            </p>
                          )}
                        </div>
                        
                        {application.feedback && (
                          <div className="mt-4 p-3 bg-gray-50 rounded-md">
                            <h4 className="text-sm font-medium text-gray-700">Feedback:</h4>
                            <p className="text-sm text-gray-600 mt-1">{application.feedback}</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="md:w-1/3 mt-6 md:mt-0 md:pl-6 md:border-l md:border-gray-200 flex flex-col justify-between">
                        <div className="space-y-3">
                          <Link 
                            href={`/candidat/candidatures/${application.id}`}
                            className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            Voir les détails
                          </Link>
                          
                          {application.status === 'interviewed' && (
                            <Link 
                              href={`/candidat/rapports/${application.id}`}
                              className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              Voir le rapport d'entretien
                            </Link>
                          )}
                          
                          {application.status === 'pending' && (
                            <Button variant="outline" className="w-full">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              Retirer ma candidature
                            </Button>
                          )}
                        </div>
                        
                        <div className="mt-6 text-right">
                          <Link
                            href={`/candidat/offres/${application.id}/postuler`}
                            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                          >
                            Voir l'offre d'emploi
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          </TabsContent>
          </Tabs>
        </div>
      </div>
    </MainLayout>
  );
}