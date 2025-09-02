'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { UserRole } from '@/types';

export default function InterviewReportPage() {
  const params = useParams();
  const candidateId = params.id as string;
  
  // État pour stocker les données du rapport
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Simuler le chargement des données depuis une API
  useEffect(() => {
    // Dans une application réelle, cela serait un appel API
    setTimeout(() => {
      // Données simulées pour le rapport d'entretien
      const reportData = {
        id: candidateId,
        candidate: {
          id: candidateId,
          name: 'Ahmed Benjelloun',
          email: 'ahmed.benjelloun@example.com',
          phone: '0623456789',
          photo: '/images/candidates/ahmed-benjelloun.jpg',
        },
        job: {
          id: '102',
          title: 'UX Designer',
          department: 'Design',
          company: 'TechRecruit',
        },
        interview: {
          date: '2023-06-18',
          duration: 45, // minutes
          type: 'AI Virtual Interview',
          completed: true,
        },
        scores: {
          overall: 85,
          technical: 88,
          communication: 90,
          culturalFit: 82,
          problemSolving: 84,
          creativity: 92,
        },
        questionResponses: [
          {
            id: '1',
            question: 'Pouvez-vous décrire votre approche du design centré sur l\'utilisateur ?',
            type: 'text',
            response: 'Ma démarche de design centré sur l\'utilisateur commence toujours par une phase de recherche approfondie pour comprendre les besoins, les objectifs et les contraintes des utilisateurs. J\'utilise diverses méthodes comme les entretiens, les tests d\'utilisabilité et les personas pour recueillir des données qualitatives. Ensuite, j\'analyse ces informations pour identifier les problèmes à résoudre et les opportunités d\'amélioration. Je crée des wireframes et des prototypes que je teste avec des utilisateurs réels pour valider mes hypothèses. Ce processus itératif me permet d\'affiner continuellement le design jusqu\'à ce qu\'il réponde parfaitement aux besoins des utilisateurs tout en atteignant les objectifs commerciaux.',
            evaluation: {
              score: 92,
              feedback: 'Excellente réponse démontrant une compréhension approfondie du processus UX et une approche méthodique.',
              strengths: ['Connaissance approfondie des méthodes de recherche utilisateur', 'Approche itérative claire', 'Équilibre entre besoins utilisateurs et objectifs commerciaux'],
              weaknesses: [],
            },
          },
          {
            id: '2',
            question: 'Comment gérez-vous les retours contradictoires des parties prenantes sur vos designs ?',
            type: 'text',
            response: 'Face à des retours contradictoires, je commence par écouter attentivement toutes les parties prenantes pour comprendre leurs perspectives et préoccupations. J\'essaie d\'identifier les objectifs sous-jacents de chaque feedback. Ensuite, je recentre la discussion sur les données utilisateurs et les objectifs du projet pour prendre des décisions basées sur des faits plutôt que des préférences personnelles. Je présente plusieurs options qui tentent de concilier les différents points de vue, en expliquant clairement les avantages et inconvénients de chaque approche. Si nécessaire, je propose des tests A/B pour valider objectivement quelle solution fonctionne le mieux. Cette approche permet généralement d\'atteindre un consensus tout en maintenant l\'intégrité du design.',
            evaluation: {
              score: 88,
              feedback: 'Bonne approche de résolution de conflits avec un focus sur les données et les objectifs du projet.',
              strengths: ['Diplomatie et écoute active', 'Utilisation de données pour objectiver les décisions'],
              weaknesses: ['Pourrait mentionner des techniques spécifiques de facilitation de consensus'],
            },
          },
          {
            id: '3',
            question: 'Quelle est la différence entre UI et UX design ?',
            type: 'text',
            response: 'L\'UX (User Experience) design se concentre sur l\'expérience globale qu\'un utilisateur a avec un produit, en s\'assurant qu\'elle soit intuitive, efficace et agréable. Cela englobe tous les aspects de l\'interaction de l\'utilisateur avec l\'entreprise, ses services et ses produits. L\'UX designer s\'occupe de la recherche utilisateur, des tests d\'utilisabilité, de l\'architecture de l\'information et des parcours utilisateurs.\n\nL\'UI (User Interface) design, quant à lui, se concentre sur l\'aspect visuel et interactif des interfaces. Il s\'agit de créer des interfaces attrayantes et fonctionnelles en travaillant sur les éléments graphiques, la typographie, les couleurs, les mises en page et les animations. L\'UI designer transforme les wireframes et les structures créées par l\'UX designer en interfaces visuellement engageantes.\n\nBien que distincts, ces deux domaines sont complémentaires et souvent interdépendants. Une excellente UI sans une bonne UX créera un produit beau mais difficile à utiliser, tandis qu\'une excellente UX sans une bonne UI peut rendre un produit fonctionnel mais peu attrayant.',
            evaluation: {
              score: 95,
              feedback: 'Explication complète et nuancée qui montre une excellente compréhension des deux disciplines et de leur relation.',
              strengths: ['Définition claire et précise', 'Bonne explication de la complémentarité', 'Exemples concrets des responsabilités de chaque rôle'],
              weaknesses: [],
            },
          },
          {
            id: '4',
            question: 'Quels outils de design utilisez-vous régulièrement et pourquoi ?',
            type: 'text',
            response: 'J\'utilise principalement Figma comme outil de design principal car il offre d\'excellentes fonctionnalités de collaboration en temps réel, ce qui est essentiel pour travailler efficacement avec les équipes de développement et les autres parties prenantes. Sa structure basée sur le cloud facilite le partage et la gestion des versions.\n\nJ\'utilise également Adobe XD pour certains projets, notamment ceux qui nécessitent une intégration avec d\'autres produits Adobe. Pour le prototypage avancé, j\'utilise parfois Principle ou ProtoPie qui permettent de créer des interactions plus complexes et réalistes.\n\nPour la recherche utilisateur, j\'utilise des outils comme Maze ou UserTesting pour les tests à distance, et Miro pour les ateliers collaboratifs et la cartographie des parcours utilisateurs.\n\nEnfin, j\'utilise régulièrement Zeplin ou les fonctionnalités d\'inspection de Figma pour faciliter la transmission des designs aux développeurs, en fournissant des spécifications précises et des ressources exportables.',
            evaluation: {
              score: 85,
              feedback: 'Bonne connaissance des outils modernes de design avec une compréhension claire de leurs forces respectives.',
              strengths: ['Maîtrise d\'outils variés pour différentes phases du processus de design', 'Conscience de l\'importance de la collaboration'],
              weaknesses: ['Pourrait approfondir davantage les cas d\'usage spécifiques de chaque outil'],
            },
          },
          {
            id: '5',
            question: 'Comment assurez-vous l\'accessibilité dans vos designs ?',
            type: 'text',
            response: 'J\'intègre l\'accessibilité dès le début du processus de design plutôt que de la considérer comme une réflexion après-coup. Concrètement, je m\'assure que mes designs respectent les normes WCAG (Web Content Accessibility Guidelines) en veillant à plusieurs aspects clés :\n\n1. Contraste des couleurs : J\'utilise des outils comme le Colour Contrast Analyzer pour vérifier que le contraste entre le texte et l\'arrière-plan est suffisant (au moins AA, idéalement AAA).\n\n2. Hiérarchie et structure : Je crée une structure de contenu claire avec des titres hiérarchisés appropriés pour faciliter la navigation avec les lecteurs d\'écran.\n\n3. Alternatives textuelles : Je prévois des descriptions alternatives pour toutes les images et icônes significatives.\n\n4. Navigation au clavier : Je m\'assure que toutes les fonctionnalités sont accessibles via le clavier et que l\'ordre de tabulation est logique.\n\n5. Taille des éléments interactifs : Je dimensionne les boutons et zones cliquables suffisamment grands pour les utilisateurs ayant des problèmes de motricité fine.\n\n6. Feedback multimodal : Je conçois des retours d\'information qui ne reposent pas uniquement sur la couleur ou le son.\n\nJe teste régulièrement mes designs avec des outils d\'accessibilité comme les lecteurs d\'écran et, quand c\'est possible, j\'implique des utilisateurs ayant différents types de handicaps dans les tests d\'utilisabilité.',
            evaluation: {
              score: 78,
              feedback: 'Bonne connaissance des principes d\'accessibilité, mais pourrait être plus spécifique sur l\'implémentation technique.',
              strengths: ['Compréhension des normes WCAG', 'Approche proactive de l\'accessibilité'],
              weaknesses: ['Manque de détails sur la collaboration avec les développeurs pour assurer l\'implémentation correcte'],
            },
          },
        ],
        skillAssessment: [
          { skill: 'UX Research', score: 90, level: 'Expert' },
          { skill: 'Wireframing', score: 88, level: 'Expert' },
          { skill: 'Prototyping', score: 85, level: 'Expert' },
          { skill: 'User Testing', score: 82, level: 'Avancé' },
          { skill: 'Visual Design', score: 90, level: 'Expert' },
          { skill: 'Interaction Design', score: 87, level: 'Expert' },
          { skill: 'Information Architecture', score: 80, level: 'Avancé' },
          { skill: 'Accessibility', score: 78, level: 'Intermédiaire' },
          { skill: 'Design Systems', score: 85, level: 'Avancé' },
          { skill: 'Mobile Design', score: 88, level: 'Expert' },
        ],
        strengths: [
          'Excellente maîtrise des outils de design',
          'Bonne compréhension des principes d\'UX',
          'Portfolio impressionnant avec des projets variés',
          'Excellentes compétences en communication',
          'Approche méthodique et centrée sur l\'utilisateur',
          'Forte capacité à justifier ses choix de design',
        ],
        weaknesses: [
          'Expérience limitée avec les équipes de développement',
          'Connaissances techniques en développement front-end à améliorer',
          'Pourrait approfondir ses connaissances en accessibilité',
        ],
        recommendation: {
          decision: 'positive',
          rating: 4, // sur 5
          summary: 'Ahmed a montré une excellente compréhension des principes de design UX et a présenté des solutions créatives aux problèmes posés pendant l\'entretien. Il a une approche centrée sur l\'utilisateur et sait justifier ses choix de design. Il pourrait bénéficier d\'une formation complémentaire sur les aspects techniques du développement front-end pour mieux collaborer avec les équipes de développement.',
          nextSteps: 'Recommandé pour le poste avec un plan de formation pour renforcer ses compétences techniques.',
        },
        aiAnalysis: {
          communicationStyle: 'Ahmed communique de manière claire, structurée et professionnelle. Il utilise un vocabulaire technique approprié tout en restant accessible. Son discours est bien articulé et ses réponses sont complètes sans être excessivement verbeuses. Il fait preuve d\'une bonne écoute et répond précisément aux questions posées.',
          personalityTraits: ['Méthodique', 'Créatif', 'Analytique', 'Collaboratif', 'Orienté solution'],
          fitPrediction: 85, // pourcentage de compatibilité avec la culture d'entreprise et le poste
        },
      };
      
      setReport(reportData);
      setLoading(false);
    }, 1000); // Simuler un délai de chargement
  }, [candidateId]);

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

  // Fonction pour obtenir la classe de couleur en fonction du niveau de compétence
  const getSkillLevelClass = (level: string) => {
    switch (level) {
      case 'Expert':
        return 'bg-green-100 text-green-800';
      case 'Avancé':
        return 'bg-blue-100 text-blue-800';
      case 'Intermédiaire':
        return 'bg-yellow-100 text-yellow-800';
      case 'Débutant':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Fonction pour obtenir la classe de couleur en fonction de la décision de recommandation
  const getRecommendationClass = (decision: string) => {
    switch (decision) {
      case 'positive':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'neutral':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'negative':
        return 'bg-red-50 border-red-200 text-red-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  // Fonction pour générer les étoiles de notation
  const renderRatingStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        // Étoile pleine
        stars.push(
          <svg key={i} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      } else {
        // Étoile vide
        stars.push(
          <svg key={i} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <MainLayout userRole={UserRole.RECRUITER} userName="Sarah Recruteuse">
        <div className="bg-gray-50 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!report) {
    return (
      <MainLayout userRole={UserRole.RECRUITER} userName="Sarah Recruteuse">
        <div className="bg-gray-50 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white shadow-sm rounded-lg p-8 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Rapport non trouvé</h3>
              <p className="mt-1 text-gray-500">Le rapport d'entretien que vous recherchez n'existe pas ou a été supprimé.</p>
              <div className="mt-6">
                <Link href="/recruteur/candidats" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                  Retour à la liste des candidatures
                </Link>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout userRole={UserRole.RECRUITER} userName="Sarah Recruteuse">
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête avec navigation */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Rapport d'entretien IA</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Candidat: {report.candidate.name} | Poste: {report.job.title}
                </p>
              </div>
              <div className="mt-4 md:mt-0 flex flex-wrap gap-3">
                <Link 
                  href="/recruteur/candidats"
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Retour aux candidatures
                </Link>
                <Link 
                  href={`/recruteur/candidats/${report.candidate.id}`}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Profil du candidat
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Colonne de gauche - Informations du candidat et résumé */}
            <div className="lg:col-span-1 space-y-6">
              {/* Carte d'informations du candidat */}
              <Card>
                <CardHeader>
                  <CardTitle>Informations du candidat</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center mb-6">
                    <div className="h-16 w-16 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                      {report.candidate.photo ? (
                        <img 
                          src={report.candidate.photo} 
                          alt={report.candidate.name} 
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      )}
                    </div>
                    <div className="ml-4">
                      <h2 className="text-lg font-medium text-gray-900">{report.candidate.name}</h2>
                      <p className="text-sm text-gray-500">{report.job.title}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Email</h3>
                      <p className="mt-1 text-sm text-gray-900">{report.candidate.email}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Téléphone</h3>
                      <p className="mt-1 text-sm text-gray-900">{report.candidate.phone}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Poste</h3>
                      <p className="mt-1 text-sm text-gray-900">{report.job.title}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Département</h3>
                      <p className="mt-1 text-sm text-gray-900">{report.job.department}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Date d'entretien</h3>
                      <p className="mt-1 text-sm text-gray-900">{formatDate(report.interview.date)}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Durée</h3>
                      <p className="mt-1 text-sm text-gray-900">{report.interview.duration} minutes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Carte des scores */}
              <Card>
                <CardHeader>
                  <CardTitle>Scores d'évaluation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Score global</span>
                      <span className={`text-lg font-bold ${getScoreColorClass(report.scores.overall)}`}>
                        {report.scores.overall}/100
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className={`h-2.5 rounded-full ${report.scores.overall >= 90 ? 'bg-green-600' : report.scores.overall >= 80 ? 'bg-blue-600' : report.scores.overall >= 70 ? 'bg-yellow-600' : report.scores.overall >= 60 ? 'bg-orange-600' : 'bg-red-600'}`}
                        style={{ width: `${report.scores.overall}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {Object.entries(report.scores).filter(([key]) => key !== 'overall').map(([key, value]) => (
                      <div key={key}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-gray-700">
                            {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                          </span>
                          <span className={`text-sm font-medium ${getScoreColorClass(value as number)}`}>
                            {value}/100
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full ${(value as number) >= 90 ? 'bg-green-600' : (value as number) >= 80 ? 'bg-blue-600' : (value as number) >= 70 ? 'bg-yellow-600' : (value as number) >= 60 ? 'bg-orange-600' : 'bg-red-600'}`}
                            style={{ width: `${value}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Carte de recommandation */}
              <Card>
                <CardHeader>
                  <CardTitle>Recommandation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`p-4 border rounded-md ${getRecommendationClass(report.recommendation.decision)}`}>
                    <div className="flex items-center mb-3">
                      <div className="flex">
                        {renderRatingStars(report.recommendation.rating)}
                      </div>
                      <span className="ml-2 text-sm text-gray-600">{report.recommendation.rating}/5</span>
                    </div>
                    <p className="text-sm mb-4">{report.recommendation.summary}</p>
                    <div className="text-sm font-medium">
                      Prochaines étapes:
                      <p className="font-normal mt-1">{report.recommendation.nextSteps}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Colonne centrale et droite - Réponses aux questions, compétences, forces/faiblesses */}
            <div className="lg:col-span-2 space-y-6">
              {/* Carte d'analyse IA */}
              <Card>
                <CardHeader>
                  <CardTitle>Analyse IA du candidat</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Style de communication</h3>
                      <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-md">{report.aiAnalysis.communicationStyle}</p>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Traits de personnalité identifiés</h3>
                      <div className="flex flex-wrap gap-2">
                        {report.aiAnalysis.personalityTraits.map((trait: string, index: number) => (
                          <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {trait}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Prédiction d'adéquation</h3>
                      <div className="flex items-center">
                        <div className="flex-1 mr-4">
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div 
                              className={`h-2.5 rounded-full ${report.aiAnalysis.fitPrediction >= 90 ? 'bg-green-600' : report.aiAnalysis.fitPrediction >= 80 ? 'bg-blue-600' : report.aiAnalysis.fitPrediction >= 70 ? 'bg-yellow-600' : report.aiAnalysis.fitPrediction >= 60 ? 'bg-orange-600' : 'bg-red-600'}`}
                              style={{ width: `${report.aiAnalysis.fitPrediction}%` }}
                            ></div>
                          </div>
                        </div>
                        <span className={`text-sm font-bold ${getScoreColorClass(report.aiAnalysis.fitPrediction)}`}>
                          {report.aiAnalysis.fitPrediction}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Compatibilité avec la culture d'entreprise et le poste</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Carte des forces et faiblesses */}
              <Card>
                <CardHeader>
                  <CardTitle>Forces et points à améliorer</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Forces</h3>
                      <ul className="space-y-2">
                        {report.strengths.map((strength: string, index: number) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            {strength}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Points à améliorer</h3>
                      <ul className="space-y-2">
                        {report.weaknesses.map((weakness: string, index: number) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-500 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            {weakness}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Carte d'évaluation des compétences */}
              <Card>
                <CardHeader>
                  <CardTitle>Évaluation des compétences</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {report.skillAssessment.map((skill: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-md">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-gray-900">{skill.skill}</span>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getSkillLevelClass(skill.level)}`}>
                            {skill.level}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full ${skill.score >= 90 ? 'bg-green-600' : skill.score >= 80 ? 'bg-blue-600' : skill.score >= 70 ? 'bg-yellow-600' : skill.score >= 60 ? 'bg-orange-600' : 'bg-red-600'}`}
                            style={{ width: `${skill.score}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-end mt-1">
                          <span className="text-xs text-gray-500">{skill.score}/100</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Carte des réponses aux questions */}
              <Card>
                <CardHeader>
                  <CardTitle>Réponses aux questions d'entretien</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-8">
                    {report.questionResponses.map((item: any) => (
                      <div key={item.id} className="pb-6 border-b border-gray-200 last:border-b-0 last:pb-0">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-sm font-medium text-gray-900">{item.question}</h3>
                          <Badge variant={item.evaluation.score >= 90 ? 'success' : item.evaluation.score >= 80 ? 'info' : item.evaluation.score >= 70 ? 'warning' : 'destructive'}>
                            {item.evaluation.score}/100
                          </Badge>
                        </div>
                        
                        <div className="bg-gray-50 p-3 rounded-md mb-3">
                          <p className="text-sm text-gray-700 whitespace-pre-line">{item.response}</p>
                        </div>
                        
                        <div className="bg-blue-50 p-3 rounded-md mb-3">
                          <p className="text-sm text-blue-700">{item.evaluation.feedback}</p>
                        </div>
                        
                        {item.evaluation.strengths.length > 0 && (
                          <div className="mt-2">
                            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Points forts</h4>
                            <ul className="space-y-1">
                              {item.evaluation.strengths.map((strength: string, index: number) => (
                                <li key={index} className="text-xs text-gray-600 flex items-start">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500 mr-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                  {strength}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {item.evaluation.weaknesses.length > 0 && (
                          <div className="mt-2">
                            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Points à améliorer</h4>
                            <ul className="space-y-1">
                              {item.evaluation.weaknesses.map((weakness: string, index: number) => (
                                <li key={index} className="text-xs text-gray-600 flex items-start">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-500 mr-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                  </svg>
                                  {weakness}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}