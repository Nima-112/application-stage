'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { default as Badge } from '@/components/ui/Badge';
import { default as Input } from '@/components/ui/Input';
import { default as Select } from '@/components/ui/Select';
import { UserRole } from '@/types';

type Report = {
  id: string;
  candidateName: string;
  candidateId: string;
  jobTitle: string;
  jobId: string;
  interviewDate: string;
  interviewScore: number;
  status: 'positive' | 'neutral' | 'negative';
  skills: { name: string; score: number }[];
};

export default function RecruiterReportsPage() {
  // État pour la recherche et le filtrage
  const [searchTerm, setSearchTerm] = useState('');
  const [scoreFilter, setScoreFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  
  // État pour les rapports
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  // Charger les données simulées
  useEffect(() => {
    // Simuler un appel API
    setTimeout(() => {
      const reportsData: Report[] = [
        {
          id: '1',
          candidateName: 'Ahmed Benjelloun',
          candidateId: '101',
          jobTitle: 'UX Designer',
          jobId: '201',
          interviewDate: '2023-11-18T14:30:00Z',
          interviewScore: 85,
          status: 'positive',
          skills: [
            { name: 'UX Research', score: 90 },
            { name: 'Wireframing', score: 88 },
            { name: 'Prototyping', score: 85 },
            { name: 'Visual Design', score: 90 },
            { name: 'Accessibility', score: 78 },
          ],
        },
        {
          id: '2',
          candidateName: 'Fatima Zahra',
          candidateId: '102',
          jobTitle: 'Développeur Frontend',
          jobId: '202',
          interviewDate: '2023-11-15T10:00:00Z',
          interviewScore: 92,
          status: 'positive',
          skills: [
            { name: 'HTML/CSS', score: 95 },
            { name: 'JavaScript', score: 90 },
            { name: 'React', score: 92 },
            { name: 'TypeScript', score: 88 },
            { name: 'Responsive Design', score: 94 },
          ],
        },
        {
          id: '3',
          candidateName: 'Karim Alaoui',
          candidateId: '103',
          jobTitle: 'Développeur Backend',
          jobId: '203',
          interviewDate: '2023-11-10T11:15:00Z',
          interviewScore: 78,
          status: 'neutral',
          skills: [
            { name: 'Node.js', score: 82 },
            { name: 'Express', score: 80 },
            { name: 'MongoDB', score: 75 },
            { name: 'API Design', score: 76 },
            { name: 'Authentication', score: 79 },
          ],
        },
        {
          id: '4',
          candidateName: 'Nadia Benkaddour',
          candidateId: '104',
          jobTitle: 'Chef de Projet IT',
          jobId: '204',
          interviewDate: '2023-11-05T09:30:00Z',
          interviewScore: 88,
          status: 'positive',
          skills: [
            { name: 'Gestion de Projet', score: 90 },
            { name: 'Méthodologies Agiles', score: 92 },
            { name: 'Communication', score: 88 },
            { name: 'Leadership', score: 85 },
            { name: 'Planification', score: 86 },
          ],
        },
        {
          id: '5',
          candidateName: 'Youssef El Mansouri',
          candidateId: '105',
          jobTitle: 'Ingénieur DevOps',
          jobId: '205',
          interviewDate: '2023-10-28T14:00:00Z',
          interviewScore: 65,
          status: 'negative',
          skills: [
            { name: 'Docker', score: 70 },
            { name: 'Kubernetes', score: 60 },
            { name: 'CI/CD', score: 68 },
            { name: 'Cloud (AWS/Azure)', score: 65 },
            { name: 'Linux', score: 72 },
          ],
        },
        {
          id: '6',
          candidateName: 'Leila Benali',
          candidateId: '106',
          jobTitle: 'Data Scientist',
          jobId: '206',
          interviewDate: '2023-10-20T11:30:00Z',
          interviewScore: 82,
          status: 'neutral',
          skills: [
            { name: 'Python', score: 85 },
            { name: 'Machine Learning', score: 80 },
            { name: 'SQL', score: 88 },
            { name: 'Data Visualization', score: 78 },
            { name: 'Statistiques', score: 82 },
          ],
        },
      ];
      
      setReports(reportsData);
      setLoading(false);
    }, 1000); // Simuler un délai de chargement
  }, []);

  // Fonction pour formater les dates
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour obtenir la classe de couleur en fonction du score
  const getScoreColorClass = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  // Fonction pour obtenir la variante du badge en fonction du statut
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'positive':
        return 'success';
      case 'neutral':
        return 'info';
      case 'negative':
        return 'destructive';
      default:
        return 'default';
    }
  };

  // Fonction pour obtenir le texte du statut
  const getStatusText = (status: string) => {
    switch (status) {
      case 'positive':
        return 'Recommandé';
      case 'neutral':
        return 'À considérer';
      case 'negative':
        return 'Non recommandé';
      default:
        return status;
    }
  };

  // Filtrer les rapports en fonction des critères de recherche
  const filteredReports = reports.filter(report => {
    // Filtre par terme de recherche
    const matchesSearch = 
      report.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtre par score
    const matchesScore = 
      scoreFilter === 'all' ||
      (scoreFilter === 'excellent' && report.interviewScore >= 90) ||
      (scoreFilter === 'good' && report.interviewScore >= 80 && report.interviewScore < 90) ||
      (scoreFilter === 'average' && report.interviewScore >= 70 && report.interviewScore < 80) ||
      (scoreFilter === 'poor' && report.interviewScore < 70);
    
    // Filtre par statut
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    
    return matchesSearch && matchesScore && matchesStatus;
  });

  // Trier les rapports
  const sortedReports = [...filteredReports].sort((a, b) => {
    if (sortBy === 'date') {
      return sortOrder === 'asc'
        ? new Date(a.interviewDate).getTime() - new Date(b.interviewDate).getTime()
        : new Date(b.interviewDate).getTime() - new Date(a.interviewDate).getTime();
    } else if (sortBy === 'name') {
      return sortOrder === 'asc'
        ? a.candidateName.localeCompare(b.candidateName)
        : b.candidateName.localeCompare(a.candidateName);
    } else if (sortBy === 'score') {
      return sortOrder === 'asc'
        ? a.interviewScore - b.interviewScore
        : b.interviewScore - a.interviewScore;
    }
    return 0;
  });

  // Gérer les changements de filtres
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleScoreFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setScoreFilter(e.target.value);
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  };

  const handleSortByChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value);
  };

  const handleSortOrderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortOrder(e.target.value);
  };

  // Réinitialiser les filtres
  const resetFilters = () => {
    setSearchTerm('');
    setScoreFilter('all');
    setStatusFilter('all');
    setSortBy('date');
    setSortOrder('desc');
  };

  return (
    <MainLayout userRole={UserRole.RECRUITER} userName="Sarah Recruteuse">
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Rapports d'entretien IA</h1>
              <p className="mt-1 text-sm text-gray-500">
                Consultez et analysez les rapports d'entretien générés par notre IA.
              </p>
            </div>
          </div>

          {/* Filtres */}
          <div className="bg-white shadow-sm rounded-lg p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Recherche */}
              <div className="lg:col-span-2">
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                  Rechercher
                </label>
                <Input
                  id="search"
                  type="text"
                  placeholder="Nom du candidat ou poste"
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
              </div>

              {/* Filtre par score */}
              <div>
                <label htmlFor="score-filter" className="block text-sm font-medium text-gray-700 mb-1">
                  Score
                </label>
                <Select
                  id="score-filter"
                  value={scoreFilter}
                  onChange={handleScoreFilterChange}
                >
                  <option value="all">Tous les scores</option>
                  <option value="excellent">Excellent (90+)</option>
                  <option value="good">Bon (80-89)</option>
                  <option value="average">Moyen (70-79)</option>
                  <option value="poor">Faible (&lt;70)</option>
                </Select>
              </div>

              {/* Filtre par statut */}
              <div>
                <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-1">
                  Recommandation
                </label>
                <Select
                  id="status-filter"
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                >
                  <option value="all">Tous les statuts</option>
                  <option value="positive">Recommandé</option>
                  <option value="neutral">À considérer</option>
                  <option value="negative">Non recommandé</option>
                </Select>
              </div>

              {/* Bouton de réinitialisation */}
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="w-full px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Réinitialiser
                </button>
              </div>
            </div>

            {/* Options de tri */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-end space-y-2 sm:space-y-0 sm:space-x-4">
              <div className="flex items-center space-x-2">
                <label htmlFor="sort-by" className="text-sm text-gray-500">
                  Trier par:
                </label>
                <Select
                  id="sort-by"
                  value={sortBy}
                  onChange={handleSortByChange}
                  className="w-40"
                >
                  <option value="date">Date</option>
                  <option value="name">Nom</option>
                  <option value="score">Score</option>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <label htmlFor="sort-order" className="text-sm text-gray-500">
                  Ordre:
                </label>
                <Select
                  id="sort-order"
                  value={sortOrder}
                  onChange={handleSortOrderChange}
                  className="w-40"
                >
                  <option value="desc">Décroissant</option>
                  <option value="asc">Croissant</option>
                </Select>
              </div>
            </div>
          </div>

          {/* Affichage des rapports */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : sortedReports.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedReports.map((report) => (
                <Link key={report.id} href={`/recruteur/rapports/${report.id}`}>
                  <Card className="h-full hover:shadow-md transition-shadow duration-200 cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900 truncate">{report.candidateName}</h3>
                          <p className="text-sm text-gray-500">{report.jobTitle}</p>
                        </div>
                        <Badge variant={getStatusBadgeVariant(report.status)}>
                          {getStatusText(report.status)}
                        </Badge>
                      </div>
                      
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-gray-500">Score global</span>
                          <span className={`text-sm font-medium ${getScoreColorClass(report.interviewScore)}`}>
                            {report.interviewScore}/100
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${report.interviewScore >= 90 ? 'bg-green-600' : report.interviewScore >= 80 ? 'bg-blue-600' : report.interviewScore >= 70 ? 'bg-yellow-600' : report.interviewScore >= 60 ? 'bg-orange-600' : 'bg-red-600'}`}
                            style={{ width: `${report.interviewScore}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Compétences clés</h4>
                        <div className="flex flex-wrap gap-1">
                          {report.skills.slice(0, 3).map((skill, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                              {skill.name}
                            </span>
                          ))}
                          {report.skills.length > 3 && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                              +{report.skills.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-500">
                        Entretien réalisé le {formatDate(report.interviewDate)}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-white shadow-sm rounded-lg p-8 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun rapport trouvé</h3>
              <p className="mt-1 text-gray-500">Aucun rapport ne correspond à vos critères de recherche.</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}