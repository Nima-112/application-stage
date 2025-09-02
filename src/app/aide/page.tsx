'use client';

import React from 'react';
import MainLayout from '@/components/layout/MainLayout';
import Link from 'next/link';

export default function AidePage() {
  return (
    <MainLayout>
      <div className="bg-gradient-to-b from-gray-50 to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center mb-4">
              <span className="h-px w-8 bg-primary-300"></span>
              <span className="mx-2 text-sm font-medium text-primary-600 uppercase tracking-wider">Support</span>
              <span className="h-px w-8 bg-primary-300"></span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl mb-4">
              Centre d'aide
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Trouvez des réponses à vos questions et apprenez à utiliser notre plateforme efficacement.
            </p>
          </div>

          {/* Section FAQ */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">Questions fréquemment posées</h2>
            <div className="grid gap-6 max-w-4xl mx-auto">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{faq.question}</h3>
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section Guides */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">Guides d'utilisation</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {guides.map((guide, index) => (
                <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 hover:border-primary-100 group">
                  <div className="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 mb-4 group-hover:bg-primary-100 transition-colors duration-300">
                    {guide.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors duration-300">{guide.title}</h3>
                  <p className="text-gray-600 mb-4">{guide.description}</p>
                  <Link href={guide.link} className="text-primary-600 font-medium flex items-center group-hover:text-primary-700 transition-colors duration-300">
                    En savoir plus
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform duration-300">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Section Contact */}
          <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-2xl p-8 max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Besoin d'aide supplémentaire ?</h2>
              <p className="text-gray-600">Notre équipe de support est disponible pour vous aider</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 hover:border-primary-200 flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Email</h3>
                <p className="text-gray-600 mb-4">Envoyez-nous un email et nous vous répondrons dans les 24 heures</p>
                <a href="mailto:support@example.com" className="text-primary-600 font-medium hover:text-primary-700 transition-colors duration-300">support@example.com</a>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 hover:border-primary-200 flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Chat en direct</h3>
                <p className="text-gray-600 mb-4">Discutez avec notre équipe de support en temps réel</p>
                <button className="text-primary-600 font-medium hover:text-primary-700 transition-colors duration-300 flex items-center">
                  Démarrer un chat
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 ml-1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

// Données simulées pour les FAQs
const faqs = [
  {
    question: "Comment créer un compte ?",
    answer: "Pour créer un compte, cliquez sur le bouton 'Créer un compte' en haut à droite de la page d'accueil. Remplissez le formulaire avec vos informations personnelles et professionnelles, puis suivez les instructions pour compléter votre profil."
  },
  {
    question: "Comment postuler à une offre d'emploi ?",
    answer: "Pour postuler à une offre d'emploi, naviguez vers la page des offres, trouvez l'offre qui vous intéresse et cliquez sur 'Voir les détails'. Sur la page de détails, cliquez sur le bouton 'Postuler' et suivez les instructions pour soumettre votre candidature."
  },
  {
    question: "Comment fonctionne l'entretien IA ?",
    answer: "L'entretien IA est une simulation d'entretien alimentée par l'intelligence artificielle. Il vous pose des questions pertinentes pour le poste auquel vous postulez et analyse vos réponses pour vous fournir un feedback détaillé. Vous pouvez accéder à cette fonctionnalité depuis votre tableau de bord après avoir postulé à une offre."
  },
  {
    question: "Comment modifier mon profil ?",
    answer: "Pour modifier votre profil, connectez-vous à votre compte et cliquez sur votre nom d'utilisateur en haut à droite. Sélectionnez 'Profil' dans le menu déroulant. Sur la page de profil, vous pouvez mettre à jour vos informations personnelles, votre CV, vos compétences et vos préférences d'emploi."
  },
  {
    question: "Comment suivre mes candidatures ?",
    answer: "Pour suivre vos candidatures, connectez-vous à votre compte et accédez à votre tableau de bord. Dans la section 'Mes candidatures', vous trouverez la liste de toutes les offres auxquelles vous avez postulé, avec leur statut actuel et les prochaines étapes à suivre."
  },
];

// Données simulées pour les guides
const guides = [
  {
    title: "Guide du candidat",
    description: "Apprenez à optimiser votre profil, à rechercher des offres et à postuler efficacement.",
    link: "/aide/guide-candidat",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    )
  },
  {
    title: "Guide du recruteur",
    description: "Découvrez comment publier des offres, gérer les candidatures et utiliser les outils d'évaluation.",
    link: "/aide/guide-recruteur",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
      </svg>
    )
  },
  {
    title: "Entretiens IA",
    description: "Apprenez à utiliser notre système d'entretien IA pour vous préparer aux entretiens réels.",
    link: "/aide/entretiens-ia",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
      </svg>
    )
  },
];