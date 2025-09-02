'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { UserRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { jobOffersAPI } from '@/services/api';

export default function CandidateJobOffersPage() {
  const auth = useAuth();
  // États pour les offres d'emploi et les filtres
  const [jobOffers, setJobOffers] = useState([]);
  const [filteredJobOffers, setFilteredJobOffers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [salaryFilter, setSalaryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  
  // État pour les offres sauvegardées
  const [savedJobs, setSavedJobs] = useState([]);

  // Charger les données depuis l'API
  useEffect(() => {
    const fetchJobOffers = async () => {
      try {
        const response = await jobOffersAPI.getJobOffers(0, 100, 'OPEN');
        
        // Transformer les données pour correspondre à la structure attendue par le frontend
        // La réponse est maintenant directement un tableau d'offres d'emploi
        const jobOffersData = Array.isArray(response) ? response.map(offer => ({
          id: offer.id,
          title: offer.title,
          company: offer.company,
          location: offer.location,
          type: offer.job_type || 'CDI', // Utiliser le type de contrat de la base de données
          salary: offer.salary || 'Non spécifié',
          description: offer.description,
          requirements: offer.requirements.split(',').map(req => req.trim()),
          postedDate: offer.created_at,
          // Nous avons supprimé expiry_date du modèle, donc nous calculons toujours une date d'expiration
          expiryDate: new Date(new Date(offer.created_at).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          matchPercentage: Math.floor(Math.random() * 40) + 60, // Simuler un pourcentage de correspondance entre 60 et 100
        })) : [];
        
        setJobOffers(jobOffersData);
        setFilteredJobOffers(jobOffersData);
        setSavedJobs([]); // À remplacer par un appel API pour les offres sauvegardées
        setLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des offres d\'emploi:', error);
        setLoading(false);
      }
    };
    
    fetchJobOffers();
  }, []);

  // Obtenir la liste des lieux pour le filtre
  const locations = [...new Set(jobOffers.map(job => job.location))];

  // Obtenir la liste des types de contrat pour le filtre
  const jobTypes = [...new Set(jobOffers.map(job => job.type))];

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
          job.description.toLowerCase().includes(lowerCaseSearchTerm) ||
          job.requirements.some(req => req.toLowerCase().includes(lowerCaseSearchTerm))
      );
    }
    
    // Appliquer le filtre de lieu
    if (locationFilter !== 'all') {
      result = result.filter((job) => job.location === locationFilter);
    }
    
    // Appliquer le filtre de type de contrat
    if (typeFilter !== 'all') {
      result = result.filter((job) => job.type === typeFilter);
    }
    
    // Appliquer le filtre de salaire
    if (salaryFilter !== 'all') {
      result = result.filter((job) => {
        const salaryMin = parseInt(job.salary.split(' - ')[0].replace(/\D/g, ''));
        
        switch (salaryFilter) {
          case 'less10k':
            return salaryMin < 10000;
          case '10k-15k':
            return salaryMin >= 10000 && salaryMin < 15000;
          case '15k-20k':
            return salaryMin >= 15000 && salaryMin < 20000;
          case '20k-25k':
            return salaryMin >= 20000 && salaryMin < 25000;
          case 'more25k':
            return salaryMin >= 25000;
          default:
            return true;
        }
      });
    }
    
    // Appliquer le tri
    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'relevance':
          comparison = b.matchPercentage - a.matchPercentage;
          break;
        case 'date':
          comparison = new Date(b.postedDate) - new Date(a.postedDate);
          break;
        case 'salary':
          const salaryMinA = parseInt(a.salary.split(' - ')[0].replace(/\D/g, ''));
          const salaryMinB = parseInt(b.salary.split(' - ')[0].replace(/\D/g, ''));
          comparison = salaryMinB - salaryMinA;
          break;
        case 'company':
          comparison = a.company.localeCompare(b.company);
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === 'asc' ? -comparison : comparison;
    });
    
    setFilteredJobOffers(result);
  }, [jobOffers, searchTerm, locationFilter, typeFilter, salaryFilter, sortBy, sortOrder]);

  // Fonction pour formater les dates
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour calculer les jours restants avant expiration
  const getDaysRemaining = (expiryDateString) => {
    const expiryDate = new Date(expiryDateString);
    const today = new Date();
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Fonction pour obtenir la classe de badge en fonction du pourcentage de correspondance
  const getMatchBadgeVariant = (percentage) => {
    if (percentage >= 90) return 'success';
    if (percentage >= 80) return 'info';
    if (percentage >= 70) return 'warning';
    return 'default';
  };

  // Fonction pour gérer le changement de filtre de recherche
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Fonction pour gérer le changement de filtre de lieu
  const handleLocationFilterChange = (e) => {
    setLocationFilter(e.target.value);
  };

  // Fonction pour gérer le changement de filtre de type de contrat
  const handleTypeFilterChange = (e) => {
    setTypeFilter(e.target.value);
  };

  // Fonction pour gérer le changement de filtre de salaire
  const handleSalaryFilterChange = (e) => {
    setSalaryFilter(e.target.value);
  };

  // Fonction pour gérer le changement de tri
  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  // Fonction pour inverser l'ordre de tri
  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  // Fonction pour réinitialiser les filtres
  const resetFilters = () => {
    setSearchTerm('');
    setLocationFilter('all');
    setTypeFilter('all');
    setSalaryFilter('all');
    setSortBy('relevance');
    setSortOrder('desc');
  };

  // Fonction pour sauvegarder/désauvegarder une offre
  const toggleSaveJob = (jobId) => {
    // Dans une application réelle, cela serait un appel API
    if (savedJobs.includes(jobId)) {
      setSavedJobs(savedJobs.filter(id => id !== jobId));
    } else {
      setSavedJobs([...savedJobs, jobId]);
    }
  };

  return (
    <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Ahmed Benali"}>
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête avec navigation */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Offres d'emploi</h1>
                <p className="mt-1 text-sm text-gray-500">
                  {filteredJobOffers.length} offres trouvées
                </p>
              </div>
              <div className="mt-4 md:mt-0">
                <Link 
                  href="/candidat/dashboard"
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
                    placeholder="Titre, entreprise ou compétences"
                    value={searchTerm}
                    onChange={handleSearchChange}
                  />
                </div>
                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                    Lieu
                  </label>
                  <select
                    id="location"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                    value={locationFilter}
                    onChange={handleLocationFilterChange}
                  >
                    <option value="all">Tous les lieux</option>
                    {locations.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                    Type de contrat
                  </label>
                  <select
                    id="type"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                    value={typeFilter}
                    onChange={handleTypeFilterChange}
                  >
                    <option value="all">Tous les types</option>
                    {jobTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="salary" className="block text-sm font-medium text-gray-700 mb-1">
                    Salaire
                  </label>
                  <select
                    id="salary"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                    value={salaryFilter}
                    onChange={handleSalaryFilterChange}
                  >
                    <option value="all">Tous les salaires</option>
                    <option value="less10k">Moins de 10 000 MAD</option>
                    <option value="10k-15k">10 000 - 15 000 MAD</option>
                    <option value="15k-20k">15 000 - 20 000 MAD</option>
                    <option value="20k-25k">20 000 - 25 000 MAD</option>
                    <option value="more25k">Plus de 25 000 MAD</option>
                  </select>
                </div>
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
                      <option value="relevance">Pertinence</option>
                      <option value="date">Date de publication</option>
                      <option value="salary">Salaire</option>
                      <option value="company">Entreprise</option>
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
                <div className="flex items-end">
                  <Button variant="outline" onClick={resetFilters} className="mt-1">
                    Réinitialiser les filtres
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Liste des offres d'emploi */}
          {loading ? (
            <div className="space-y-6">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="bg-white shadow-sm rounded-lg p-6 animate-pulse">
                  <div className="flex justify-between">
                    <div className="w-3/4">
                      <div className="h-5 bg-gray-200 rounded w-1/2 mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                    <div className="w-1/4 flex justify-end">
                      <div className="h-8 bg-gray-200 rounded w-16"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredJobOffers.length === 0 ? (
            <div className="bg-white shadow-sm rounded-lg p-8 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Aucune offre trouvée</h3>
              <p className="mt-1 text-gray-500">Essayez de modifier vos filtres pour trouver des offres qui correspondent à votre profil.</p>
              <div className="mt-6">
                <Button onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredJobOffers.map((job) => (
                <Card key={job.id} className="overflow-hidden">
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center">
                          <h2 className="text-xl font-semibold text-gray-900">
                            <Link href={`/candidat/offres/${job.id}`} className="hover:underline">
                              {job.title}
                            </Link>
                          </h2>
                          <Badge 
                            variant={getMatchBadgeVariant(job.matchPercentage)}
                            className="ml-3"
                          >
                            {job.matchPercentage}% match
                          </Badge>
                        </div>
                        <div className="mt-1 flex items-center">
                          <span className="text-sm font-medium text-gray-700">{job.company}</span>
                          <span className="mx-2 text-gray-500">•</span>
                          <span className="text-sm text-gray-500">{job.location}</span>
                          <span className="mx-2 text-gray-500">•</span>
                          <span className="text-sm text-gray-500">{job.type}</span>
                        </div>
                        <div className="mt-2">
                          <span className="text-sm font-medium text-gray-900">{job.salary}</span>
                        </div>
                        <p className="mt-3 text-sm text-gray-500 line-clamp-2">
                          {job.description}
                        </p>
                        <div className="mt-4">
                          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Compétences requises</h3>
                          <div className="flex flex-wrap gap-2">
                            {job.requirements.map((req, index) => (
                              <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                {req}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="mt-4 flex items-center text-sm text-gray-500">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>Publié le {formatDate(job.postedDate)}</span>
                          <span className="mx-2">•</span>
                          <span>
                            {getDaysRemaining(job.expiryDate) > 0
                              ? `Expire dans ${getDaysRemaining(job.expiryDate)} jours`
                              : 'Offre expirée'}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 md:mt-0 md:ml-6 flex flex-col space-y-3">
                        <Link 
                          href={`/candidat/offres/${job.id}`}
                          className="inline-flex justify-center items-center px-4 py-2 border border-primary-300 text-sm font-medium rounded-md text-primary-700 bg-primary-50 hover:bg-primary-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Voir l'offre
                        </Link>
                        <button 
                          onClick={() => toggleSaveJob(job.id)}
                          className={`inline-flex justify-center items-center px-4 py-2 border text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${savedJobs.includes(job.id) ? 'border-yellow-300 text-yellow-700 bg-yellow-50 hover:bg-yellow-100 focus:ring-yellow-500' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:ring-primary-500'}`}
                        >
                          {savedJobs.includes(job.id) ? (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                              </svg>
                              Sauvegardée
                            </>
                          ) : (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                              </svg>
                              Sauvegarder
                            </>
                          )}
                        </button>
                        <Link 
                          href={`/candidat/offres/${job.id}/postuler`}
                          className="inline-flex justify-center items-center px-4 py-2 border border-primary-300 text-sm font-medium rounded-md text-primary-700 bg-primary-50 hover:bg-primary-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Postuler
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && filteredJobOffers.length > 0 && (
            <div className="mt-8 flex justify-center">
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <a
                  href="#"
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">Précédent</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </a>
                <a
                  href="#"
                  aria-current="page"
                  className="z-10 bg-primary-50 border-primary-500 text-primary-600 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                >
                  1
                </a>
                <a
                  href="#"
                  className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                >
                  2
                </a>
                <a
                  href="#"
                  className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 hidden md:inline-flex relative items-center px-4 py-2 border text-sm font-medium"
                >
                  3
                </a>
                <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  ...
                </span>
                <a
                  href="#"
                  className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                >
                  8
                </a>
                <a
                  href="#"
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">Suivant</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </a>
              </nav>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}