'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';

export default function JobOfferDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [isApplying, setIsApplying] = useState(false);
  // Utiliser le contexte d'authentification
  const { isAuthenticated, userRole } = useAuth();

  // Données simulées pour l'offre d'emploi
  // Dans une application réelle, ces données seraient récupérées depuis une API
  const jobOffer = {
    id: id,
    title: 'Développeur Full Stack',
    company: 'TechCorp',
    companyDescription: 'TechCorp est une entreprise leader dans le développement de solutions technologiques innovantes. Fondée en 2010, notre mission est de créer des produits qui transforment la façon dont les entreprises opèrent dans l\'ère numérique.',
    location: 'Casablanca, Maroc',
    type: 'Temps plein',
    category: 'Développement',
    salary: '15 000 - 20 000 MAD',
    experience: '3-5 ans',
    description: 'Nous recherchons un développeur Full Stack expérimenté pour rejoindre notre équipe dynamique. Vous serez responsable du développement et de la maintenance de nos applications web, en travaillant sur toutes les couches de l\'application, de la base de données à l\'interface utilisateur.',
    responsibilities: [
      'Développer et maintenir des applications web performantes et évolutives',
      'Collaborer avec les designers UX/UI pour implémenter des interfaces utilisateur intuitives',
      'Participer à la conception technique et à l\'architecture des applications',
      'Optimiser les applications pour une performance et une scalabilité maximales',
      'Mettre en œuvre les meilleures pratiques de sécurité',
      'Participer aux revues de code et au mentorat des développeurs juniors',
    ],
    requirements: [
      'Expérience de 3 à 5 ans en développement web avec React et Node.js',
      'Solide connaissance des bases de données SQL et NoSQL',
      'Expérience avec les API RESTful et GraphQL',
      'Bonne compréhension des principes de conception responsive',
      'Connaissance des outils de contrôle de version (Git)',
      'Expérience avec les méthodologies Agile/Scrum',
      'Capacité à résoudre des problèmes complexes de manière indépendante',
      'Excellentes compétences en communication et en travail d\'équipe',
    ],
    benefits: [
      'Salaire compétitif et primes de performance',
      'Assurance maladie complète',
      'Horaires de travail flexibles',
      'Possibilité de télétravail partiel',
      'Formation continue et développement professionnel',
      'Environnement de travail moderne et collaboratif',
      'Événements d\'équipe réguliers',
    ],
    postedDate: '2023-05-15',
    applicationDeadline: '2023-06-15',
  };

  // Fonction pour calculer le nombre de jours depuis la publication
  const getDaysSincePosted = (dateString: string) => {
    const postedDate = new Date(dateString);
    const currentDate = new Date();
    const diffTime = Math.abs(currentDate.getTime() - postedDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Fonction pour calculer le nombre de jours restants avant la date limite
  const getDaysUntilDeadline = (dateString: string) => {
    const deadlineDate = new Date(dateString);
    const currentDate = new Date();
    const diffTime = deadlineDate.getTime() - currentDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const daysSincePosted = getDaysSincePosted(jobOffer.postedDate);
  const daysUntilDeadline = getDaysUntilDeadline(jobOffer.applicationDeadline);

  const handleApply = () => {
    setIsApplying(true);
    
    // Simuler un délai pour l'action
    setTimeout(() => {
      setIsApplying(false);
      
      // Rediriger directement vers la page de candidature sans vérifier l'authentification
      console.log('Redirection vers le formulaire de candidature');
      // Correction de l'URL pour utiliser candidat au lieu de condidat
      router.push(`/candidat/entretien`);
    }, 1000);
  };

  return (
    <MainLayout>
      <div className="bg-gray-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="flex mb-8" aria-label="Breadcrumb">
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
              <li className="inline-flex items-center">
                <Link href="/" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-primary-600">
                  <svg className="w-3 h-3 mr-2.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                    <path d="m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L2 10.414V18a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h3a2 2 0 0 0 2-2v-7.586l.293.293a1 1 0 0 0 1.414-1.414Z"/>
                  </svg>
                  Accueil
                </Link>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                  </svg>
                  <Link href="/offres" className="ml-1 text-sm font-medium text-gray-700 hover:text-primary-600 md:ml-2">
                    Offres d'emploi
                  </Link>
                </div>
              </li>
              <li aria-current="page">
                <div className="flex items-center">
                  <svg className="w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                  </svg>
                  <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">{jobOffer.title}</span>
                </div>
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Colonne principale */}
            <div className="lg:col-span-2 space-y-8">
              {/* En-tête de l'offre */}
              <div className="bg-white rounded-lg shadow-sm p-8">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{jobOffer.title}</h1>
                    <p className="text-xl text-gray-600 mb-4">{jobOffer.company}</p>
                    <div className="flex flex-wrap gap-2 mb-6">
                      <Badge variant="secondary">{jobOffer.category}</Badge>
                      <Badge variant="outline">{jobOffer.type}</Badge>
                      <Badge variant="outline">{jobOffer.experience}</Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                        </svg>
                        <span>{jobOffer.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Publié il y a {daysSincePosted} jour{daysSincePosted > 1 ? 's' : ''}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{jobOffer.salary}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                        </svg>
                        <span>Date limite: {new Date(jobOffer.applicationDeadline).toLocaleDateString('fr-FR')} ({daysUntilDeadline} jour{daysUntilDeadline > 1 ? 's' : ''} restant{daysUntilDeadline > 1 ? 's' : ''})</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description de l'entreprise */}
              <div className="bg-white rounded-lg shadow-sm p-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">À propos de {jobOffer.company}</h2>
                <p className="text-gray-700 mb-4">{jobOffer.companyDescription}</p>
              </div>

              {/* Description du poste */}
              <div className="bg-white rounded-lg shadow-sm p-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Description du poste</h2>
                <p className="text-gray-700 mb-6">{jobOffer.description}</p>
                
                <h3 className="text-lg font-medium text-gray-900 mb-3">Responsabilités</h3>
                <ul className="list-disc pl-5 mb-6 space-y-2 text-gray-700">
                  {jobOffer.responsibilities.map((responsibility, index) => (
                    <li key={index}>{responsibility}</li>
                  ))}
                </ul>
                
                <h3 className="text-lg font-medium text-gray-900 mb-3">Exigences</h3>
                <ul className="list-disc pl-5 mb-6 space-y-2 text-gray-700">
                  {jobOffer.requirements.map((requirement, index) => (
                    <li key={index}>{requirement}</li>
                  ))}
                </ul>
                
                <h3 className="text-lg font-medium text-gray-900 mb-3">Avantages</h3>
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                  {jobOffer.benefits.map((benefit, index) => (
                    <li key={index}>{benefit}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Barre latérale */}
            <div className="space-y-8">
              {/* Carte de candidature */}
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Postuler à cette offre</h2>
                <p className="text-gray-700 mb-6">
                  Intéressé(e) par ce poste ? Postulez maintenant et passez un entretien avec notre agent IA pour évaluer vos compétences.
                </p>
                <Button 
                  className="w-full mb-4" 
                  onClick={handleApply}
                  isLoading={isApplying}
                >
                  Postuler maintenant
                </Button>
                {!isAuthenticated && (
                  <p className="text-sm text-blue-900 text-center">
                    ou <Link href="/auth/login" className="text-primary-600 hover:underline">connectez-vous</Link> si vous avez déjà un compte
                  </p>
                )}
              </div>

              {/* Partager l'offre */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Partager cette offre</h2>
                <div className="flex space-x-4 justify-center">
                  <button className="text-blue-600 hover:text-blue-800">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button className="text-blue-400 hover:text-blue-600">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                    </svg>
                  </button>
                  <button className="text-blue-700 hover:text-blue-900">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button className="text-gray-600 hover:text-gray-800">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Offres similaires */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Offres similaires</h2>
                <div className="space-y-4">
                  <div className="border-b border-gray-200 pb-4">
                    <h3 className="text-base font-medium text-gray-900 hover:text-primary-600">
                      <Link href="/offres/2">Développeur Frontend React</Link>
                    </h3>
                    <p className="text-sm text-gray-600">WebSolutions - Rabat</p>
                  </div>
                  <div className="border-b border-gray-200 pb-4">
                    <h3 className="text-base font-medium text-gray-900 hover:text-primary-600">
                      <Link href="/offres/3">Développeur Backend Node.js</Link>
                    </h3>
                    <p className="text-sm text-gray-600">TechInnovate - Casablanca</p>
                  </div>
                  <div>
                    <h3 className="text-base font-medium text-gray-900 hover:text-primary-600">
                      <Link href="/offres/4">Ingénieur DevOps</Link>
                    </h3>
                    <p className="text-sm text-gray-600">CloudTech - Casablanca</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}