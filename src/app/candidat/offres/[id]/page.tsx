'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';
import { jobOffersAPI } from '@/services/api';

export default function JobOfferDetailCandidate() {
  const auth = useAuth();
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [jobOffer, setJobOffer] = useState(null);

  // Charger les données depuis l'API
  useEffect(() => {
    const fetchJobOffer = async () => {
      try {
        // Récupérer les détails de l'offre d'emploi depuis l'API
        const response = await jobOffersAPI.getJobOffer(id);
        
        // Transformer les données pour correspondre à la structure attendue par le frontend
        const jobOfferData = {
          id: response.id,
          title: response.title,
          company: response.company,
          companyDescription: response.company + ' est une entreprise leader dans son domaine.',
          location: response.location,
          type: response.job_type || 'Temps plein',
          category: 'Développement',
          salary: response.salary || 'Non spécifié',
          experience: '3-5 ans', // Information non disponible dans l'API
          description: response.description,
          responsibilities: response.description.split('.').filter(item => item.trim() !== '').map(item => item.trim() + '.'),
          requirements: response.requirements.split(',').map(req => req.trim()),
          skills: response.requirements.split(',').map(req => req.trim()).slice(0, 6),
          postedDate: response.created_at,
          applicationDeadline: response.expiry_date || new Date(new Date(response.created_at).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          status: response.status.toLowerCase(),
        };
        
        setJobOffer(jobOfferData);
        setIsLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement de l\'offre d\'emploi:', error);
        setIsLoading(false);
      }
    };
    
    fetchJobOffer();
  }, [id]);

  // Fonctions utilitaires pour les dates
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  const getDaysSincePosted = (dateString) => {
    const postedDate = new Date(dateString);
    const today = new Date();
    const diffTime = Math.abs(today - postedDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDaysUntilDeadline = (dateString) => {
    const deadlineDate = new Date(dateString);
    const today = new Date();
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  if (isLoading) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} username={auth.userName || "Ahmed Benali"}>
        <div className="container mx-auto py-8 px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
            <div className="h-64 bg-gray-200 rounded mb-6"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!jobOffer) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} username={auth.userName || "Ahmed Benali"}>
        <div className="container mx-auto py-8 px-4 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Offre non trouvée</h1>
          <p className="text-gray-700 mb-6">L'offre d'emploi que vous recherchez n'existe pas ou a été supprimée.</p>
          <Link href="/candidat/offres">
            <Button>Retour aux offres</Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const daysSincePosted = getDaysSincePosted(jobOffer.postedDate);
  const daysUntilDeadline = getDaysUntilDeadline(jobOffer.applicationDeadline);

  return (
    <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} username={auth.userName || "Ahmed Benali"}>
      <div className="container mx-auto py-8 px-4">
        {/* En-tête avec navigation */}
        <div className="mb-8">
          <Link href="/candidat/offres" className="text-primary-600 hover:underline flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour aux offres
          </Link>
        </div>

        {/* En-tête de l'offre */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{jobOffer.title}</h1>
              <p className="text-lg text-blue-900 mb-1">{jobOffer.company}</p>
              <p className="text-gray-700">{jobOffer.location}</p>
            </div>
            <div className="flex flex-col items-end">
              <Badge variant="primary" className="mb-2">{jobOffer.type}</Badge>
              <p className="text-gray-700 text-sm">Publié il y a {daysSincePosted} jour{daysSincePosted > 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {jobOffer.skills.map((skill, index) => (
              <Badge key={index} variant="secondary">{skill}</Badge>
            ))}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Contenu principal */}
          <div className="lg:w-2/3">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Description du poste</h2>
              <p className="text-gray-700 mb-6">{jobOffer.description}</p>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Responsabilités</h3>
              <ul className="list-disc pl-5 mb-6">
                {jobOffer.responsibilities.map((item, index) => (
                  <li key={index} className="text-gray-700 mb-2">{item}</li>
                ))}
              </ul>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Exigences</h3>
              <ul className="list-disc pl-5 mb-6">
                {jobOffer.requirements.map((item, index) => (
                  <li key={index} className="text-gray-700 mb-2">{item}</li>
                ))}
              </ul>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-3">À propos de {jobOffer.company}</h3>
              <p className="text-gray-700">{jobOffer.companyDescription}</p>
            </div>
          </div>
          
          {/* Barre latérale */}
          <div className="lg:w-1/3 space-y-8">
            {/* Carte d'informations */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Informations sur le poste</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Salaire</p>
                  <p className="text-gray-900 font-medium">{jobOffer.salary}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Type de contrat</p>
                  <p className="text-gray-900 font-medium">{jobOffer.type}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Expérience requise</p>
                  <p className="text-gray-900 font-medium">{jobOffer.experience}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date de publication</p>
                  <p className="text-gray-900 font-medium">{formatDate(jobOffer.postedDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date limite de candidature</p>
                  <p className="text-gray-900 font-medium">{formatDate(jobOffer.applicationDeadline)}</p>
                  {daysUntilDeadline > 0 ? (
                    <p className="text-sm text-primary-600">{daysUntilDeadline} jour{daysUntilDeadline > 1 ? 's' : ''} restant{daysUntilDeadline > 1 ? 's' : ''}</p>
                  ) : (
                    <p className="text-sm text-red-600">Date limite dépassée</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Bouton de candidature */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <Link href={`/candidat/offres/${id}/postuler`}>
                <Button className="w-full">Postuler à cette offre</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}