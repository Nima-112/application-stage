'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { formatDate } from '@/lib/utils';
import { UserRole } from '@/types';
import { jobOffersAPI } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

// Types pour les offres d'emploi
type JobOffer = {
  id: string;
  title: string;
  company: string;
  location: string;
  department?: string;
  type: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
  applicationDeadline: string;
  status: 'active' | 'closed' | 'draft' | 'OPEN' | 'CLOSED';
  applicationsCount: number;
  job_type?: string;
  created_at?: string;
  updated_at?: string;
  expiry_date?: string;
};

export default function RecruiterJobOffersPage() {
  const router = useRouter();
  
  // État pour la recherche et le filtrage
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  
  // État pour la confirmation de suppression
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null);
  
  // État pour les offres d'emploi
  const [jobOffers, setJobOffers] = useState<JobOffer[]>([]);

  // Importer le contexte d'authentification
  const auth = useAuth();

  // Charger les données depuis l'API
  useEffect(() => {
    const fetchJobOffers = async () => {
      try {
        setLoading(true);
        
        // Vérifier si l'ID du recruteur est disponible
        if (!auth.userId) {
          console.error('ID du recruteur non disponible');
          setLoading(false);
          return;
        }
        
        // Récupérer uniquement les offres créées par le recruteur connecté
        const response = await jobOffersAPI.getJobOffersByRecruiter(auth.userId, 0, 100);
        
        // Transformer les données pour correspondre à la structure attendue par le frontend
        const jobOffersData = response.job_offers.map(offer => ({
          id: offer.id,
          title: offer.title,
          company: offer.company,
          location: offer.location,
          department: 'Développement Produit', // Valeur par défaut si non disponible dans l'API
          type: offer.job_type || 'full-time',
          category: 'it-software', // Valeur par défaut si non disponible dans l'API
          createdAt: offer.created_at,
          updatedAt: offer.updated_at,
          applicationDeadline: offer.expiry_date || new Date(new Date(offer.created_at).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          status: offer.status.toLowerCase(),
          applicationsCount: Math.floor(Math.random() * 20), // Simuler le nombre de candidatures (à remplacer par un appel API réel)
        }));
        
        setJobOffers(jobOffersData);
        setLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des offres d\'emploi:', error);
        setLoading(false);
      }
    };
    
    fetchJobOffers();
  }, [auth.userId]); // Ajouter auth.userId comme dépendance

  // Fonction pour supprimer une offre d'emploi
  const handleDeleteJobOffer = async (jobOfferId: string) => {
    try {
      await jobOffersAPI.deleteJobOffer(jobOfferId);
      // Mettre à jour la liste des offres d'emploi après la suppression
      setJobOffers(jobOffers.filter(offer => offer.id !== jobOfferId));
      setDeleteConfirmation(null);
    } catch (error) {
      console.error(`Erreur lors de la suppression de l'offre d'emploi ${jobOfferId}:`, error);
    }
  };
  
  // Filtrer les offres d'emploi en fonction de la recherche et du filtre de statut
  const filteredJobOffers = jobOffers.filter(job => {
    // Filtre de recherche
    const matchesSearch = searchTerm === '' || 
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtre de statut
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });
  
  // Fonction pour obtenir la couleur du badge de statut
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'open':
        return 'success';
      case 'closed':
        return 'danger';
      case 'draft':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <MainLayout userRole={UserRole.RECRUITER}>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Gestion des Offres d'Emploi</h1>
          <Link href="/recruteur/offres/creer">
            <Button variant="primary">Créer une Offre</Button>
          </Link>
        </div>
        
        {/* Filtres et recherche */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Rechercher par titre, entreprise ou lieu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="w-full md:w-48">
            <select
              className="w-full p-2 border border-gray-300 rounded-md"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tous les statuts</option>
              <option value="active">Actives</option>
              <option value="closed">Clôturées</option>
              <option value="draft">Brouillons</option>
            </select>
          </div>
        </div>
        
        {/* Affichage des offres d'emploi */}
        {loading ? (
          <div className="text-center py-8">
            <p>Chargement des offres d'emploi...</p>
          </div>
        ) : filteredJobOffers.length === 0 ? (
          <div className="text-center py-8">
            <p>Aucune offre d'emploi ne correspond à vos critères.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobOffers.map((job) => (
              <Card key={job.id} className="h-full flex flex-col">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-xl">{job.title}</CardTitle>
                    <Badge variant={getStatusColor(job.status)}>
                      {job.status === 'active' || job.status === 'open' ? 'Active' : 
                       job.status === 'closed' ? 'Clôturée' : 'Brouillon'}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">{job.company} - {job.location}</p>
                </CardHeader>
                <CardContent className="flex-grow">
                  <div className="mb-4">
                    <p className="text-sm"><span className="font-semibold">Département:</span> {job.department}</p>
                    <p className="text-sm"><span className="font-semibold">Type:</span> {job.type}</p>
                    <p className="text-sm"><span className="font-semibold">Date limite:</span> {formatDate(job.applicationDeadline)}</p>
                  </div>
                  <div className="mt-2">
                    <p className="text-sm"><span className="font-semibold">Candidatures:</span> {job.applicationsCount}</p>
                    <p className="text-sm"><span className="font-semibold">Créée le:</span> {formatDate(job.createdAt)}</p>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between border-t pt-4">
                  <Link href={`/recruteur/offres/${job.id}`}>
                    <Button variant="outline">Détails</Button>
                  </Link>
                  <div className="flex gap-2">
                    <Link href={`/recruteur/offres/${job.id}/modifier`}>
                      <Button variant="outline">Modifier</Button>
                    </Link>
                    <Button 
                      variant="danger" 
                      onClick={() => setDeleteConfirmation(job.id)}
                    >
                      Supprimer
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
        
        {/* Modal de confirmation de suppression */}
        {deleteConfirmation && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Confirmer la suppression</h2>
              <p className="mb-6">Êtes-vous sûr de vouloir supprimer cette offre d'emploi ? Cette action est irréversible.</p>
              <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => setDeleteConfirmation(null)}>Annuler</Button>
                <Button variant="danger" onClick={() => handleDeleteJobOffer(deleteConfirmation)}>Supprimer</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
 


      case 'full-time': return 'Temps plein';
      case 'part-time': return 'Temps partiel';
      case 'contract': return 'Contrat';
      case 'temporary': return 'Temporaire';
      case 'internship': return 'Stage';
      default: return type;
    }
  };


      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Mes offres d'emploi</h1>
              <p className="mt-1 text-sm text-gray-500">
                Gérez vos offres d'emploi, consultez les candidatures et suivez les recrutements
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <Button onClick={() => router.push('/recruteur/offres/creer')}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Créer une offre
              </Button>
            </div>
          </div>

          {/* Filtres et recherche */}
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="col-span-2">
                <Input
                  placeholder="Rechercher par titre, lieu ou département..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="active">Actives</option>
                  <option value="closed">Clôturées</option>
                  <option value="draft">Brouillons</option>
                </select>
              </div>
            </div>
          </div>

          {/* Liste des offres */}
          <div className="space-y-6">
            {filteredJobOffers.length > 0 ? (
              filteredJobOffers.map((job) => (
                <Card key={job.id} className="overflow-hidden">
                  <CardHeader className="bg-gray-50 border-b border-gray-100 pb-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <CardTitle className="text-xl">{job.title}</CardTitle>
                      <Badge variant={getStatusBadgeVariant(job.status)} className="mt-2 md:mt-0">
                        {getStatusLabel(job.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Informations générales</h3>
                        <div className="mt-2 space-y-2">
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Lieu:</span> {job.location}
                          </p>
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Département:</span> {job.department}
                          </p>
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Type:</span> {getJobTypeLabel(job.type)}
                          </p>
                        </div>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Dates</h3>
                        <div className="mt-2 space-y-2">
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Créée le:</span> {formatDate(job.createdAt)}
                          </p>
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Date limite:</span> {formatDate(job.applicationDeadline)}
                          </p>
                          {job.status === 'active' && (
                            <p className="text-sm text-gray-700">
                              <span className="font-medium">Jours restants:</span>{' '}
                              <span className={`font-medium ${getDaysRemaining(job.applicationDeadline) <= 7 ? 'text-red-600' : ''}`}>
                                {getDaysRemaining(job.applicationDeadline)}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Candidatures</h3>
                        <div className="mt-2">
                          <p className="text-2xl font-bold text-gray-900">{job.applicationsCount}</p>
                          {job.applicationsCount > 0 && (
                            <Link 
                              href={`/recruteur/candidats?offre=${job.id}`}
                              className="mt-2 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700"
                            >
                              Voir les candidatures
                              <svg xmlns="http://www.w3.org/2000/svg" className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="bg-gray-50 border-t border-gray-100 flex flex-wrap gap-2 justify-end">
                    <Link href={`/offres/${job.id}`} passHref>
                      <Button variant="outline" size="sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Aperçu
                      </Button>
                    </Link>
                    <Link href={`/recruteur/offres/modifier/${job.id}`} passHref>
                      <Button variant="outline" size="sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Modifier
                      </Button>
                    </Link>

                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setDeleteConfirmation(job.id)}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Supprimer
                    </Button>
                  </CardFooter>
                </Card>
              ))
            ) : (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-gray-900">Aucune offre trouvée</h3>
                <p className="mt-1 text-gray-500">
                  {searchTerm || statusFilter !== 'all' 
                    ? 'Aucune offre ne correspond à vos critères de recherche.'
                    : 'Vous n\'avez pas encore créé d\'offres d\'emploi.'}
                </p>
                {(searchTerm || statusFilter !== 'all') && (
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => {
                      setSearchTerm('');
                      setStatusFilter('all');
                    }}
                  >
                    Réinitialiser les filtres
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de confirmation de suppression */}
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900">Confirmer la suppression</h3>
            <p className="mt-2 text-sm text-gray-500">
              Êtes-vous sûr de vouloir supprimer cette offre d'emploi ? Cette action est irréversible.
            </p>
            <div className="mt-4 flex justify-end space-x-3">
              <Button 
                variant="outline" 
                onClick={() => setDeleteConfirmation(null)}
              >
                Annuler
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => deleteJobOffer(deleteConfirmation)}
              >
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}