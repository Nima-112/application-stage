'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { jobOffersAPI, candidateAPI } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { UserRole } from '@/types';

export default function ApplyToJobPage() {
  const { id } = useParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [jobOffer, setJobOffer] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [candidateDetails, setCandidateDetails] = useState(null);
  const [formData, setFormData] = useState({
    phoneNumber: '',
    email: '',
    address: '',
    cnie: '',
    nationality: '',
    bio: '',
    yearsOfExperience: '',
    skills: [],
    resumeOption: 'upload',
    resumeFile: null,
    coverLetter: '',
    questions: {
      relevantExperience: '',
      expectedSalary: '',
    },
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: Informations, 2: CV, 3: Questions, 4: Confirmation
  const [errors, setErrors] = useState({});
  const [fieldsPreFilled, setFieldsPreFilled] = useState(false);

  const { isAuthenticated, userId } = useAuth();

  // Rediriger vers la page de connexion si l'utilisateur n'est pas authentifié
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, router]);

  // Charger les données dynamiquement et pré-remplir le formulaire
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!isAuthenticated || !userId) return;

        setIsLoading(true);

        // Récupérer les détails de l'offre d'emploi
        const jobOfferData = await jobOffersAPI.getJobOffer(id);
        setJobOffer(jobOfferData);

        // Récupérer le profil de l'utilisateur
        const userProfileData = await candidateAPI.getProfile();
        setUserProfile(userProfileData);

        // Récupérer les détails du candidat
        const candidateDetailsData = await candidateAPI.getCandidateDetails(userId);
        setCandidateDetails(candidateDetailsData);

        // Pré-remplir le formulaire avec toutes les données disponibles
        const preFilledData = {
          phoneNumber: userProfileData.phone || '',
          email: userProfileData.email || '',
          address: candidateDetailsData?.address || userProfileData.address || '',
          cnie: candidateDetailsData?.cnie || '',
          nationality: candidateDetailsData?.nationality || '',
          bio: candidateDetailsData?.bio || '',
          yearsOfExperience: candidateDetailsData?.years_of_experience?.toString() || '',
          skills: candidateDetailsData?.skills || [],
          resumeOption: 'upload',
          resumeFile: null,
          coverLetter: '',
          questions: {
            relevantExperience: '',
            expectedSalary: '',
          },
        };

        setFormData(preFilledData);
        
        // Vérifier si des champs ont été pré-remplis
        const hasPreFilledFields = Object.values(preFilledData).some(value => 
          value && (typeof value === 'string' ? value.length > 0 : Array.isArray(value) ? value.length > 0 : true)
        );
        setFieldsPreFilled(hasPreFilledFields);

        setIsLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, isAuthenticated, userId]);

  // Gérer les changements dans le formulaire
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Gérer les champs imbriqués (comme questions.expectedSalary)
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    }
    
    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  // Gérer le téléchargement de fichier
  const handleFileChange = (e) => {
    setFormData(prev => ({
      ...prev,
      resumeFile: e.target.files[0],
    }));
    
    // Effacer l'erreur du fichier
    if (errors.resumeFile) {
      setErrors(prev => ({
        ...prev,
        resumeFile: '',
      }));
    }
  };

  // Valider le formulaire à chaque étape
  const validateStep = () => {
    const newErrors = {};
    
    if (step === 1) {
      if (!formData.phoneNumber.trim()) {
        newErrors.phoneNumber = 'Le numéro de téléphone est requis';
      }
      if (!formData.email.trim()) {
        newErrors.email = 'L\'email est requis';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'L\'email n\'est pas valide';
      }
      if (!formData.address.trim()) {
        newErrors.address = 'L\'adresse est requise';
      }
    }
    
    if (step === 2) {
      if (!formData.resumeFile) {
        newErrors.resumeFile = 'Le CV est requis';
      }
    }
    
    if (step === 3) {
      if (!formData.coverLetter.trim()) {
        newErrors.coverLetter = 'La lettre de motivation est requise';
      }
      if (!formData.questions.expectedSalary.trim()) {
        newErrors.expectedSalary = 'Les attentes salariales sont requises';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Passer à l'étape suivante
  const nextStep = () => {
    if (validateStep()) {
      setStep(step + 1);
    }
  };

  // Revenir à l'étape précédente
  const prevStep = () => {
    setStep(prev => prev - 1);
  };

  // Soumettre la candidature
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep()) return;
    
    setIsSubmitting(true);
    
    try {
    // Simuler l'envoi de la candidature
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Rediriger vers la page de confirmation
    router.push(`/candidat/candidatures/success?jobId=${id}`);
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      setIsSubmitting(false);
    }
  };

  // Utiliser le contexte d'authentification
  const auth = useAuth();
  
  if (isLoading) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName}>
        <div className="container mx-auto py-8 px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
            <div className="h-64 bg-gray-200 rounded mb-6"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!jobOffer) {
    return (
      <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName}>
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

  return (
    <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName}>
      <div className="container mx-auto py-8 px-4">
        {/* En-tête avec navigation */}
        <div className="mb-8">
          <Link href={`/candidat/offres/${id}`} className="text-blue-600 hover:text-blue-800 transition-colors flex items-center font-medium">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour à l'offre
          </Link>
        </div>

        {/* En-tête de la candidature */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg shadow-md p-6 mb-8">
          <h1 className="text-2xl font-bold mb-2">Postuler pour : {jobOffer.title}</h1>
          <p className="text-lg text-blue-100 mb-1">{jobOffer.company}</p>
          <p className="text-blue-200">{jobOffer.location}</p>
          
          {/* Indicateur d'étape */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1">
                <div className={`h-3 rounded-l-full ${step >= 1 ? 'bg-blue-300' : 'bg-gray-600 bg-opacity-50'}`}></div>
              </div>
              <div className="flex-1">
                <div className={`h-3 ${step >= 2 ? 'bg-blue-300' : 'bg-gray-600 bg-opacity-50'}`}></div>
              </div>
              <div className="flex-1">
                <div className={`h-3 ${step >= 3 ? 'bg-blue-300' : 'bg-gray-600 bg-opacity-50'}`}></div>
              </div>
              <div className="flex-1">
                <div className={`h-3 rounded-r-full ${step >= 4 ? 'bg-blue-300' : 'bg-gray-600 bg-opacity-50'}`}></div>
              </div>
            </div>
            <div className="flex justify-between text-sm">
              <div className={`${step === 1 ? 'text-blue-300 font-medium' : 'text-blue-100'}`}>Informations</div>
              <div className={`${step === 2 ? 'text-blue-300 font-medium' : 'text-blue-100'}`}>CV</div>
              <div className={`${step === 3 ? 'text-blue-300 font-medium' : 'text-blue-100'}`}>Questions</div>
              <div className={`${step === 4 ? 'text-blue-300 font-medium' : 'text-blue-100'}`}>Confirmation</div>
            </div>
          </div>
        </div>

        {/* Message d'information sur les champs pré-remplis */}
        {fieldsPreFilled && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-blue-800">Champs pré-remplis</h3>
                <p className="text-sm text-blue-700 mt-1">
                  Certains champs ont été automatiquement remplis avec vos informations enregistrées. 
                  Vous pouvez les modifier si nécessaire avant de soumettre votre candidature.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Formulaire de candidature */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <form onSubmit={handleSubmit}>
            {/* Étape 1: Informations personnelles */}
            {step === 1 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Informations personnelles</h2>
                
                <div className="mb-4">
                  <label htmlFor="phoneNumber" className="block text-sm font-medium text-blue-900 mb-1">
                    Numéro de téléphone *
                  </label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className={`w-full rounded-md border ${errors.phoneNumber ? 'border-red-500' : 'border-gray-300'} px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="+212 6XX XXX XXX"
                  />
                  {errors.phoneNumber && <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>}
                  {formData.phoneNumber && fieldsPreFilled && (
                    <p className="mt-1 text-xs text-blue-600 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Pré-rempli avec votre numéro de téléphone enregistré
                    </p>
                  )}
                </div>
                
                <div className="mb-4">
                  <label htmlFor="email" className="block text-sm font-medium text-blue-900 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full rounded-md border ${errors.email ? 'border-red-500' : 'border-gray-300'} px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="exemple@email.com"
                  />
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                  {formData.email && fieldsPreFilled && (
                    <p className="mt-1 text-xs text-blue-600 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Pré-rempli avec votre email enregistré
                    </p>
                  )}
                </div>
                
                <div className="mb-4">
                  <label htmlFor="address" className="block text-sm font-medium text-blue-900 mb-1">
                    Adresse *
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className={`w-full rounded-md border ${errors.address ? 'border-red-500' : 'border-gray-300'} px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="Votre adresse complète"
                  />
                  {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
                  {formData.address && fieldsPreFilled && (
                    <p className="mt-1 text-xs text-blue-600 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Pré-rempli avec votre adresse enregistrée
                    </p>
                  )}
                </div>
                
                <div className="mb-4">
                  <label htmlFor="cnie" className="block text-sm font-medium text-blue-900 mb-1">
                    CNIE
                  </label>
                  <input
                    type="text"
                    id="cnie"
                    name="cnie"
                    value={formData.cnie}
                    onChange={handleChange}
                    className={`w-full rounded-md border ${errors.cnie ? 'border-red-500' : 'border-gray-300'} px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="Votre numéro CNIE"
                  />
                  {errors.cnie && <p className="mt-1 text-sm text-red-600">{errors.cnie}</p>}
                  {formData.cnie && fieldsPreFilled && (
                    <p className="mt-1 text-xs text-blue-600 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Pré-rempli avec votre CNIE enregistré
                    </p>
                  )}
                </div>
                
                <div className="mb-4">
                  <label htmlFor="nationality" className="block text-sm font-medium text-blue-900 mb-1">
                    Nationalité
                  </label>
                  <input
                    type="text"
                    id="nationality"
                    name="nationality"
                    value={formData.nationality}
                    onChange={handleChange}
                    className={`w-full rounded-md border ${errors.nationality ? 'border-red-500' : 'border-gray-300'} px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="Votre nationalité"
                  />
                  {errors.nationality && <p className="mt-1 text-sm text-red-600">{errors.nationality}</p>}
                  {formData.nationality && fieldsPreFilled && (
                    <p className="mt-1 text-xs text-blue-600 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Pré-rempli avec votre nationalité enregistrée
                    </p>
                  )}
                </div>
                
                <div className="mb-4">
                  <label htmlFor="bio" className="block text-sm font-medium text-blue-900 mb-1">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={3}
                    className={`w-full rounded-md border ${errors.bio ? 'border-red-500' : 'border-gray-300'} px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="Quelques mots sur vous"
                  ></textarea>
                  {errors.bio && <p className="mt-1 text-sm text-red-600">{errors.bio}</p>}
                  {formData.bio && fieldsPreFilled && (
                    <p className="mt-1 text-xs text-blue-600 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Pré-rempli avec votre bio enregistrée
                    </p>
                  )}
                </div>
                
                <div className="mb-4">
                  <label htmlFor="yearsOfExperience" className="block text-sm font-medium text-blue-900 mb-1">
                    Années d'expérience
                  </label>
                  <input
                    type="number"
                    id="yearsOfExperience"
                    name="yearsOfExperience"
                    value={formData.yearsOfExperience}
                    onChange={handleChange}
                    className={`w-full rounded-md border ${errors.yearsOfExperience ? 'border-red-500' : 'border-gray-300'} px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="Nombre d'années d'expérience"
                    min="0"
                    max="50"
                  />
                  {errors.yearsOfExperience && <p className="mt-1 text-sm text-red-600">{errors.yearsOfExperience}</p>}
                  {formData.yearsOfExperience && fieldsPreFilled && (
                    <p className="mt-1 text-xs text-blue-600 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Pré-rempli avec vos années d'expérience enregistrées
                    </p>
                  )}
                </div>
              </div>
            )}
            
            {/* Étape 2: CV */}
            {step === 2 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Curriculum Vitae</h2>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-blue-900 mb-2">
                    Téléchargez votre CV *
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label htmlFor="resumeFile" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                          <span>Télécharger un fichier</span>
                          <input 
                            id="resumeFile" 
                            name="resumeFile" 
                            type="file" 
                            className="sr-only" 
                            onChange={handleFileChange}
                            accept=".pdf,.doc,.docx"
                          />
                        </label>
                        <p className="pl-1">ou glisser-déposer</p>
                      </div>
                      <p className="text-xs text-gray-500">PDF, DOC, DOCX jusqu'à 10MB</p>
                      {formData.resumeFile && (
                        <p className="text-sm text-green-600 mt-2">
                          Fichier sélectionné: {formData.resumeFile.name}
                        </p>
                      )}
                    </div>
                  </div>
                  {errors.resumeFile && <p className="mt-1 text-sm text-red-600">{errors.resumeFile}</p>}
                </div>
              </div>
            )}
            
            {/* Étape 3: Questions et lettre de motivation */}
            {step === 3 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Questions et lettre de motivation</h2>
                
                <div className="mb-4">
                  <label htmlFor="coverLetter" className="block text-sm font-medium text-blue-900 mb-1">
                    Lettre de motivation *
                  </label>
                  <textarea
                    id="coverLetter"
                    name="coverLetter"
                    value={formData.coverLetter}
                    onChange={handleChange}
                    rows={6}
                    className={`w-full rounded-md border ${errors.coverLetter ? 'border-red-500' : 'border-gray-300'} px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="Présentez-vous et expliquez pourquoi vous êtes intéressé par ce poste..."
                  ></textarea>
                  {errors.coverLetter && <p className="mt-1 text-sm text-red-600">{errors.coverLetter}</p>}
                </div>
                
                <div className="mb-4">
                  <label htmlFor="expectedSalary" className="block text-sm font-medium text-blue-900 mb-1">
                    Quelles sont vos attentes salariales ? *
                  </label>
                  <input
                    type="text"
                    id="expectedSalary"
                    name="questions.expectedSalary"
                    value={formData.questions.expectedSalary}
                    onChange={handleChange}
                    className={`w-full rounded-md border ${errors.expectedSalary ? 'border-red-500' : 'border-gray-300'} px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    placeholder="ex: 15 000 - 20 000 MAD"
                  />
                  {errors.expectedSalary && <p className="mt-1 text-sm text-red-600">{errors.expectedSalary}</p>}
                </div>
              </div>
            )}
            
            {/* Étape 4: Confirmation */}
            {step === 4 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Confirmation de candidature</h2>
                
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-100 shadow-sm mb-6">
                  <h3 className="text-lg font-medium text-blue-900 mb-4">Récapitulatif de votre candidature</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-white p-3 rounded-md shadow-sm">
                      <p className="text-sm font-medium text-blue-800 mb-1">Poste</p>
                      <p className="text-gray-900">{jobOffer.title} chez {jobOffer.company}</p>
                    </div>
                    
                    <div className="bg-white p-3 rounded-md shadow-sm">
                      <p className="text-sm font-medium text-blue-800 mb-1">Informations personnelles</p>
                      <div className="text-sm text-gray-700 space-y-1">
                        <p><span className="font-medium">Téléphone :</span> {formData.phoneNumber}</p>
                        <p><span className="font-medium">Email :</span> {formData.email}</p>
                        <p><span className="font-medium">Adresse :</span> {formData.address}</p>
                        <p><span className="font-medium">CNIE :</span> {formData.cnie || 'Non renseigné'}</p>
                        <p><span className="font-medium">Nationalité :</span> {formData.nationality || 'Non renseignée'}</p>
                      </div>
                    </div>
                    
                    <div className="bg-white p-3 rounded-md shadow-sm">
                      <p className="text-sm font-medium text-blue-800 mb-1">Expérience</p>
                      <div className="text-sm text-gray-700 space-y-1">
                        <p><span className="font-medium">Durée d'expérience :</span> {formData.yearsOfExperience || 'Non spécifiée'}</p>
                        <p><span className="font-medium">Attentes salariales :</span> {formData.questions.expectedSalary || 'Non spécifiées'}</p>
                      </div>
                    </div>
                    
                    <div className="bg-white p-3 rounded-md shadow-sm">
                      <p className="text-sm font-medium text-blue-800 mb-1">CV</p>
                      <p className="text-sm text-gray-700">
                        {formData.resumeFile ? `CV téléchargé : ${formData.resumeFile.name}` : 'Aucun CV sélectionné'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-white p-3 rounded-md shadow-sm">
                    <p className="text-sm font-medium text-blue-800 mb-1">Lettre de motivation</p>
                    <p className="text-sm text-gray-700 whitespace-pre-line">{formData.coverLetter}</p>
                  </div>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-md border border-blue-200 mb-6">
                  <div className="flex items-start">
                    <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-blue-700">
                      En soumettant votre candidature, vous acceptez que vos données soient traitées conformément à notre politique de confidentialité. Vous pourrez suivre l'état de votre candidature dans votre espace personnel.
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Boutons de navigation */}
            <div className="flex justify-between mt-8">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-5 py-2.5 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-sm transition-all duration-200 flex items-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Précédent
                </button>
              ) : (
                <div></div>
              )}
              
              {step < 4 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="ml-auto px-5 py-2.5 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 flex items-center"
                >
                  Suivant
                  <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`ml-auto px-5 py-2.5 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 flex items-center ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {isSubmitting ? (
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  Soumettre ma candidature
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}