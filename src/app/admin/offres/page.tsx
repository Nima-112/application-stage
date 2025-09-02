'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { UserRole } from '@/types';

export default function AdminJobOffersPage() {
  // Type pour les offres d'emploi
  type JobOffer = {
    id: string;
    title: string;
    company: string;
    recruiter: {
      id: string;
      name: string;
    };
    location: string;
    type: string;
    salary: string;
    description: string;
    requirements: string[];
    postedDate: string;
    expiryDate: string;
    applications: number;
    views: number;
    status: string;
  };

  // États pour les offres d'emploi et les filtres
  const [jobOffers, setJobOffers] = useState<JobOffer[]>([]);
  const [filteredJobOffers, setFilteredJobOffers] = useState<JobOffer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [sortBy, setSortBy] = useState('postedDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  
  // État pour la confirmation de suppression
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    jobOfferId: string | null;
  }>({
    isOpen: false,
    jobOfferId: null,
  });

  // Simuler le chargement des données depuis une API
  useEffect(() => {
    // Dans une application réelle, cela serait un appel API
    setTimeout(() => {
      // Données simulées pour les offres d'emploi
      const jobOffersData = [
        { 
          id: '101', 
          title: 'Développeur Full Stack', 
          company: 'TechRecruit',
          recruiter: {
            id: '1',
            name: 'Karim Benzema',
          },
          location: 'Casablanca',
          type: 'CDI',
          salary: '15 000 - 20 000 MAD',
          description: 'Nous recherchons un développeur Full Stack expérimenté pour rejoindre notre équipe...',
          requirements: ['JavaScript', 'React', 'Node.js', 'MongoDB', '3+ ans d\'expérience'],
          postedDate: '2023-06-18T08:30:00',
          expiryDate: '2023-07-18T08:30:00',
          applications: 24,
          views: 156,
          status: 'active',
        },
        { 
          id: '102', 
          title: 'UX Designer', 
          company: 'DataSoft',
          recruiter: {
            id: '2',
            name: 'Fatima Zahra',
          },
          location: 'Rabat',
          type: 'CDI',
          salary: '12 000 - 18 000 MAD',
          description: 'DataSoft recherche un UX Designer talentueux pour concevoir des expériences utilisateur exceptionnelles...',
          requirements: ['Figma', 'Adobe XD', 'UI/UX', 'Prototypage', '2+ ans d\'expérience'],
          postedDate: '2023-06-17T14:45:00',
          expiryDate: '2023-07-17T14:45:00',
          applications: 18,
          views: 132,
          status: 'active',
        },
        { 
          id: '103', 
          title: 'Data Scientist', 
          company: 'WebSolutions',
          recruiter: {
            id: '3',
            name: 'Mohammed Alami',
          },
          location: 'Casablanca',
          type: 'CDI',
          salary: '20 000 - 25 000 MAD',
          description: 'Rejoignez notre équipe de data science pour analyser des données complexes et développer des modèles prédictifs...',
          requirements: ['Python', 'Machine Learning', 'SQL', 'Statistiques', '4+ ans d\'expérience'],
          postedDate: '2023-06-16T11:20:00',
          expiryDate: '2023-07-16T11:20:00',
          applications: 32,
          views: 210,
          status: 'active',
        },
        { 
          id: '104', 
          title: 'DevOps Engineer', 
          company: 'InnovTech',
          recruiter: {
            id: '4',
            name: 'Leila Kadiri',
          },
          location: 'Tanger',
          type: 'CDI',
          salary: '18 000 - 22 000 MAD',
          description: 'Nous cherchons un ingénieur DevOps pour optimiser notre infrastructure cloud et nos pipelines CI/CD...',
          requirements: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Linux', '3+ ans d\'expérience'],
          postedDate: '2023-06-15T09:10:00',
          expiryDate: '2023-07-15T09:10:00',
          applications: 15,
          views: 98,
          status: 'active',
        },
        { 
          id: '105', 
          title: 'Chef de Projet Digital', 
          company: 'DigiCorp',
          recruiter: {
            id: '5',
            name: 'Youssef Bennani',
          },
          location: 'Casablanca',
          type: 'CDI',
          salary: '22 000 - 28 000 MAD',
          description: 'DigiCorp recherche un chef de projet digital expérimenté pour gérer des projets web et mobiles...',
          requirements: ['Gestion de projet', 'Méthodologies Agile', 'Budgétisation', '5+ ans d\'expérience'],
          postedDate: '2023-06-14T13:25:00',
          expiryDate: '2023-07-14T13:25:00',
          applications: 20,
          views: 145,
          status: 'inactive',
        },
        { 
          id: '106', 
          title: 'Développeur Mobile React Native', 
          company: 'SmartDev',
          recruiter: {
            id: '6',
            name: 'Amina Tazi',
          },
          location: 'Marrakech',
          type: 'CDI',
          salary: '14 000 - 18 000 MAD',
          description: 'Rejoignez notre équipe de développement mobile pour créer des applications innovantes avec React Native...',
          requirements: ['React Native', 'JavaScript', 'Redux', 'API REST', '2+ ans d\'expérience'],
          postedDate: '2023-06-13T10:40:00',
          expiryDate: '2023-07-13T10:40:00',
          applications: 22,
          views: 167,
          status: 'active',
        },
        { 
          id: '107', 
          title: 'Ingénieur Cybersécurité', 
          company: 'TechInnovate',
          recruiter: {
            id: '7',
            name: 'Hassan Ouazzani',
          },
          location: 'Rabat',
          type: 'CDI',
          salary: '25 000 - 30 000 MAD',
          description: 'Nous recherchons un ingénieur en cybersécurité pour protéger nos systèmes et données contre les menaces...',
          requirements: ['Sécurité des réseaux', 'Pentesting', 'SIEM', 'ISO 27001', '4+ ans d\'expérience'],
          postedDate: '2023-06-12T15:15:00',
          expiryDate: '2023-07-12T15:15:00',
          applications: 12,
          views: 89,
          status: 'inactive',
        },
        { 
          id: '108', 
          title: 'Directeur Marketing Digital', 
          company: 'Digital Agency',
          recruiter: {
            id: '8',
            name: 'Nadia Mansouri',
          },
          location: 'Casablanca',
          type: 'CDI',
          salary: '30 000 - 40 000 MAD',
          description: 'Digital Agency recherche un directeur marketing digital pour définir et mettre en œuvre la stratégie marketing...',
          requirements: ['SEO/SEA', 'Social Media', 'Analytics', 'Gestion d\'équipe', '7+ ans d\'expérience'],
          postedDate: '2023-06-11T09:30:00',
          expiryDate: '2023-07-11T09:30:00',
          applications: 8,
          views: 76,
          status: 'active',
        },
      ];
      
      setJobOffers(jobOffersData);
      setFilteredJobOffers(jobOffersData);
      setLoading(false);
    }, 1000); // Simuler un délai de chargement
  }, []);

  // Obtenir la liste des entreprises pour le filtre
  const companies = [...new Set(jobOffers.map(job => job.company))];

  // Effet pour filtrer les offres d'emploi lorsque les filtres changent
  useEffect(() => {
    let result = [...jobOffers];
    
    // Appliquer le filtre de recherche
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (job) =>
          job.title.toLowerCase().includes(lowerCaseSearchTerm) ||
          job.company.toLowerCase().includes(lowerCaseSearchTerm) ||
          job.location.toLowerCase().includes(lowerCaseSearchTerm) ||
          job.type.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }
    
    // Appliquer le filtre de statut
    if (statusFilter !== 'all') {
      result = result.filter((job) => job.status === statusFilter);
    }
    
    // Appliquer le filtre d'entreprise
    if (companyFilter !== 'all') {
      result = result.filter((job) => job.company === companyFilter);
    }
    
    // Appliquer le tri
    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'company':
          comparison = a.company.localeCompare(b.company);
          break;
        case 'applications':
          comparison = a.applications - b.applications;
          break;
        case 'views':
          comparison = a.views - b.views;
          break;
        case 'postedDate':
          comparison = Number(new Date(a.postedDate)) - Number(new Date(b.postedDate));
          break;
        case 'expiryDate':
          comparison = Number(new Date(a.expiryDate)) - Number(new Date(b.expiryDate));
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    setFilteredJobOffers(result);
  }, [jobOffers, searchTerm, statusFilter, companyFilter, sortBy, sortOrder]);

  // Fonction pour formater les dates
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour calculer les jours restants avant expiration
  const getDaysRemaining = (expiryDateString: string) => {
    const expiryDate = new Date(expiryDateString);
    const today = new Date();
    const diffTime = Number(expiryDate) - Number(today);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Fonction pour obtenir la classe de badge en fonction du statut
  const getStatusBadgeVariant = (status: string): string => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Fonction pour obtenir la classe de badge en fonction des jours restants
  const getExpiryBadgeVariant = (daysRemaining: number): string => {
    if (daysRemaining <= 0) return 'destructive';
    if (daysRemaining <= 7) return 'warning';
    return 'info';
  };

  // Fonction pour gérer le changement de filtre de recherche
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Fonction pour gérer le changement de filtre de statut
  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  };

  // Fonction pour gérer le changement de filtre d'entreprise
  const handleCompanyFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCompanyFilter(e.target.value);
  };

  // Fonction pour gérer le changement de tri
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value);
  };

  // Fonction pour inverser l'ordre de tri
  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  // Fonction pour réinitialiser les filtres
  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setCompanyFilter('all');
    setSortBy('postedDate');
    setSortOrder('desc');
  };

  // Fonction pour ouvrir la confirmation de suppression
  const openDeleteConfirmation = (jobOfferId: string) => {
    setDeleteConfirmation({
      isOpen: true,
      jobOfferId,
    });
  };

  // Fonction pour fermer la confirmation de suppression
  const closeDeleteConfirmation = () => {
    setDeleteConfirmation({
      isOpen: false,
      jobOfferId: null,
    });
  };

  // Fonction pour supprimer une offre d'emploi
  const deleteJobOffer = () => {
    // Dans une application réelle, cela serait un appel API
    const updatedJobOffers = jobOffers.filter(
      (job) => job.id !== deleteConfirmation.jobOfferId
    );
    setJobOffers(updatedJobOffers);
    closeDeleteConfirmation();
  };



  return (
    <MainLayout userRole={UserRole.ADMIN} userName="Admin Système">
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête avec navigation */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Gestion des offres d'emploi</h1>
                <p className="mt-1 text-sm text-gray-500">
                  {filteredJobOffers.length} offres trouvées
                </p>
              </div>
              <div className="mt-4 md:mt-0">
                <Link 
                  href="/admin/dashboard"
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 mr-3"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Tableau de bord
                </Link>
              </div>
            </div>
          </div>

          {/* Filtres */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="col-span-1 md:col-span-2">
                  <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                    Rechercher
                  </label>
                  <Input
                    id="search"
                    type="text"
                    placeholder="Titre, entreprise ou lieu"
                    value={searchTerm}
                    onChange={handleSearchChange}
                  />
                </div>

                <div>
                  <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
                    Entreprise
                  </label>
                  <select
                    id="company"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                    value={companyFilter}
                    onChange={handleCompanyFilterChange}
                  >
                    <option value="all">Toutes les entreprises</option>
                    {companies.map((company) => (
                      <option key={company} value={company}>
                        {company}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <div>
                  <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-1">
                    Trier par
                  </label>
                  <div className="flex">
                    <select
                      id="sort"
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md rounded-r-none"
                      value={sortBy}
                      onChange={handleSortChange}
                    >
                      <option value="title">Titre</option>
                      <option value="company">Entreprise</option>
                      <option value="applications">Candidatures</option>
                      <option value="views">Vues</option>
                      <option value="postedDate">Date de publication</option>
                      <option value="expiryDate">Date d'expiration</option>
                    </select>
                    <button
                      type="button"
                      className="mt-1 inline-flex items-center px-3 py-2 border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm rounded-r-md hover:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      onClick={toggleSortOrder}
                    >
                      {sortOrder === 'asc' ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <div className="mt-6">
                  <Button variant="outline" onClick={resetFilters}>
                    Réinitialiser les filtres
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Liste des offres d'emploi */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : filteredJobOffers.length === 0 ? (
            <div className="bg-white shadow-sm rounded-lg p-8 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Aucune offre trouvée</h3>
              <p className="mt-1 text-gray-500">Essayez de modifier vos filtres ou d'ajouter de nouvelles offres.</p>
              <div className="mt-6">
                <Button onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {filteredJobOffers.map((job) => (
                <Card key={job.id} className="overflow-hidden">
                  <div className="flex flex-col md:flex-row">
                    <div className="flex-1 p-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div>
                          <h2 className="text-xl font-semibold text-gray-900">{job.title}</h2>
                          <div className="mt-1 flex items-center">
                            <span className="text-sm font-medium text-gray-700">{job.company}</span>
                            <span className="mx-2 text-gray-500">•</span>
                            <span className="text-sm text-gray-500">{job.location}</span>
                            <span className="mx-2 text-gray-500">•</span>
                            <span className="text-sm text-gray-500">{job.type}</span>
                          </div>
                        </div>
                        <div className="mt-4 md:mt-0 flex flex-wrap gap-2">
                          {job.status === 'active' && (
                            <Badge variant={getExpiryBadgeVariant(getDaysRemaining(job.expiryDate))}>
                              {getDaysRemaining(job.expiryDate) > 0
                                ? `Expire dans ${getDaysRemaining(job.expiryDate)} jours`
                                : 'Expirée'}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Recruteur</h3>
                          <p className="mt-1 text-sm text-gray-900">{job.recruiter.name}</p>
                        </div>
                        <div>
                          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Salaire</h3>
                          <p className="mt-1 text-sm text-gray-900">{job.salary}</p>
                        </div>
                        <div>
                          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Date de publication</h3>
                          <p className="mt-1 text-sm text-gray-900">{formatDate(job.postedDate)}</p>
                        </div>
                      </div>

                      <div className="mt-6">
                        <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Compétences requises</h3>
                        <div className="flex flex-wrap gap-2">
                          {job.requirements.map((req, index) => (
                            <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              {req}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-6 md:w-64 flex flex-col justify-between">
                      <div>
                        <div className="mb-4">
                          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Statistiques</h3>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-500">Candidatures</span>
                              <span className="text-sm font-medium text-gray-900">{job.applications}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-500">Vues</span>
                              <span className="text-sm font-medium text-gray-900">{job.views}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-500">Taux de conversion</span>
                              <span className="text-sm font-medium text-gray-900">
                                {job.views > 0 ? Math.round((job.applications / job.views) * 100) : 0}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 mt-4">
                        <Link 
                          href={`/admin/offres/${job.id}`}
                          className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Voir les détails
                        </Link>

                        <button 
                          onClick={() => openDeleteConfirmation(job.id)}
                          className="w-full inline-flex justify-center items-center px-4 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmation de suppression */}
      {deleteConfirmation.isOpen && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <svg className="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                      Supprimer l'offre d'emploi
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Êtes-vous sûr de vouloir supprimer cette offre d'emploi ? Cette action est irréversible et supprimera également toutes les candidatures associées à cette offre.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button 
                  type="button" 
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={deleteJobOffer}
                >
                  Supprimer
                </button>
                <button 
                  type="button" 
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={closeDeleteConfirmation}
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}