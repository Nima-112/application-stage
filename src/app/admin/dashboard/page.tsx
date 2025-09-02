'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { UserRole } from '@/types';

export default function AdminDashboard() {
  // États pour stocker les statistiques
  const [stats, setStats] = useState({
    totalRecruiters: 0,
    activeRecruiters: 0,
    totalCandidates: 0,
    activeCandidates: 0,
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    pendingApplications: 0,
    interviewsScheduled: 0,
    interviewsCompleted: 0,
  });

  // Type pour les recruteurs récemment actifs
  type Recruiter = {
    id: string;
    name: string;
    company: string;
    lastActive: string;
    jobsPosted: number;
    activeJobs: number;
  };

  // Type pour les offres d'emploi récentes
  type Job = {
    id: string;
    title: string;
    company: string;
    location: string;
    postedDate: string;
    applications: number;
    status: string;
  };

  // État pour les recruteurs récemment actifs
  const [recentRecruiters, setRecentRecruiters] = useState<Recruiter[]>([]);
  
  // État pour les offres d'emploi récentes
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);

  // Simuler le chargement des données depuis une API
  useEffect(() => {
    // Dans une application réelle, cela serait un appel API
    setTimeout(() => {
      // Données simulées pour les statistiques
      setStats({
        totalRecruiters: 24,
        activeRecruiters: 18,
        totalCandidates: 342,
        activeCandidates: 215,
        totalJobs: 47,
        activeJobs: 32,
        totalApplications: 528,
        pendingApplications: 87,
        interviewsScheduled: 42,
        interviewsCompleted: 36,
      });

      // Données simulées pour les recruteurs récemment actifs
      setRecentRecruiters([
        { id: '1', name: 'Karim Benzema', company: 'TechRecruit', lastActive: '2023-06-20T14:30:00', jobsPosted: 8, activeJobs: 5 },
        { id: '2', name: 'Fatima Zahra', company: 'DataSoft', lastActive: '2023-06-20T10:15:00', jobsPosted: 12, activeJobs: 7 },
        { id: '3', name: 'Mohammed Alami', company: 'WebSolutions', lastActive: '2023-06-19T16:45:00', jobsPosted: 5, activeJobs: 3 },
        { id: '4', name: 'Leila Kadiri', company: 'InnovTech', lastActive: '2023-06-19T09:20:00', jobsPosted: 10, activeJobs: 6 },
      ]);

      // Données simulées pour les offres d'emploi récentes
      setRecentJobs([
        { id: '101', title: 'Développeur Full Stack', company: 'TechRecruit', location: 'Casablanca', postedDate: '2023-06-18T08:30:00', applications: 24, status: 'active' },
        { id: '102', title: 'UX Designer', company: 'DataSoft', location: 'Rabat', postedDate: '2023-06-17T14:45:00', applications: 18, status: 'active' },
        { id: '103', title: 'Data Scientist', company: 'WebSolutions', location: 'Marrakech', postedDate: '2023-06-16T11:20:00', applications: 32, status: 'active' },
        { id: '104', title: 'DevOps Engineer', company: 'InnovTech', location: 'Tanger', postedDate: '2023-06-15T09:10:00', applications: 15, status: 'active' },
      ]);
    }, 1000); // Simuler un délai de chargement
  }, []);

  // Fonction pour formater les dates
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour formater l'heure
  const formatTime = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleTimeString('fr-FR', options);
  };

  return (
    <MainLayout userRole={UserRole.ADMIN} userName="Admin Système">
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">Tableau de bord administrateur</h1>
          
          {/* Cartes de statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Carte des recruteurs */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Recruteurs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalRecruiters}</p>
                    <p className="text-sm text-gray-500">Total des recruteurs</p>
                  </div>
                  <div className="bg-primary-100 p-3 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <Badge variant="success" className="mr-2">{stats.activeRecruiters} actifs</Badge>
                  <span className="text-xs text-gray-500">{Math.round((stats.activeRecruiters / stats.totalRecruiters) * 100)}% d'activité</span>
                </div>
                <div className="mt-4">
                  <Link href="/admin/recruteurs" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                    Voir tous les recruteurs →
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Carte des candidats */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Candidats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalCandidates}</p>
                    <p className="text-sm text-gray-500">Total des candidats</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <Badge variant="info" className="mr-2">{stats.activeCandidates} actifs</Badge>
                  <span className="text-xs text-gray-500">{Math.round((stats.activeCandidates / stats.totalCandidates) * 100)}% d'activité</span>
                </div>
                <div className="mt-4">
                  <Link href="/admin/candidats" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                    Voir tous les candidats →
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Carte des offres d'emploi */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Offres d'emploi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalJobs}</p>
                    <p className="text-sm text-gray-500">Total des offres</p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <Badge variant="success" className="mr-2">{stats.activeJobs} actives</Badge>
                  <span className="text-xs text-gray-500">{Math.round((stats.activeJobs / stats.totalJobs) * 100)}% d'activité</span>
                </div>
                <div className="mt-4">
                  <Link href="/admin/offres" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                    Voir toutes les offres →
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Carte des candidatures */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Candidatures</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalApplications}</p>
                    <p className="text-sm text-gray-500">Total des candidatures</p>
                  </div>
                  <div className="bg-purple-100 p-3 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center space-x-2">
                  <Badge variant="warning" className="mr-2">{stats.pendingApplications} en attente</Badge>
                  <Badge variant="info">{stats.interviewsScheduled} entretiens prévus</Badge>
                </div>
                <div className="mt-4">
                  <Link href="/admin/candidats" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                    Voir toutes les candidatures →
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recruteurs récemment actifs */}
            <Card>
              <CardHeader>
                <CardTitle>Recruteurs récemment actifs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recruteur</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dernière activité</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Offres</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {recentRecruiters.map((recruiter) => (
                        <tr key={recruiter.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                                <span className="text-gray-500 font-medium">{recruiter.name.charAt(0)}</span>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{recruiter.name}</div>
                                <div className="text-sm text-gray-500">{recruiter.company}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{formatDate(recruiter.lastActive)}</div>
                            <div className="text-sm text-gray-500">{formatTime(recruiter.lastActive)}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div className="flex items-center space-x-2">
                              <Badge variant="success">{recruiter.activeJobs} actives</Badge>
                              <span className="text-gray-500">{recruiter.jobsPosted} total</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 text-center">
                  <Link href="/admin/recruteurs" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                    Voir tous les recruteurs
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Offres d'emploi récentes */}
            <Card>
              <CardHeader>
                <CardTitle>Offres d'emploi récentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Poste</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidatures</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {recentJobs.map((job) => (
                        <tr key={job.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{job.title}</div>
                            <div className="text-sm text-gray-500">{job.company}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{formatDate(job.postedDate)}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-2">
                              <Badge variant="info">{job.applications}</Badge>
                              <Badge variant={job.status === 'active' ? 'success' : 'warning'}>
                                {job.status === 'active' ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 text-center">
                  <Link href="/admin/offres" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                    Voir toutes les offres
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}