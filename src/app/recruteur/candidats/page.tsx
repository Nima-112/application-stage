'use client';

import { useState } from 'react';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { UserRole } from '@/types';

export default function RecruiterCandidatesPage() {
  // Dans une application réelle, ces données viendraient d'une API
  const [applications, setApplications] = useState([
    {
      id: '1',
      candidateName: 'Fatima Zahra',
      candidateEmail: 'fatima.zahra@example.com',
      candidatePhone: '0612345678',
      jobTitle: 'Développeur Frontend',
      jobId: '101',
      appliedDate: '2023-06-15',
      status: 'pending',
      interviewScore: null,
      interviewDate: null,
      cv: '/cv/fatima-zahra-cv.pdf',
      education: [
        { degree: 'Master en Informatique', institution: 'Université Mohammed V', year: '2021' },
        { degree: 'Licence en Informatique', institution: 'Université Mohammed V', year: '2019' },
      ],
      experience: [
        { position: 'Développeur Web Junior', company: 'StartupXYZ', duration: '1 an' },
        { position: 'Stagiaire Développeur', company: 'TechCorp', duration: '6 mois' },
      ],
      skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'],
    },
    {
      id: '2',
      candidateName: 'Ahmed Benjelloun',
      candidateEmail: 'ahmed.benjelloun@example.com',
      candidatePhone: '0623456789',
      jobTitle: 'UX Designer',
      jobId: '102',
      appliedDate: '2023-06-14',
      status: 'interviewed',
      interviewScore: 85,
      interviewDate: '2023-06-18',
      cv: '/cv/ahmed-benjelloun-cv.pdf',
      education: [
        { degree: 'Master en Design Numérique', institution: 'École des Beaux-Arts', year: '2020' },
        { degree: 'Licence en Arts Graphiques', institution: 'École des Beaux-Arts', year: '2018' },
      ],
      experience: [
        { position: 'UI/UX Designer', company: 'AgenceDesign', duration: '2 ans' },
        { position: 'Graphiste', company: 'PrintMedia', duration: '1 an' },
      ],
      skills: ['Figma', 'Adobe XD', 'Sketch', 'Prototypage', 'Recherche utilisateur'],
    },
    {
      id: '3',
      candidateName: 'Karim Alaoui',
      candidateEmail: 'karim.alaoui@example.com',
      candidatePhone: '0634567890',
      jobTitle: 'Développeur Backend',
      jobId: '103',
      appliedDate: '2023-06-12',
      status: 'hired',
      interviewScore: 92,
      interviewDate: '2023-06-15',
      cv: '/cv/karim-alaoui-cv.pdf',
      education: [
        { degree: 'Ingénieur en Informatique', institution: 'ENSIAS', year: '2019' },
      ],
      experience: [
        { position: 'Développeur Backend', company: 'TechSolutions', duration: '3 ans' },
        { position: 'Développeur Full Stack', company: 'WebAgency', duration: '1 an' },
      ],
      skills: ['Node.js', 'Express', 'MongoDB', 'SQL', 'Docker', 'AWS'],
    },
    {
      id: '4',
      candidateName: 'Nadia Mansouri',
      candidateEmail: 'nadia.mansouri@example.com',
      candidatePhone: '0645678901',
      jobTitle: 'Chef de Projet IT',
      jobId: '104',
      appliedDate: '2023-06-10',
      status: 'rejected',
      interviewScore: 65,
      interviewDate: '2023-06-14',
      cv: '/cv/nadia-mansouri-cv.pdf',
      education: [
        { degree: 'MBA', institution: 'ISCAE', year: '2018' },
        { degree: 'Licence en Gestion', institution: 'ENCG', year: '2016' },
      ],
      experience: [
        { position: 'Chef de Projet Junior', company: 'ConsultingFirm', duration: '2 ans' },
        { position: 'Assistante Chef de Projet', company: 'ITServices', duration: '1 an' },
      ],
      skills: ['Gestion de projet', 'Agile', 'Scrum', 'MS Project', 'Jira'],
    },
    {
      id: '5',
      candidateName: 'Youssef Tazi',
      candidateEmail: 'youssef.tazi@example.com',
      candidatePhone: '0656789012',
      jobTitle: 'Développeur Full Stack',
      jobId: '105',
      appliedDate: '2023-06-08',
      status: 'interviewed',
      interviewScore: 78,
      interviewDate: '2023-06-12',
      cv: '/cv/youssef-tazi-cv.pdf',
      education: [
        { degree: 'Master en Génie Logiciel', institution: 'INPT', year: '2020' },
        { degree: 'Licence en Informatique', institution: 'FST', year: '2018' },
      ],
      experience: [
        { position: 'Développeur Web', company: 'DigitalAgency', duration: '2 ans' },
        { position: 'Stagiaire Développeur', company: 'StartupInc', duration: '6 mois' },
      ],
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express', 'Git'],
    },
  ]);

  // État pour les filtres
  const [filters, setFilters] = useState({
    search: '',
    jobTitle: '',
    status: '',
    sortBy: 'date',
    sortOrder: 'desc',
  });

  // Fonction pour formater les dates
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour obtenir le badge de statut d'une candidature
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="warning">En attente</Badge>;
      case 'interviewed':
        return <Badge variant="info">Entretien effectué</Badge>;
      case 'hired':
        return <Badge variant="success">Embauché</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Refusé</Badge>;
      default:
        return <Badge>Inconnu</Badge>;
    }
  };

  // Fonction pour filtrer les candidatures
  const filteredApplications = applications.filter(app => {
    // Filtre par recherche (nom du candidat ou titre du poste)
    if (filters.search && !(
      app.candidateName.toLowerCase().includes(filters.search.toLowerCase()) ||
      app.jobTitle.toLowerCase().includes(filters.search.toLowerCase())
    )) {
      return false;
    }
    
    // Filtre par titre du poste
    if (filters.jobTitle && app.jobTitle !== filters.jobTitle) {
      return false;
    }
    
    // Filtre par statut
    if (filters.status && app.status !== filters.status) {
      return false;
    }
    
    return true;
  });

  // Fonction pour trier les candidatures
  const sortedApplications = [...filteredApplications].sort((a, b) => {
    let comparison = 0;
    
    switch (filters.sortBy) {
      case 'date':
        comparison = new Date(a.appliedDate).getTime() - new Date(b.appliedDate).getTime();
        break;
      case 'name':
        comparison = a.candidateName.localeCompare(b.candidateName);
        break;
      case 'score':
        // Si l'un des scores est null, le placer à la fin
        if (a.interviewScore === null && b.interviewScore === null) {
          comparison = 0;
        } else if (a.interviewScore === null) {
          comparison = 1;
        } else if (b.interviewScore === null) {
          comparison = -1;
        } else {
          comparison = a.interviewScore - b.interviewScore;
        }
        break;
      default:
        comparison = 0;
    }
    
    return filters.sortOrder === 'asc' ? comparison : -comparison;
  });

  // Fonction pour gérer les changements de filtre
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Fonction pour réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      search: '',
      jobTitle: '',
      status: '',
      sortBy: 'date',
      sortOrder: 'desc',
    });
  };

  // Fonction pour accepter un candidat
  const acceptCandidate = (id: string) => {
    setApplications(prev =>
      prev.map(app =>
        app.id === id ? { ...app, status: 'hired' } : app
      )
    );
  };

  // Fonction pour refuser un candidat
  const rejectCandidate = (id: string) => {
    setApplications(prev =>
      prev.map(app =>
        app.id === id ? { ...app, status: 'rejected' } : app
      )
    );
  };

  // Obtenir la liste unique des titres de poste pour le filtre
  const uniqueJobTitles = Array.from(new Set(applications.map(app => app.jobTitle)));

  return (
    <MainLayout userRole={UserRole.RECRUITER} userName="Sarah Recruteuse">
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestion des candidatures</h1>
              <p className="mt-1 text-sm text-gray-500">
                Consultez et gérez les candidatures pour vos offres d'emploi
              </p>
            </div>
          </div>

          {/* Filtres */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Input
                    label="Rechercher"
                    type="text"
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                    placeholder="Nom ou poste..."
                  />
                </div>
                <div>
                  <Select
                    label="Poste"
                    name="jobTitle"
                    value={filters.jobTitle}
                    onChange={handleFilterChange}
                    options={[
                      { value: '', label: 'Tous les postes' },
                      ...uniqueJobTitles.map(title => ({ value: title, label: title })),
                    ]}
                  />
                </div>
                <div>
                  <Select
                    label="Statut"
                    name="status"
                    value={filters.status}
                    onChange={handleFilterChange}
                    options={[
                      { value: '', label: 'Tous les statuts' },
                      { value: 'pending', label: 'En attente' },
                      { value: 'interviewed', label: 'Entretien effectué' },
                      { value: 'hired', label: 'Embauché' },
                      { value: 'rejected', label: 'Refusé' },
                    ]}
                  />
                </div>
                <div>
                  <Select
                    label="Trier par"
                    name="sortBy"
                    value={filters.sortBy}
                    onChange={handleFilterChange}
                    options={[
                      { value: 'date', label: 'Date de candidature' },
                      { value: 'name', label: 'Nom du candidat' },
                      { value: 'score', label: 'Score d\'entretien' },
                    ]}
                  />
                  <div className="mt-2 flex items-center space-x-4">
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        name="sortOrder"
                        value="desc"
                        checked={filters.sortOrder === 'desc'}
                        onChange={handleFilterChange}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700">Décroissant</span>
                    </label>
                    <label className="inline-flex items-center">
                      <input
                        type="radio"
                        name="sortOrder"
                        value="asc"
                        checked={filters.sortOrder === 'asc'}
                        onChange={handleFilterChange}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700">Croissant</span>
                    </label>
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

          {/* Liste des candidatures */}
          <div className="space-y-6">
            {sortedApplications.length === 0 ? (
              <div className="bg-white shadow-sm rounded-lg p-8 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-gray-900">Aucune candidature trouvée</h3>
                <p className="mt-1 text-gray-500">Aucune candidature ne correspond à vos critères de recherche.</p>
              </div>
            ) : (
              sortedApplications.map(application => (
                <Card key={application.id} className="overflow-hidden">
                  <div className="flex flex-col md:flex-row">
                    <div className="p-6 flex-1">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div>
                          <h2 className="text-xl font-semibold text-gray-900">{application.candidateName}</h2>
                          <p className="text-sm text-gray-500">{application.candidateEmail} • {application.candidatePhone}</p>
                        </div>
                        <div className="mt-2 md:mt-0">
                          {getStatusBadge(application.status)}
                        </div>
                      </div>
                      
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Poste</h3>
                          <p className="mt-1 text-sm text-gray-900">{application.jobTitle}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Date de candidature</h3>
                          <p className="mt-1 text-sm text-gray-900">{formatDate(application.appliedDate)}</p>
                        </div>
                        {application.interviewDate && (
                          <div>
                            <h3 className="text-sm font-medium text-gray-500">Date d'entretien</h3>
                            <p className="mt-1 text-sm text-gray-900">{formatDate(application.interviewDate)}</p>
                          </div>
                        )}
                        {application.interviewScore !== null && (
                          <div>
                            <h3 className="text-sm font-medium text-gray-500">Score d'entretien</h3>
                            <p className={`mt-1 text-sm font-medium ${application.interviewScore >= 80 ? 'text-green-600' : application.interviewScore >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                              {application.interviewScore}/100
                            </p>
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4">
                        <h3 className="text-sm font-medium text-gray-500">Compétences</h3>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {application.skills.map((skill, index) => (
                            <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="mt-6 flex flex-wrap gap-3">
                        <Link 
                          href={`/recruteur/candidats/${application.id}`}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Voir le profil complet
                        </Link>
                        <Link 
                          href={application.cv}
                          target="_blank"
                          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Voir le CV
                        </Link>
                        <Link 
                          href={`/recruteur/rapports/${application.id}`}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Rapport d'entretien
                        </Link>
                      </div>
                    </div>
                    
                    {/* Actions pour les candidatures en attente ou après entretien */}
                    {(application.status === 'pending' || application.status === 'interviewed') && (
                      <div className="bg-gray-50 p-6 md:w-64 flex flex-col justify-center space-y-3 border-t md:border-t-0 md:border-l border-gray-200">
                        <Button 
                          onClick={() => acceptCandidate(application.id)}
                          className="w-full justify-center"
                          variant="default"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Accepter
                        </Button>
                        <Button 
                          onClick={() => rejectCandidate(application.id)}
                          className="w-full justify-center"
                          variant="destructive"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Refuser
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}