'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem, SelectSeparator } from '@/components/ui/select/index';
import { UserRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar, Clock, MapPin, Building, Search, Filter, ChevronDown, ArrowUpDown, CheckCircle, AlertCircle, Calendar as CalendarIcon, Clock as ClockIcon, Star, Briefcase, Award, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { interviewsAPI } from '@/services/api';

export default function CandidateInterviewsPage() {
  // Utiliser le contexte d'authentification mais ne pas bloquer l'accès
  const auth = useAuth();
  // États pour les entretiens et les filtres
  const [interviews, setInterviews] = useState([]);
  const [filteredInterviews, setFilteredInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  
  // Charger les données depuis l'API
  useEffect(() => {
    const fetchInterviews = async () => {
      setLoading(true);
      try {
        const response = await interviewsAPI.getInterviews();
        
        // Transformer les données pour correspondre à la structure attendue par le frontend
        const formattedInterviews = response.interview_sessions.map(session => ({
          id: session.id,
          applicationId: session.job_application_id,
          jobTitle: session.job_offer?.title || 'Titre non disponible',
          company: session.job_offer?.company || 'Entreprise non disponible',
          location: session.job_offer?.location || 'Lieu non disponible',
          interviewDate: new Date(session.start_time),
          interviewTime: new Date(session.start_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          duration: session.duration ? Math.floor(session.duration / 60) : 60, // Convertir secondes en minutes
          interviewType: 'Vidéoconférence', // Valeur par défaut
          interviewerName: 'À déterminer',
          interviewerRole: 'Recruteur',
          status: mapApiStatusToFrontend(session.status),
          notes: '',
          feedback: session.report || '',
          score: session.total_score || 0,
          recommendation: session.recommendation || ''
        }));
        
        setInterviews(formattedInterviews);
        setFilteredInterviews(formattedInterviews);
      } catch (error) {
        console.error('Erreur lors du chargement des entretiens:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchInterviews();
  }, []);
  
  // Filtrer et trier les entretiens lorsque les filtres changent
  useEffect(() => {
    let result = [...interviews];
    
    // Filtrer par terme de recherche
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(interview => 
        interview.jobTitle.toLowerCase().includes(term) ||
        interview.company.toLowerCase().includes(term) ||
        interview.location.toLowerCase().includes(term)
      );
    }
    
    // Filtrer par statut
    if (statusFilter !== 'all') {
      result = result.filter(interview => interview.status === statusFilter);
    }
    
    // Trier les résultats
    result.sort((a, b) => {
      const dateA = new Date(a.interviewDate);
      const dateB = new Date(b.interviewDate);
      
      switch (sortBy) {
        case 'date-asc':
          return dateA - dateB;
        case 'date-desc':
          return dateB - dateA;
        case 'company-asc':
          return a.company.localeCompare(b.company);
        case 'company-desc':
          return b.company.localeCompare(a.company);
        case 'title-asc':
          return a.jobTitle.localeCompare(b.jobTitle);
        case 'title-desc':
          return b.jobTitle.localeCompare(a.jobTitle);
        default:
          return dateB - dateA;
      }
    });
    
    setFilteredInterviews(result);
  }, [interviews, searchTerm, statusFilter, sortBy]);
  
  // Formater la date pour l'affichage
  const formatDate = (date) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('fr-FR', options);
  };
  
  // Fonction pour mapper les statuts de l'API vers les statuts du frontend
  const mapApiStatusToFrontend = (apiStatus) => {
    switch (apiStatus) {
      case 'SCHEDULED': return 'scheduled';
      case 'IN_PROGRESS': return 'scheduled';
      case 'COMPLETED': return 'completed';
      case 'CANCELLED': return 'cancelled';
      default: return 'scheduled';
    }
  };

  // Obtenir le texte du statut
  const getStatusText = (status) => {
    switch (status) {
      case 'scheduled':
        return 'Planifié';
      case 'completed':
        return 'Terminé';
      case 'cancelled':
        return 'Annulé';
      case 'rejected':
        return 'Refusé';
      case 'accepted':
        return 'Accepté';
      default:
        return 'Inconnu';
    }
  };
  
  // Obtenir la variante du badge en fonction du statut
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'scheduled':
        return 'primary';
      case 'completed':
        return 'secondary';
      case 'cancelled':
        return 'destructive';
      case 'rejected':
        return 'destructive';
      case 'accepted':
        return 'success';
      default:
        return 'outline';
    }
  };

  // Gestionnaires d'événements pour les filtres
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
  };

  const handleSortChange = (value) => {
    setSortBy(value);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setSortBy('date-desc');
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
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <Briefcase className="h-6 w-6 text-primary-600" />
                  <span>Mes entretiens</span>
                </h1>
                <p className="mt-1 text-sm text-gray-500 pl-9">
                  Consultez vos entretiens passés et à venir
                </p>
              </div>
              <div className="mt-4 md:mt-0 flex space-x-3">
                <Link 
                  href="/candidat/dashboard"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Tableau de bord
                </Link>
                <Link 
                  href="/candidat/candidatures"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Mes candidatures
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Filtres */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white shadow-sm rounded-lg p-4 mb-6 border border-primary-100 hover:shadow-md transition-shadow duration-300"
          >
            <div className="flex flex-col md:flex-row md:items-end md:justify-between space-y-4 md:space-y-0 md:space-x-4">
              <div className="flex-1">
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Rechercher</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400 group-hover:text-primary-500 transition-colors duration-200" />
                  </div>
                  <Input
                    id="search"
                    type="text"
                    placeholder="Rechercher par poste ou entreprise"
                    className="pl-10 focus:ring-primary-500 focus:border-primary-500"
                    value={searchTerm}
                    onChange={handleSearchChange}
                  />
                </div>
              </div>
              
              <div className="w-full md:w-48">
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                <Select value={statusFilter} onValueChange={handleStatusChange}>
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue placeholder="Tous les statuts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="scheduled">Planifiés</SelectItem>
                    <SelectItem value="completed">Terminés</SelectItem>
                    <SelectItem value="cancelled">Annulés</SelectItem>
                    <SelectItem value="rejected">Refusés</SelectItem>
                    <SelectItem value="accepted">Acceptés</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="w-full md:w-48">
                <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-1">Trier par</label>
                <Select value={sortBy} onValueChange={handleSortChange}>
                  <SelectTrigger id="sort" className="w-full">
                    <SelectValue placeholder="Date (récent d'abord)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date-desc">Date (récent d'abord)</SelectItem>
                    <SelectItem value="date-asc">Date (ancien d'abord)</SelectItem>
                    <SelectItem value="company-asc">Entreprise (A-Z)</SelectItem>
                    <SelectItem value="company-desc">Entreprise (Z-A)</SelectItem>
                    <SelectItem value="title-asc">Poste (A-Z)</SelectItem>
                    <SelectItem value="title-desc">Poste (Z-A)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-shrink-0">
                <Button 
                  variant="outline" 
                  onClick={resetFilters}
                  className="w-full md:w-auto mt-6"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Réinitialiser
                </Button>
              </div>
            </div>
          </motion.div>
          
          {/* Entretiens à venir */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card className="overflow-hidden border-primary-200 shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-white to-primary-50/30">
              <CardHeader className="bg-gradient-to-r from-primary-100/50 to-white border-b border-primary-100 pb-4">
                <div className="flex items-center">
                  <div className="bg-primary-100 p-2 rounded-full mr-3">
                    <Calendar className="h-5 w-5 text-primary-600" />
                  </div>
                  <CardTitle className="text-primary-800 font-bold">Entretiens à venir</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0">
              {loading ? (
                <div className="p-6 space-y-4">
                  {[...Array(2)].map((_, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                      <div className="animate-pulse flex flex-col md:flex-row">
                        <div className="md:w-2/3">
                          <div className="h-5 bg-gray-200 rounded-full w-3/4 mb-4"></div>
                          <div className="h-4 bg-gray-200 rounded-full w-1/2 mb-2"></div>
                          <div className="h-4 bg-gray-200 rounded-full w-1/4 mb-4"></div>
                          <div className="h-4 bg-gray-200 rounded-full w-1/3"></div>
                        </div>
                        <div className="md:w-1/3 mt-4 md:mt-0 md:border-l md:border-gray-200 md:pl-4">
                          <div className="h-9 bg-gray-200 rounded-md w-full mb-2"></div>
                          <div className="h-9 bg-gray-200 rounded-md w-full"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : upcomingInterviews.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="text-center py-12 px-4 bg-white/80 backdrop-blur-sm"
                >
                  <div className="bg-primary-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center shadow-inner">
                    <Calendar className="h-10 w-10 text-primary-600" />
                  </div>
                  <h3 className="mt-3 text-xl font-medium text-gray-900">Aucun entretien à venir</h3>
                  <p className="mt-3 text-sm text-gray-600 max-w-md mx-auto leading-relaxed">Vous n'avez pas d'entretiens planifiés pour le moment. Consultez vos candidatures pour voir les opportunités disponibles.</p>
                  <div className="mt-6">
                    <Link 
                      href="/offres"
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Voir les offres d'emploi
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {upcomingInterviews.map((interview, index) => (
                    <div 
                      key={interview.id} 
                      className="p-5 hover:bg-gray-50/70 transition-all duration-300 group rounded-md m-2 border border-transparent hover:border-gray-100 hover:shadow-sm"
                    >
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                        <div className="md:w-2/3">
                          <div className="flex items-center justify-between md:justify-start">
                            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-700 transition-colors duration-200">{interview.jobTitle}</h3>
                            <Badge variant={getStatusBadgeVariant(interview.status)} className="ml-2 md:ml-3 shadow-sm">
                              {getStatusText(interview.status)}
                            </Badge>
                          </div>
                          
                          <div className="mt-2 flex flex-wrap items-center text-sm text-gray-600">
                            <div className="flex items-center mr-4 group-hover:text-primary-600 transition-colors duration-200">
                              <Building className="h-4 w-4 mr-1 text-gray-400 group-hover:text-primary-500 transition-colors duration-200" />
                              <span>{interview.company}</span>
                            </div>
                            <div className="flex items-center group-hover:text-primary-600 transition-colors duration-200">
                              <MapPin className="h-4 w-4 mr-1 text-gray-400 group-hover:text-primary-500 transition-colors duration-200" />
                              <span>{interview.location}</span>
                            </div>
                          </div>
                          
                          <div className="mt-3 flex flex-wrap gap-3">
                            <div className="flex items-center text-sm text-gray-600 bg-gray-50/80 backdrop-blur-sm px-3 py-1.5 rounded-md border border-gray-100 group-hover:border-gray-200 transition-all duration-200 shadow-sm">
                              <Calendar className="h-4 w-4 mr-1.5 text-primary-500" />
                              <span>{formatDate(interview.interviewDate)}</span>
                            </div>
                            
                            <div className="flex items-center text-sm text-gray-600 bg-gray-50/80 backdrop-blur-sm px-3 py-1.5 rounded-md border border-gray-100 group-hover:border-gray-200 transition-all duration-200 shadow-sm">
                              <Clock className="h-4 w-4 mr-1.5 text-primary-500" />
                              <span>{interview.interviewTime} ({interview.duration} min)</span>
                            </div>
                            
                            <div className="flex items-center text-sm text-gray-600 bg-gray-50/80 backdrop-blur-sm px-3 py-1.5 rounded-md border border-gray-100 group-hover:border-gray-200 transition-all duration-200 shadow-sm">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                              </svg>
                              <span>{interview.interviewType}</span>
                            </div>
                          </div>
                          
                          {interview.notes && (
                            <div className="mt-4 text-sm text-gray-600 bg-gray-50/80 backdrop-blur-sm p-3 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 hover:border-gray-200">
                              <h4 className="font-medium text-gray-700 mb-1 flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Notes de préparation :
                              </h4>
                              <p>{interview.notes}</p>
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-5 md:mt-0 md:ml-6 md:w-1/3 flex flex-col space-y-3">
                          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 hover:border-primary-100">
                            <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              Interlocuteur :
                            </h4>
                            <div className="text-sm text-gray-600">
                              <p className="font-medium">{interview.interviewerName}</p>
                              <p>{interview.interviewerRole}</p>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            <Link 
                              href={`/candidat/candidatures/${interview.applicationId}`}
                              className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-primary-300 hover:text-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-200 shadow-sm"
                            >
                              <Eye className="h-4 w-4 mr-1.5" />
                              Voir la candidature
                            </Link>
                            
                            <Link 
                              href={`/candidat/entretien/${interview.id}`}
                              className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-200 shadow-sm transform hover:scale-105"
                            >
                              <Calendar className="h-4 w-4 mr-1.5" />
                              Détails
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Entretiens passés */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-8"
          >
            <Card className="overflow-hidden border-primary-200 shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-white to-gray-50/30">
              <CardHeader className="bg-gradient-to-r from-gray-100/50 to-white border-b border-primary-100 pb-4">
                <div className="flex items-center">
                  <div className="bg-gray-100 p-2 rounded-full mr-3">
                    <CheckCircle className="h-5 w-5 text-primary-600" />
                  </div>
                  <CardTitle className="text-gray-800 font-bold">Entretiens passés</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0">
              {loading ? (
                <div className="p-6 space-y-4">
                  {[...Array(3)].map((_, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300">
                      <div className="animate-pulse flex flex-col">
                        <div className="flex justify-between">
                          <div className="h-5 bg-primary-200/70 rounded-full w-2/5 mb-4"></div>
                          <div className="h-5 bg-primary-100/70 rounded-full w-1/6"></div>
                        </div>
                        <div className="h-4 bg-gray-200/70 rounded-full w-1/2 mb-2"></div>
                        <div className="h-4 bg-gray-200/70 rounded-full w-1/4 mb-4"></div>
                        <div className="h-4 bg-gray-200/70 rounded-full w-1/3 mb-4"></div>
                        <div className="flex justify-between mt-2">
                          <div className="h-10 bg-gray-200/70 rounded-md w-1/3"></div>
                          <div className="h-10 bg-primary-200/70 rounded-md w-1/4"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : pastInterviews.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="text-center py-12 px-4 bg-white/80 backdrop-blur-sm"
                >
                  <div className="bg-gray-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center shadow-inner">
                    <AlertCircle className="h-10 w-10 text-gray-500" />
                  </div>
                  <h3 className="mt-3 text-xl font-medium text-gray-900">Aucun entretien passé</h3>
                  <p className="mt-3 text-sm text-gray-600 max-w-md mx-auto leading-relaxed">Vous n'avez pas encore participé à des entretiens. Vos entretiens terminés apparaîtront ici.</p>
                </motion.div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {pastInterviews.map((interview, index) => (
                    <div 
                      key={interview.id} 
                      className="p-5 hover:bg-gray-50/70 transition-all duration-300 group rounded-md m-2 border border-transparent hover:border-gray-100 hover:shadow-sm"
                    >
                      <div className="flex flex-col">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-700 transition-colors duration-200">
                            <Link href={`/candidat/candidatures/${interview.applicationId}`} className="hover:text-primary-600 transition-colors duration-200 flex items-center">
                              {interview.jobTitle}
                              <span className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-primary-500">→</span>
                            </Link>
                          </h3>
                          <Badge variant={getStatusBadgeVariant(interview.status)} className="ml-2 shadow-sm">
                            {getStatusText(interview.status)}
                          </Badge>
                        </div>
                        
                        <div className="mt-2 flex flex-wrap items-center text-sm text-gray-600">
                          <div className="flex items-center mr-4 group-hover:text-primary-600 transition-colors duration-200">
                            <Building className="h-4 w-4 mr-1 text-gray-400 group-hover:text-primary-500 transition-colors duration-200" />
                            <span>{interview.company}</span>
                          </div>
                          <div className="flex items-center group-hover:text-primary-600 transition-colors duration-200">
                            <MapPin className="h-4 w-4 mr-1 text-gray-400 group-hover:text-primary-500 transition-colors duration-200" />
                            <span>{interview.location}</span>
                          </div>
                        </div>
                        
                        <div className="mt-2 flex items-center text-sm text-gray-600 bg-gray-50/80 backdrop-blur-sm px-3 py-1.5 rounded-md w-fit border border-gray-100 group-hover:border-gray-200 transition-all duration-200 shadow-sm">
                          <Calendar className="h-4 w-4 mr-1.5 text-primary-500" />
                          <span>{formatDate(interview.interviewDate)}</span>
                        </div>
                        
                        {interview.score && (
                          <div className="mt-4 flex items-center">
                            <div className="bg-primary-50 px-3 py-2 rounded-md border border-primary-100 shadow-sm">
                              <div className="flex items-center">
                                <Star className="h-5 w-5 text-yellow-500 mr-1" />
                                <span className="text-lg font-bold text-primary-700">{interview.score.toFixed(1)}</span>
                                <span className="text-xs text-gray-500 ml-1">/5</span>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {interview.feedback && (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            className="mt-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 hover:border-primary-100"
                          >
                            <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                              <Award className="h-4 w-4 mr-1.5 text-primary-500" />
                              Feedback :
                            </h4>
                            <p className="text-sm text-gray-600 bg-gray-50/80 backdrop-blur-sm p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 hover:border-gray-200">{interview.feedback}</p>
                          </motion.div>
                        )}
                        
                        <div className="mt-5 flex flex-wrap gap-3">
                          <Link 
                            href={`/candidat/candidatures/${interview.applicationId}`}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-primary-300 hover:text-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-200 shadow-sm"
                          >
                            <Eye className="h-4 w-4 mr-1.5" />
                            Voir la candidature
                          </Link>
                          
                          <Link 
                            href={`/candidat/entretien/${interview.id}/rapport`}
                            className="inline-flex items-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-200 shadow-sm transform hover:scale-105"
                          >
                            <Award className="h-4 w-4 mr-1.5" />
                            Voir le rapport
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
}