'use client';

import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import axios from 'axios';

export default function OffresPage() {
  // États pour les offres d'emploi et le chargement
  const [jobOffers, setJobOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  // Charger les données depuis l'API sans authentification
  useEffect(() => {
    const fetchJobOffers = async () => {
      try {
        setLoading(true);
        // Utiliser axios directement sans passer par le service API qui inclut le token d'authentification
        const response = await axios.get('http://localhost:8000/api/v1/job-offers/?skip=0&limit=100&status=OPEN', {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          timeout: 15000
        });
        
        // Transformer les données pour correspondre à la structure attendue par le frontend
        const jobOffersData = Array.isArray(response.data) ? response.data.map(offer => ({
          id: offer.id,
          title: offer.title,
          company: offer.company,
          location: offer.location,
          type: offer.job_type || 'Temps plein',
          category: 'Développement', // Valeur par défaut si non disponible dans l'API
          salary: offer.salary || 'Non spécifié',
          experience: '2-5 ans', // Valeur par défaut si non disponible dans l'API
          description: offer.description,
          requirements: offer.requirements.split(',').map(req => req.trim()),
          postedDate: offer.created_at,
        })) : [];
        
        setJobOffers(jobOffersData);
        setLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des offres d\'emploi:', error);
        setLoading(false);
        // En cas d'erreur, utiliser des données simulées pour l'affichage
        setJobOffers([
    {
      id: '1',
      title: 'Développeur Full Stack',
      company: 'TechCorp',
      location: 'Casablanca, Maroc',
      type: 'Temps plein',
      category: 'Développement',
      salary: '15 000 - 20 000 MAD',
      experience: '3-5 ans',
      description: 'Nous recherchons un développeur Full Stack expérimenté pour rejoindre notre équipe dynamique. Vous serez responsable du développement et de la maintenance de nos applications web.',
      requirements: [
        'Expérience en développement web avec React et Node.js',
        'Connaissance des bases de données SQL et NoSQL',
        'Expérience avec les API RESTful',
        'Bonne compréhension des principes de conception responsive',
      ],
      postedDate: '2023-05-15',
    },
    {
      id: '2',
      title: 'Chef de Projet IT',
      company: 'InnovSoft',
      location: 'Rabat, Maroc',
      type: 'Temps plein',
      category: 'Management',
      salary: '25 000 - 30 000 MAD',
      experience: '5-7 ans',
      description: 'Gérer des projets IT complexes et diriger une équipe de développeurs. Vous serez responsable de la planification, de l\'exécution et de la livraison des projets dans les délais et le budget.',
      requirements: [
        'Expérience en gestion de projets IT',
        'Certification PMP ou équivalent',
        'Excellentes compétences en communication',
        'Capacité à gérer plusieurs projets simultanément',
      ],
      postedDate: '2023-05-10',
    },
    {
      id: '3',
      title: 'UX/UI Designer',
      company: 'DesignHub',
      location: 'Marrakech, Maroc',
      type: 'Temps plein',
      category: 'Design',
      salary: '12 000 - 18 000 MAD',
      experience: '2-4 ans',
      description: 'Créer des expériences utilisateur exceptionnelles pour nos applications web et mobiles. Vous travaillerez en étroite collaboration avec notre équipe de développement pour créer des interfaces intuitives et attrayantes.',
      requirements: [
        'Portefeuille démontrant des compétences en conception UX/UI',
        'Expérience avec Figma, Adobe XD ou Sketch',
        'Connaissance des principes de conception centrée sur l\'utilisateur',
        'Capacité à créer des wireframes, des prototypes et des maquettes',
      ],
      postedDate: '2023-05-05',
    },
    {
      id: '4',
      title: 'Ingénieur DevOps',
      company: 'CloudTech',
      location: 'Casablanca, Maroc',
      type: 'Temps plein',
      category: 'Infrastructure',
      salary: '20 000 - 25 000 MAD',
      experience: '3-6 ans',
      description: 'Rejoignez notre équipe en tant qu\'ingénieur DevOps pour automatiser et optimiser nos processus de déploiement et d\'infrastructure.',
      requirements: [
        'Expérience avec Docker, Kubernetes et les services cloud (AWS, Azure, GCP)',
        'Connaissance des outils CI/CD (Jenkins, GitLab CI, GitHub Actions)',
        'Compétences en scripting (Bash, Python)',
        'Expérience en gestion d\'infrastructure as code (Terraform, Ansible)',
      ],
      postedDate: '2023-05-20',
    },
    {
      id: '5',
      title: 'Data Scientist',
      company: 'DataInsight',
      location: 'Tanger, Maroc',
      type: 'Temps plein',
      category: 'Data',
      salary: '18 000 - 23 000 MAD',
      experience: '2-5 ans',
      description: 'Analyser de grands ensembles de données et développer des modèles prédictifs pour aider notre entreprise à prendre des décisions basées sur les données.',
      requirements: [
        'Maîtrise de Python et des bibliothèques de data science (Pandas, NumPy, Scikit-learn)',
        'Expérience en apprentissage automatique et en statistiques',
        'Connaissance des outils de visualisation de données',
        'Expérience avec les bases de données SQL et NoSQL',
      ],
      postedDate: '2023-05-18',
    },
    {
      id: '6',
      title: 'Développeur Mobile',
      company: 'MobileApp',
      location: 'Agadir, Maroc',
      type: 'Temps plein',
      category: 'Développement',
      salary: '14 000 - 19 000 MAD',
      experience: '2-4 ans',
      description: 'Développer des applications mobiles natives et cross-platform pour iOS et Android. Vous travaillerez sur des projets innovants avec les dernières technologies.',
      requirements: [
        'Expérience en développement d\'applications mobiles (React Native, Flutter, ou natif)',
        'Connaissance des principes de conception d\'interface utilisateur mobile',
        'Expérience avec les API RESTful et GraphQL',
        'Capacité à résoudre des problèmes complexes',
      ],
      postedDate: '2023-05-12',
    },
      ]);
      }
    };
    
    fetchJobOffers();
  }, []);

  // Fonction pour calculer le nombre de jours depuis la publication
  const getDaysSincePosted = (dateString: string) => {
    const postedDate = new Date(dateString);
    const currentDate = new Date();
    const diffTime = Math.abs(currentDate.getTime() - postedDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Catégories uniques pour le filtre
  const categories = Array.from(new Set(jobOffers.map(job => job.category)));

  return (
    <MainLayout>
      <div className="bg-gradient-to-b from-gray-50 to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center mb-4">
              <span className="h-px w-8 bg-primary-300"></span>
              <span className="mx-2 text-sm font-medium text-primary-600 uppercase tracking-wider">Emplois</span>
              <span className="h-px w-8 bg-primary-300"></span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl mb-4">
              Offres d'emploi disponibles
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Découvrez les opportunités professionnelles qui correspondent à vos compétences et à vos aspirations.
            </p>
          </div>
          
          {loading ? (
            <div className="text-center py-8">
              <p className="text-lg text-gray-600">Chargement des offres d'emploi...</p>
            </div>
          ) : jobOffers.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-lg text-gray-600">Aucune offre d'emploi disponible pour le moment.</p>
            </div>
          ) : null}

          {/* Filtres */}
          <div className="bg-white p-8 rounded-xl shadow-md mb-12 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Affiner votre recherche</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                  Recherche par mot-clé
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    id="search"
                    className="w-full pl-10 rounded-lg border-gray-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 transition-colors duration-200"
                    placeholder="Titre, compétence, entreprise..."
                  />
                </div>
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  Catégorie
                </label>
                <div className="relative">
                  <select
                    id="category"
                    className="w-full rounded-lg border-gray-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 appearance-none pr-10 transition-colors duration-200"
                  >
                    <option value="">Toutes les catégories</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
                    </svg>
                  </div>
                </div>
              </div>
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                  Localisation
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    id="location"
                    className="w-full pl-10 rounded-lg border-gray-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 transition-colors duration-200"
                    placeholder="Ville, région..."
                  />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <Button className="px-6 py-2.5 rounded-lg hover:scale-105 transition-transform duration-300 flex items-center gap-2">
                <span>Filtrer les résultats</span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
                </svg>
              </Button>
            </div>
          </div>

          {/* Liste des offres */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {jobOffers.map((job) => {
              const daysSincePosted = getDaysSincePosted(job.postedDate);
              
              return (
                <Card key={job.id} className="h-full flex flex-col hover:shadow-lg hover:border-primary-100 transition-all duration-300 rounded-xl overflow-hidden group border border-gray-100">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 font-bold text-lg border border-primary-100">
                          {job.company.substring(0, 2)}
                        </div>
                        <div>
                          <CardTitle className="text-xl group-hover:text-primary-600 transition-colors duration-300">{job.title}</CardTitle>
                          <CardDescription className="text-gray-600">{job.company}</CardDescription>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {job.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-grow pb-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-400">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                          </svg>
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-400">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{job.type}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-400">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{job.salary}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-400">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
                          </svg>
                          <span>{job.experience}</span>
                        </div>
                      </div>
                      <p className="text-gray-700 line-clamp-3 mt-4">{job.description}</p>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-col space-y-4 pt-4 border-t bg-gray-50">
                    <div className="flex justify-between items-center w-full text-sm">
                      <span className="text-gray-500 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                        </svg>
                        Publié il y a {daysSincePosted} jour{daysSincePosted > 1 ? 's' : ''}
                      </span>
                      <Badge variant="outline" className="text-xs bg-white">
                        {job.experience}
                      </Badge>
                    </div>
                    <Link href="/auth/login" className="w-full">
                      <Button variant="default" className="w-full group-hover:bg-primary-700 transition-colors duration-300 flex items-center justify-center gap-2">
                        <span>Voir les détails</span>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                        </svg>
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="mt-16 flex justify-center">
            <nav className="flex items-center space-x-3">
              <Button variant="outline" size="lg" disabled className="rounded-lg border-gray-200 hover:bg-gray-50 hover:text-primary-600 transition-all duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-1">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
                Précédent
              </Button>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" className="bg-primary-50 text-primary-600 border-primary-200 hover:bg-primary-100 transition-colors duration-300 w-10 h-10 rounded-lg">
                  1
                </Button>
                <Button variant="outline" size="sm" className="hover:bg-primary-50 hover:text-primary-600 transition-colors duration-300 w-10 h-10 rounded-lg">
                  2
                </Button>
                <Button variant="outline" size="sm" className="hover:bg-primary-50 hover:text-primary-600 transition-colors duration-300 w-10 h-10 rounded-lg">
                  3
                </Button>
                <span className="text-gray-500 px-1">...</span>
                <Button variant="outline" size="sm" className="hover:bg-primary-50 hover:text-primary-600 transition-colors duration-300 w-10 h-10 rounded-lg">
                  8
                </Button>
              </div>
              <Button variant="outline" size="lg" className="rounded-lg border-gray-200 hover:bg-gray-50 hover:text-primary-600 transition-all duration-300 group">
                Suivant
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 ml-1 group-hover:translate-x-1 transition-transform duration-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </Button>
            </nav>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}