'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { UserRole } from '@/types';

export default function AdminRecruitersPage() {
  // États pour les recruteurs et les filtres
  const [recruiters, setRecruiters] = useState([]);
  const [filteredRecruiters, setFilteredRecruiters] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  
  // État pour la confirmation de suppression
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    isOpen: false,
    recruiterId: null,
  });

  // Simuler le chargement des données depuis une API
  useEffect(() => {
    // Dans une application réelle, cela serait un appel API
    setTimeout(() => {
      // Données simulées pour les recruteurs
      const recruitersData = [
        { 
          id: '1', 
          name: 'Karim Benzema', 
          email: 'karim.benzema@techrecruit.com',
          phone: '0612345678',
          company: 'TechRecruit', 
          position: 'Directeur RH',
          status: 'active',
          jobsPosted: 8, 
          activeJobs: 5,
          totalHires: 12,
          registrationDate: '2023-01-15',
          lastActive: '2023-06-20T14:30:00',
        },
        { 
          id: '2', 
          name: 'Fatima Zahra', 
          email: 'fatima.zahra@datasoft.com',
          phone: '0623456789',
          company: 'DataSoft', 
          position: 'Responsable Recrutement',
          status: 'active',
          jobsPosted: 12, 
          activeJobs: 7,
          totalHires: 18,
          registrationDate: '2022-11-05',
          lastActive: '2023-06-20T10:15:00',
        },
        { 
          id: '3', 
          name: 'Mohammed Alami', 
          email: 'mohammed.alami@websolutions.com',
          phone: '0634567890',
          company: 'WebSolutions', 
          position: 'Chargé de Recrutement',
          status: 'active',
          jobsPosted: 5, 
          activeJobs: 3,
          totalHires: 7,
          registrationDate: '2023-03-22',
          lastActive: '2023-06-19T16:45:00',
        },
        { 
          id: '4', 
          name: 'Leila Kadiri', 
          email: 'leila.kadiri@innovtech.com',
          phone: '0645678901',
          company: 'InnovTech', 
          position: 'Talent Acquisition Manager',
          status: 'active',
          jobsPosted: 10, 
          activeJobs: 6,
          totalHires: 15,
          registrationDate: '2022-09-18',
          lastActive: '2023-06-19T09:20:00',
        },
        { 
          id: '5', 
          name: 'Youssef Bennani', 
          email: 'youssef.bennani@digicorp.com',
          phone: '0656789012',
          company: 'DigiCorp', 
          position: 'Responsable RH',
          status: 'inactive',
          jobsPosted: 3, 
          activeJobs: 0,
          totalHires: 5,
          registrationDate: '2023-02-10',
          lastActive: '2023-05-25T11:30:00',
        },
        { 
          id: '6', 
          name: 'Amina Tazi', 
          email: 'amina.tazi@smartdev.com',
          phone: '0667890123',
          company: 'SmartDev', 
          position: 'Recruteur IT',
          status: 'active',
          jobsPosted: 7, 
          activeJobs: 4,
          totalHires: 9,
          registrationDate: '2023-04-05',
          lastActive: '2023-06-18T15:10:00',
        },
        { 
          id: '7', 
          name: 'Hassan Ouazzani', 
          email: 'hassan.ouazzani@techinnovate.com',
          phone: '0678901234',
          company: 'TechInnovate', 
          position: 'Directeur des Talents',
          status: 'inactive',
          jobsPosted: 4, 
          activeJobs: 0,
          totalHires: 6,
          registrationDate: '2022-12-12',
          lastActive: '2023-05-30T09:45:00',
        },
        { 
          id: '8', 
          name: 'Nadia Mansouri', 
          email: 'nadia.mansouri@digitalagency.com',
          phone: '0689012345',
          company: 'Digital Agency', 
          position: 'Responsable Recrutement',
          status: 'active',
          jobsPosted: 9, 
          activeJobs: 5,
          totalHires: 11,
          registrationDate: '2023-01-28',
          lastActive: '2023-06-17T14:20:00',
        },
      ];
      
      setRecruiters(recruitersData);
      setFilteredRecruiters(recruitersData);
      setLoading(false);
    }, 1000); // Simuler un délai de chargement
  }, []);

  // Effet pour filtrer les recruteurs lorsque les filtres changent
  useEffect(() => {
    let result = [...recruiters];
    
    // Appliquer le filtre de recherche
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      result = result.filter(
        (recruiter) =>
          recruiter.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          recruiter.company.toLowerCase().includes(lowerCaseSearchTerm) ||
          recruiter.email.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }
    
    // Appliquer le filtre de statut
    if (statusFilter !== 'all') {
      result = result.filter((recruiter) => recruiter.status === statusFilter);
    }
    
    // Appliquer le tri
    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'company':
          comparison = a.company.localeCompare(b.company);
          break;
        case 'jobsPosted':
          comparison = a.jobsPosted - b.jobsPosted;
          break;
        case 'activeJobs':
          comparison = a.activeJobs - b.activeJobs;
          break;
        case 'lastActive':
          comparison = new Date(a.lastActive) - new Date(b.lastActive);
          break;
        case 'registrationDate':
          comparison = new Date(a.registrationDate) - new Date(b.registrationDate);
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    setFilteredRecruiters(result);
  }, [recruiters, searchTerm, statusFilter, sortBy, sortOrder]);

  // Fonction pour formater les dates
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour formater l'heure
  const formatTime = (dateString) => {
    const options = { hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleTimeString('fr-FR', options);
  };

  // Fonction pour obtenir la classe de badge en fonction du statut
  const getStatusBadgeVariant = (status) => {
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
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Fonction pour gérer le changement de filtre de statut
  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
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
    setStatusFilter('all');
    setSortBy('name');
    setSortOrder('asc');
  };

  // Fonction pour ouvrir la confirmation de suppression
  const openDeleteConfirmation = (recruiterId) => {
    setDeleteConfirmation({
      isOpen: true,
      recruiterId,
    });
  };

  // Fonction pour fermer la confirmation de suppression
  const closeDeleteConfirmation = () => {
    setDeleteConfirmation({
      isOpen: false,
      recruiterId: null,
    });
  };

  // Fonction pour supprimer un recruteur
  const deleteRecruiter = () => {
    // Dans une application réelle, cela serait un appel API
    const updatedRecruiters = recruiters.filter(
      (recruiter) => recruiter.id !== deleteConfirmation.recruiterId
    );
    setRecruiters(updatedRecruiters);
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
                <h1 className="text-2xl font-bold text-gray-900">Gestion des recruteurs</h1>
                <p className="mt-1 text-sm text-gray-500">
                  {filteredRecruiters.length} recruteurs trouvés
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
                <Link href="/admin/recruteurs/ajouter">
                  <Button>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Ajouter un recruteur
                  </Button>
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
                    placeholder="Nom, entreprise ou email"
                    value={searchTerm}
                    onChange={handleSearchChange}
                  />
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
                      <option value="name">Nom</option>
                      <option value="company">Entreprise</option>
                      <option value="jobsPosted">Offres publiées</option>
                      <option value="activeJobs">Offres actives</option>
                      <option value="lastActive">Dernière activité</option>
                      <option value="registrationDate">Date d'inscription</option>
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
              </div>
              <div className="mt-4 flex justify-end">
                <Button variant="outline" onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Liste des recruteurs */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : filteredRecruiters.length === 0 ? (
            <div className="bg-white shadow-sm rounded-lg p-8 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun recruteur trouvé</h3>
              <p className="mt-1 text-gray-500">Essayez de modifier vos filtres ou d'ajouter de nouveaux recruteurs.</p>
              <div className="mt-6">
                <Button onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white shadow-sm rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Recruteur
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Entreprise
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Offres
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dernière activité
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Inscription
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRecruiters.map((recruiter) => (
                    <tr key={recruiter.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <span className="text-gray-500 font-medium">{recruiter.name.charAt(0)}</span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{recruiter.name}</div>
                            <div className="text-sm text-gray-500">{recruiter.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{recruiter.company}</div>
                        <div className="text-sm text-gray-500">{recruiter.position}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{recruiter.activeJobs} actives</div>
                        <div className="text-sm text-gray-500">{recruiter.jobsPosted} total / {recruiter.totalHires} embauches</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(recruiter.lastActive)}</div>
                        <div className="text-sm text-gray-500">{formatTime(recruiter.lastActive)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(recruiter.registrationDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <Link 
                            href={`/admin/recruteurs/${recruiter.id}`}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            Voir
                          </Link>

                          <button 
                            onClick={() => openDeleteConfirmation(recruiter.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
                      Supprimer le recruteur
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Êtes-vous sûr de vouloir supprimer ce recruteur ? Cette action est irréversible et supprimera également toutes les offres d'emploi associées à ce recruteur.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button 
                  type="button" 
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={deleteRecruiter}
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