'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { UserRole } from '@/types';

export default function AdminCandidatesPage() {
  // Type pour les candidats
  type Candidate = {
    id: string;
    name: string;
    email: string;
    phone: string;
    location: string;
    skills: string[];
    experience: string;
    education: string;
    registrationDate: string;
    lastActive: string;
    applications: number;
    interviews: number;
    status: string;
  };

  // États pour les candidats et les filtres
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [filteredCandidates, setFilteredCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('registrationDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  
  // État pour la confirmation de suppression
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    candidateId: string | null;
  }>({
    isOpen: false,
    candidateId: null,
  });

  // Simuler le chargement des données depuis une API
  useEffect(() => {
    // Dans une application réelle, cela serait un appel API
    setTimeout(() => {
      // Données simulées pour les candidats
      const candidatesData = [
        { 
          id: '1', 
          name: 'Ahmed Benali', 
          email: 'ahmed.benali@example.com',
          phone: '+212 6 12 34 56 78',
          location: 'Casablanca',
          skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
          experience: '5 ans',
          education: 'Master en Informatique, Université Hassan II',
          registrationDate: '2023-06-18T08:30:00',
          lastActive: '2023-06-25T14:20:00',
          applications: 8,
          interviews: 3,
          status: 'active',
        },
        { 
          id: '2', 
          name: 'Fatima Zahra', 
          email: 'fatima.zahra@example.com',
          phone: '+212 6 23 45 67 89',
          location: 'Rabat',
          skills: ['UX/UI Design', 'Figma', 'Adobe XD', 'HTML/CSS'],
          experience: '3 ans',
          education: 'Licence en Design Graphique, ENSA',
          registrationDate: '2023-06-17T14:45:00',
          lastActive: '2023-06-24T09:15:00',
          applications: 5,
          interviews: 2,
          status: 'active',
        },
        { 
          id: '3', 
          name: 'Mohammed Alami', 
          email: 'mohammed.alami@example.com',
          phone: '+212 6 34 56 78 90',
          location: 'Marrakech',
          skills: ['Python', 'Data Science', 'Machine Learning', 'SQL'],
          experience: '7 ans',
          education: 'Doctorat en Intelligence Artificielle, Université Mohammed V',
          registrationDate: '2023-06-16T11:20:00',
          lastActive: '2023-06-23T16:40:00',
          applications: 3,
          interviews: 1,
          status: 'active',
        },
        { 
          id: '4', 
          name: 'Leila Kadiri', 
          email: 'leila.kadiri@example.com',
          phone: '+212 6 45 67 89 01',
          location: 'Tanger',
          skills: ['DevOps', 'AWS', 'Docker', 'Kubernetes'],
          experience: '4 ans',
          education: 'Ingénieur en Systèmes d\'Information, INPT',
          registrationDate: '2023-06-15T09:10:00',
          lastActive: '2023-06-22T11:30:00',
          applications: 6,
          interviews: 2,
          status: 'inactive',
        },
        { 
          id: '5', 
          name: 'Youssef Bennani', 
          email: 'youssef.bennani@example.com',
          phone: '+212 6 56 78 90 12',
          location: 'Agadir',
          skills: ['Project Management', 'Agile', 'Scrum', 'JIRA'],
          experience: '8 ans',
          education: 'MBA, ISCAE',
          registrationDate: '2023-06-14T13:25:00',
          lastActive: '2023-06-21T15:50:00',
          applications: 4,
          interviews: 3,
          status: 'active',
        },
        { 
          id: '6', 
          name: 'Amina Tazi', 
          email: 'amina.tazi@example.com',
          phone: '+212 6 67 89 01 23',
          location: 'Fès',
          skills: ['Mobile Development', 'React Native', 'Flutter', 'iOS/Android'],
          experience: '2 ans',
          education: 'Ingénieur en Développement Mobile, ENSIAS',
          registrationDate: '2023-06-13T10:40:00',
          lastActive: '2023-06-20T08:45:00',
          applications: 7,
          interviews: 1,
          status: 'active',
        },
        { 
          id: '7', 
          name: 'Hassan Ouazzani', 
          email: 'hassan.ouazzani@example.com',
          phone: '+212 6 78 90 12 34',
          location: 'Meknès',
          skills: ['Cybersecurity', 'Network Security', 'Ethical Hacking', 'SIEM'],
          experience: '6 ans',
          education: 'Master en Sécurité Informatique, INPT',
          registrationDate: '2023-06-12T15:15:00',
          lastActive: '2023-06-19T13:10:00',
          applications: 2,
          interviews: 0,
          status: 'inactive',
        },
        { 
          id: '8', 
          name: 'Nadia Mansouri', 
          email: 'nadia.mansouri@example.com',
          phone: '+212 6 89 01 23 45',
          location: 'Casablanca',
          skills: ['Digital Marketing', 'SEO/SEM', 'Social Media', 'Content Strategy'],
          experience: '5 ans',
          education: 'Master en Marketing Digital, ENCG',
          registrationDate: '2023-06-11T09:30:00',
          lastActive: '2023-06-18T10:20:00',
          applications: 5,
          interviews: 2,
          status: 'active',
        },
      ];
      
      setCandidates(candidatesData);
      setFilteredCandidates(candidatesData);
      setLoading(false);
    }, 1000); // Simuler un délai de chargement
  }, []);

  // Effet pour filtrer les candidats lorsque les filtres changent
  useEffect(() => {
    let result = [...candidates];
    
    // Appliquer le filtre de recherche
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (candidate) =>
          candidate.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          candidate.email.toLowerCase().includes(lowerCaseSearchTerm) ||
          candidate.location.toLowerCase().includes(lowerCaseSearchTerm) ||
          candidate.skills.some(skill => skill.toLowerCase().includes(lowerCaseSearchTerm))
      );
    }
    
    // Appliquer le filtre de statut
    if (statusFilter !== 'all') {
      result = result.filter((candidate) => candidate.status === statusFilter);
    }
    
    // Appliquer le tri
    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'location':
          comparison = a.location.localeCompare(b.location);
          break;
        case 'applications':
          comparison = a.applications - b.applications;
          break;
        case 'interviews':
          comparison = a.interviews - b.interviews;
          break;
        case 'registrationDate':
          comparison = Number(new Date(a.registrationDate)) - Number(new Date(b.registrationDate));
          break;
        case 'lastActive':
          comparison = Number(new Date(a.lastActive)) - Number(new Date(b.lastActive));
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    setFilteredCandidates(result);
  }, [candidates, searchTerm, statusFilter, sortBy, sortOrder]);

  // Fonction pour formater les dates
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour formater les heures
  const formatTime = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleTimeString('fr-FR', options);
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

  // Fonction pour gérer le changement de filtre de recherche        
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Fonction pour gérer le changement de filtre de statut
  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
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
    setSortBy('registrationDate');
    setSortOrder('desc');
  };

  // Fonction pour ouvrir la confirmation de suppression
  const openDeleteConfirmation = (candidateId: string) => {
    setDeleteConfirmation({
      isOpen: true,
      candidateId,
    });
  };

  // Fonction pour fermer la confirmation de suppression
  const closeDeleteConfirmation = () => {
    setDeleteConfirmation({
      isOpen: false,
      candidateId: null,
    });
  };

  // Fonction pour supprimer un candidat
  const deleteCandidate = () => {
    // Dans une application réelle, cela serait un appel API
    const updatedCandidates = candidates.filter(
      (candidate) => candidate.id !== deleteConfirmation.candidateId
    );
    setCandidates(updatedCandidates);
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
                <h1 className="text-2xl font-bold text-gray-900">Gestion des candidats</h1>
                <p className="mt-1 text-sm text-gray-500">
                  {filteredCandidates.length} candidats trouvés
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="col-span-1 md:col-span-2">
                  <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                    Rechercher
                  </label>
                  <Input
                    id="search"
                    type="text"
                    placeholder="Nom, email, compétences ou lieu"
                    value={searchTerm}
                    onChange={handleSearchChange}
                  />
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
                      <option value="name">Nom</option>
                      <option value="location">Lieu</option>
                      <option value="applications">Candidatures</option>
                      <option value="interviews">Entretiens</option>
                      <option value="registrationDate">Date d'inscription</option>
                      <option value="lastActive">Dernière activité</option>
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

          {/* Liste des candidats */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : filteredCandidates.length === 0 ? (
            <div className="bg-white shadow-sm rounded-lg p-8 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun candidat trouvé</h3>
              <p className="mt-1 text-gray-500">Essayez de modifier vos filtres.</p>
              <div className="mt-6">
                <Button onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {filteredCandidates.map((candidate) => (
                <Card key={candidate.id} className="overflow-hidden">
                  <div className="flex flex-col md:flex-row">
                    <div className="flex-1 p-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div>
                          <h2 className="text-xl font-semibold text-gray-900">{candidate.name}</h2>
                          <div className="mt-1 flex flex-wrap items-center gap-y-1">
                            <span className="text-sm font-medium text-gray-700">{candidate.email}</span>
                            <span className="mx-2 text-gray-500 hidden md:inline">•</span>
                            <span className="text-sm text-gray-500">{candidate.phone}</span>
                            <span className="mx-2 text-gray-500 hidden md:inline">•</span>
                            <span className="text-sm text-gray-500">{candidate.location}</span>
                          </div>
                        </div>
                        <div className="mt-4 md:mt-0">
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Expérience</h3>
                          <p className="mt-1 text-sm text-gray-900">{candidate.experience}</p>
                        </div>
                        <div>
                          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Formation</h3>
                          <p className="mt-1 text-sm text-gray-900">{candidate.education}</p>
                        </div>
                        <div>
                          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Inscription</h3>
                          <p className="mt-1 text-sm text-gray-900">{formatDate(candidate.registrationDate)}</p>
                        </div>
                        <div>
                          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Dernière activité</h3>
                          <p className="mt-1 text-sm text-gray-900">{formatDate(candidate.lastActive)} à {formatTime(candidate.lastActive)}</p>
                        </div>
                      </div>

                      <div className="mt-6">
                        <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Compétences</h3>
                        <div className="flex flex-wrap gap-2">
                          {candidate.skills.map((skill, index) => (
                            <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              {skill}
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
                              <span className="text-sm font-medium text-gray-900">{candidate.applications}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-500">Entretiens</span>
                              <span className="text-sm font-medium text-gray-900">{candidate.interviews}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-500">Taux d'entretien</span>
                              <span className="text-sm font-medium text-gray-900">
                                {candidate.applications > 0 ? Math.round((candidate.interviews / candidate.applications) * 100) : 0}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 mt-4">
                        <Link 
                          href={`/admin/candidats/${candidate.id}`}
                          className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Voir le profil
                        </Link>

                        <button 
                          onClick={() => openDeleteConfirmation(candidate.id)}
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
                      Supprimer le candidat
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Êtes-vous sûr de vouloir supprimer ce candidat ? Cette action est irréversible et supprimera également toutes les candidatures associées à ce profil.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button 
                  type="button" 
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={deleteCandidate}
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