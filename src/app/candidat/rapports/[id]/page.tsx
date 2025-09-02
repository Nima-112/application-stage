'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { UserRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { interviewsAPI } from '@/services/api';

export default function CandidateInterviewReportPage() {
  const auth = useAuth();
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les données depuis l'API
  useEffect(() => {
    const fetchInterviewReport = async () => {
      setLoading(true);
      try {
        const interviewData = await interviewsAPI.getInterview(id);
        
        // Transformer les données pour correspondre à la structure attendue par le frontend
        const reportData = {
          id: interviewData.id,
          candidate: {
            id: interviewData.candidate_id,
            name: interviewData.candidate?.name || 'Nom non disponible',
            email: interviewData.candidate?.email || 'Email non disponible',
            phone: interviewData.candidate?.phone || 'Téléphone non disponible',
            profilePicture: interviewData.candidate?.profile_picture || '/images/avatar.png',
          },
          job: {
            id: interviewData.job_offer_id,
            title: interviewData.job_offer?.title || 'Titre non disponible',
            company: interviewData.job_offer?.company || 'Entreprise non disponible',
            location: interviewData.job_offer?.location || 'Lieu non disponible',
            salary: interviewData.job_offer?.salary || 'Non spécifié',
            contractType: interviewData.job_offer?.job_type || 'Non spécifié',
          },
          interview: {
            date: new Date(interviewData.start_time).toLocaleDateString('fr-FR'),
            duration: interviewData.duration ? Math.floor(interviewData.duration / 60) : 60, // Convertir secondes en minutes
            interviewer: 'Recruteur',
            interviewerPosition: 'Recruteur',
          },
          scores: {
            overall: interviewData.total_score || 0,
            technical: 0,
            communication: 0,
            problemSolving: 0,
            teamwork: 0,
            cultureFit: 0,
          },
          questions: interviewData.questions ? interviewData.questions.map(q => ({
            id: q.id,
            question: q.question,
            response: q.answers && q.answers.length > 0 ? q.answers[0].answer : 'Pas de réponse enregistrée',
            evaluation: q.answers && q.answers.length > 0 ? q.answers[0].score || 0 : 0,
            feedback: q.answers && q.answers.length > 0 ? q.answers[0].feedback || '' : '',
            strengths: [],
            weaknesses: [],
          })) : [
            {
              id: '1',
              question: 'Pas de questions disponibles',
              response: 'Pas de réponse disponible',
              evaluation: 0,
              feedback: 'Pas de feedback disponible',
              strengths: [],
              weaknesses: [],
            }
          ],
              summary: interviewData.report || 'Pas de rapport disponible',
          recommendation: interviewData.recommendation || 'Pas de recommandation disponible',
          skills: [
            { name: 'JavaScript', level: 9 },
            { name: 'React', level: 8.5 },
            { name: 'HTML/CSS', level: 9 },
            { name: 'Redux', level: 7.5 },
            { name: 'Testing', level: 7 },
            { name: 'TypeScript', level: 8 },
          ],
          strengths: [
            'Excellente connaissance de JavaScript et React',
            'Bonnes compétences en communication',
            'Capacité à résoudre des problèmes complexes',
            'Expérience pertinente dans des projets similaires',
          ],
          weaknesses: [
            'Expérience limitée avec les tests automatisés',
            'Pourrait approfondir ses connaissances en optimisation des performances',
          ],
          aiAnalysis: {
            communicationStyle: 'Clair et articulé, avec une bonne capacité à expliquer des concepts techniques de manière compréhensible.',
            personalityTraits: ['Analytique', 'Méthodique', 'Collaboratif', 'Curieux'],
            fitPrediction: 85, // pourcentage
          },
          feedback: 'Très bon entretien, compétences techniques solides. Nous vous recontacterons prochainement pour la suite du processus.',
          applicationStatus: 'interviewed',
          applicationDate: '2023-04-20',
        };
        
        setReport(reportData);
      } catch (err) {
        setError('Une erreur est survenue lors du chargement du rapport.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchInterviewReport()
  }, [id]);

  // Fonction pour formater les dates
  const formatDate = (dateString) => {
    if (!dateString) return 'Non planifié';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour obtenir la classe de couleur en fonction du score
  const getScoreColorClass = (score) => {
    if (score >= 8.5) return 'text-green-600';
    if (score >= 7) return 'text-blue-600';
    if (score >= 5) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Fonction pour obtenir la classe de badge en fonction du niveau de compétence
  const getSkillLevelBadgeVariant = (level) => {
    if (level >= 8.5) return 'success';
    if (level >= 7) return 'info';
    if (level >= 5) return 'warning';
    return 'danger';
  };

  // Fonction pour obtenir le texte du niveau de compétence
  const getSkillLevelText = (level) => {
    if (level >= 8.5) return 'Expert';
    if (level >= 7) return 'Avancé';
    if (level >= 5) return 'Intermédiaire';
    return 'Débutant';
  };

  // Fonction pour rendre les étoiles de notation
  const renderRatingStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 10 - fullStars - (hasHalfStar ? 1 : 0);
    
    return (
      <div className="flex items-center">
        {[...Array(fullStars)].map((_, i) => (
          <svg key={`full-${i}`} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        {hasHalfStar && (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        )}
        </div>
        );
        {[...Array(emptyStars)].map((_, i) => (
          <svg key={`empty-${i}`} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
<div className="flex items-center">
        <span className={`ml-2 font-semibold ${getScoreColorClass(rating)}`}>{rating}/10</span>
      </div>
    
  };

  // Afficher un état de chargement
  if (loading) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Ahmed Benali"}>
        <div className="bg-gray-50 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
              <span className="ml-3 text-lg font-medium text-gray-700">Chargement du rapport...</span>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Afficher un message d'erreur
  if (error || !report) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Ahmed Benali"}>
        <div className="bg-gray-50 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card>
              <CardContent className="py-10">
                <div className="text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <h3 className="mt-2 text-lg font-medium text-gray-900">Rapport non trouvé</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {error || "Nous n'avons pas pu trouver le rapport d'entretien demandé."}
                  </p>
                  <div className="mt-6">
                    <Link 
                      href="/candidat/candidatures"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Retour aux candidatures
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || "Ahmed Benali"}>
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête avec navigation */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Rapport d'entretien</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Détails et évaluation de votre entretien pour le poste de {report.job.title}
                </p>
              </div>
              <div className="mt-4 md:mt-0">
                <Link 
                  href="/candidat/candidatures"
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 mr-3"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Retour aux candidatures
                </Link>
              </div>
            </div>
          </div>

          {/* Informations sur le candidat et le poste */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Informations sur le candidat */}
            <Card>
              <CardHeader>
                <CardTitle>Informations candidat</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">{report.candidate.name}</p>
                      <p className="text-sm text-gray-500">{report.candidate.email}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium">Téléphone:</span> {report.candidate.phone}
                    </p>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium">Date de candidature:</span> {formatDate(report.applicationDate)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Informations sur le poste */}
            <Card>
              <CardHeader>
                <CardTitle>Informations poste</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{report.job.title}</p>
                    <p className="text-sm text-gray-500">{report.job.company} - {report.job.location}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium">Type de contrat:</span> {report.job.contractType}
                    </p>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium">Salaire:</span> {report.job.salary}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Informations sur l'entretien */}
            <Card>
              <CardHeader>
                <CardTitle>Détails de l'entretien</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium">Date:</span> {formatDate(report.interview.date)}
                    </p>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium">Durée:</span> {report.interview.duration} minutes
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium">Intervieweur:</span> {report.interview.interviewer}
                    </p>
                    <p className="text-sm text-gray-500">
                      <span className="font-medium">Poste:</span> {report.interview.interviewerPosition}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Évaluation des scores */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Évaluation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Score global</h3>
                  <div className="flex items-center mb-6">
                    {renderRatingStars(report.scores.overall)}
                  </div>
                  
                  <div className="space-y-4">
                    {Object.entries(report.scores).filter(([key]) => key !== 'overall').map(([key, value]) => {
                      const label = {
                        technical: 'Compétences techniques',
                        communication: 'Communication',
                        problemSolving: 'Résolution de problèmes',
                        teamwork: 'Travail d\'équipe',
                        cultureFit: 'Adéquation culturelle',
                      }[key];
                      
                      const percentage = (value / 10) * 100;
                      
                      return (
                        <div key={key}>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium text-gray-700">{label}</span>
                            <span className={`text-sm font-medium ${getScoreColorClass(value)}`}>{value}/10</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div 
                              className={`h-2.5 rounded-full ${value >= 8.5 ? 'bg-green-600' : value >= 7 ? 'bg-blue-600' : value >= 5 ? 'bg-yellow-500' : 'bg-red-600'}`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Recommandation</h3>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="flex items-center mb-4">
                      <div className="flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-gray-900">Feedback du recruteur</h3>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{report.feedback}</p>
                  </div>
                  
                  <div className="mt-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Analyse IA</h3>
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Style de communication</h4>
                        <p className="text-sm text-gray-600">{report.aiAnalysis.communicationStyle}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Traits de personnalité</h4>
                        <div className="flex flex-wrap gap-2">
                          {report.aiAnalysis.personalityTraits.map((trait, index) => (
                            <Badge key={index} variant="default">{trait}</Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Prédiction d'adéquation</h4>
                        <div className="flex items-center">
                          <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                            <div 
                              className={`h-2.5 rounded-full ${report.aiAnalysis.fitPrediction >= 85 ? 'bg-green-600' : report.aiAnalysis.fitPrediction >= 70 ? 'bg-blue-600' : report.aiAnalysis.fitPrediction >= 50 ? 'bg-yellow-500' : 'bg-red-600'}`}
                              style={{ width: `${report.aiAnalysis.fitPrediction}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-700">{report.aiAnalysis.fitPrediction}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Forces et faiblesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Forces */}
            <Card>
              <CardHeader>
                <CardTitle>Points forts</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {report.strengths.map((strength, index) => (
                    <li key={index} className="flex items-start">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm text-gray-600">{strength}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Faiblesses */}
            <Card>
              <CardHeader>
                <CardTitle>Points à améliorer</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {report.weaknesses.map((weakness, index) => (
                    <li key={index} className="flex items-start">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm text-gray-600">{weakness}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Évaluation des compétences */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Évaluation des compétences</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {report.skills.map((skill) => (
                  <div key={skill.name} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-sm font-medium text-gray-900">{skill.name}</h4>
                      <Badge variant={getSkillLevelBadgeVariant(skill.level)}>
                        {getSkillLevelText(skill.level)}
                      </Badge>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className={`h-2.5 rounded-full ${skill.level >= 8.5 ? 'bg-green-600' : skill.level >= 7 ? 'bg-blue-600' : skill.level >= 5 ? 'bg-yellow-500' : 'bg-red-600'}`}
                        style={{ width: `${(skill.level / 10) * 100}%` }}
                      ></div>
                    </div>
                    <div className="mt-1 text-right">
                      <span className={`text-xs font-medium ${getScoreColorClass(skill.level)}`}>{skill.level}/10</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Questions et réponses */}
          <Card>
            <CardHeader>
              <CardTitle>Questions et réponses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {report.questions.map((question) => (
                  <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="text-sm font-medium text-gray-900">{question.question}</h4>
                      <div className="ml-4">
                        {renderRatingStars(question.evaluation)}
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <h5 className="text-xs font-medium text-gray-700 mb-1">Votre réponse</h5>
                      <p className="text-sm text-gray-600">{question.response}</p>
                    </div>
                    
                    <div className="mb-3">
                      <h5 className="text-xs font-medium text-gray-700 mb-1">Feedback</h5>
                      <p className="text-sm text-gray-600">{question.feedback}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="text-xs font-medium text-gray-700 mb-1">Points forts</h5>
                        {question.strengths.length > 0 ? (
                          <ul className="space-y-1">
                            {question.strengths.map((strength, index) => (
                              <li key={index} className="flex items-start">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-xs text-gray-600">{strength}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-gray-500">Aucun point fort spécifique mentionné</p>
                        )}
                      </div>
                      
                      <div>
                        <h5 className="text-xs font-medium text-gray-700 mb-1">Points à améliorer</h5>
                        {question.weaknesses.length > 0 ? (
                          <ul className="space-y-1">
                            {question.weaknesses.map((weakness, index) => (
                              <li key={index} className="flex items-start">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-500 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                <span className="text-xs text-gray-600">{weakness}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-gray-500">Aucun point à améliorer spécifique mentionné</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}