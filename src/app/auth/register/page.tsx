'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { usersAPI } from '@/services/api';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'candidate', // Par défaut, l'utilisateur s'inscrit en tant que candidat
    cnie: '', // Carte Nationale d'Identité Électronique
    phone: '',
    city: '',
    address: '',
    nationality: '', // Nouveau champ
    skills: '', // Nouveau champ
    bio: '', // Nouveau champ
    acceptTerms: false,
});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: val,
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Le prénom est requis';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Le nom est requis';
    }
    
    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Format d\'email invalide';
    }
    
    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Le mot de passe doit contenir au moins 8 caractères';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Veuillez confirmer votre mot de passe';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.cnie.trim()) {
      newErrors.cnie = 'Le numéro de CNIE est requis';
    } else if (!/^(?:[A-Z]{2}\d{4}|[A-Z]{1}\d{6})$/.test(formData.cnie)) {
      newErrors.cnie = 'Format de CNIE invalide';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Le numéro de téléphone est requis';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Format de téléphone invalide';
    }
    
    if (!formData.city.trim()) {
      newErrors.city = 'La ville est requise';
    }
    
    if (!formData.address.trim()) {
      newErrors.address = 'L\'adresse est requise';
    }
    
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = 'Vous devez accepter les conditions d\'utilisation';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 1) {
      handleNextStep();
      return;
    }
    
    if (!validateStep2()) return;
    
    setIsLoading(true);
    
    try {
      // Préparer les données pour l'API
      const userData = {
        email: formData.email,
        name: `${formData.firstName} ${formData.lastName}`,
        role: formData.role === 'candidate' ? 'CANDIDATE' : 'RECRUITER', // Convert to uppercase to match backend enum
        password: formData.password,
        cnie: formData.cnie,
        phone: formData.phone,
        city: formData.city,
        address: formData.address,
        nationality: formData.nationality,
        skills: formData.skills,
        bio: formData.bio
      };
      
      // Appeler l'API d'inscription
      const response = await usersAPI.createUser(userData);
      
      // Rediriger vers la page de connexion après inscription réussie
      router.push('/auth/login?registered=true');
    } catch (error: any) {
      console.error('Erreur d\'inscription:', error);
      
      // Vérifier si c'est une erreur d'email déjà existant
      if (error.message && error.message.includes('Cet email est déjà utilisé')) {
        setErrors({
          ...errors,
          email: 'Cet email est déjà utilisé. Veuillez en utiliser un autre.',
        });
        // Revenir à l'étape 1 pour permettre à l'utilisateur de modifier son email
        setStep(1);
      } else {
        // Pour les autres erreurs, afficher un message générique
        setErrors({
          form: error.message || 'Échec de l\'inscription. Veuillez réessayer.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="bg-gray-50 py-12">
        <div className="mx-auto max-w-md px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Créer un compte</h1>
              <p className="mt-2 text-sm text-blue-900">
                Rejoignez notre plateforme pour accéder à toutes les fonctionnalités
              </p>
            </div>
            
            {/* Indicateur d'étape */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                    1
                  </div>
                  <div className="ml-2">
                    <p className="text-sm font-medium text-gray-900">Informations de base</p>
                  </div>
                </div>
                <div className="flex-1 mx-4 h-1 bg-gray-200">
                  <div className={`h-full ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`} style={{ width: step >= 2 ? '100%' : '0%' }}></div>
                </div>
                <div className="flex items-center">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                    2
                  </div>
                  <div className="ml-2">
                    <p className="text-sm font-medium text-gray-900">Informations complémentaires</p>
                  </div>
                </div>
              </div>
            </div>
            
            {errors.form && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-md">
                {errors.form}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {step === 1 ? (
                // Étape 1: Informations de base
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Input
                        label="Prénom"
                        type="text"
                        name="firstName"
                        id="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        error={errors.firstName}
                        required
                      />
                    </div>
                    <div>
                      <Input
                        label="Nom"
                        type="text"
                        name="lastName"
                        id="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        error={errors.lastName}
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Input
                      label="Email"
                      type="email"
                      name="email"
                      id="email"
                      value={formData.email}
                      onChange={handleChange}
                      error={errors.email}
                      placeholder="votre@email.com"
                      required
                    />
                  </div>
                  
                  <div>
                    <Select
                      label="Je m'inscris en tant que"
                      name="role"
                      id="role"
                      value={formData.role}
                      onChange={handleChange}
                      options={[
                        { value: 'candidate', label: 'Candidat' },
                        { value: 'recruiter', label: 'Recruteur' },
                      ]}
                      required
                    />
                  </div>
                  
                  <div>
                    <Input
                      label="Mot de passe"
                      type="password"
                      name="password"
                      id="password"
                      value={formData.password}
                      onChange={handleChange}
                      error={errors.password}
                      required
                    />
                    <p className="mt-1 text-xs text-blue-900">Le mot de passe doit contenir au moins 8 caractères</p>
                  </div>
                  
                  <div>
                    <Input
                      label="Confirmer le mot de passe"
                      type="password"
                      name="confirmPassword"
                      id="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      error={errors.confirmPassword}
                      required
                    />
                  </div>
                  
                  <div>
                    <Button
                      type="button"
                      className="w-full"
                      onClick={handleNextStep}
                    >
                      Continuer
                    </Button>
                  </div>
                </>
              ) : (
                // Étape 2: Informations complémentaires
                <>
                  <div>
                    <Input
                      label="Numéro de CNIE"
                      type="text"
                      name="cnie"
                      id="cnie"
                      value={formData.cnie}
                      onChange={handleChange}
                      error={errors.cnie}
                      placeholder="AB123456"
                      required
                    />
                    <p className="mt-1 text-xs text-blue-900">Format: AB123456 ou A1234567</p>
                  </div>
                  
                  <div>
                    <Input
                      label="Nationalité"
                      type="text"
                      name="nationality"
                      id="nationality"
                      value={formData.nationality}
                      onChange={handleChange}
                      error={errors.nationality}
                      placeholder="Marocaine"
                      required
                    />
                  </div>
                  
                  <div>
                    <Input
                      label="Compétences"
                      type="text"
                      name="skills"
                      id="skills"
                      value={formData.skills}
                      onChange={handleChange}
                      error={errors.skills}
                      placeholder="React, Node.js, SQL, etc."
                      required
                    />
                    <p className="mt-1 text-xs text-blue-900">Séparez les compétences par des virgules</p>
                  </div>
                  
                  <div>
                    <label htmlFor="bio" className="block text-sm font-medium text-blue-900">
                      Biographie
                    </label>
                    <textarea
                      name="bio"
                      id="bio"
                      rows={4}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                      value={formData.bio}
                      onChange={handleChange}
                      placeholder="Parlez-nous de vous..."
                    />
                    {errors.bio && (
                      <p className="mt-1 text-sm text-red-600">{errors.bio}</p>
                    )}
                  </div>
                  
                  <div>
                    <Input
                      label="Numéro de téléphone"
                      type="tel"
                      name="phone"
                      id="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      error={errors.phone}
                      placeholder="0612345678"
                      required
                    />
                  </div>
                  
                  <div>
                    <Input
                      label="Ville"
                      type="text"
                      name="city"
                      id="city"
                      value={formData.city}
                      onChange={handleChange}
                      error={errors.city}
                      required
                    />
                  </div>
                  
                  <div>
                    <Input
                      label="Adresse"
                      type="text"
                      name="address"
                      id="address"
                      value={formData.address}
                      onChange={handleChange}
                      error={errors.address}
                      required
                    />
                  </div>
                  
                  <div className="flex items-start">
                    <div className="flex items-center h-5">
                      <input
                        id="acceptTerms"
                        name="acceptTerms"
                        type="checkbox"
                        checked={formData.acceptTerms}
                        onChange={handleChange}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="acceptTerms" className="font-medium text-blue-900">
                        J'accepte les{' '}
                        <Link href="/terms" className="text-primary-600 hover:text-primary-500">
                          conditions d'utilisation
                        </Link>
                      </label>
                      {errors.acceptTerms && (
                        <p className="mt-1 text-sm text-red-600">{errors.acceptTerms}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-1/2"
                      onClick={handlePrevStep}
                    >
                      Retour
                    </Button>
                    <Button
                      type="submit"
                      className="w-1/2"
                      isLoading={isLoading}
                    >
                      S'inscrire
                    </Button>
                  </div>
                </>
              )}
            </form>
            
            <div className="mt-8 text-center">
              <p className="text-sm text-blue-900">
                Vous avez déjà un compte ?{' '}
                <Link 
                  href="/auth/login" 
                  className="font-medium text-primary-600 hover:text-primary-500"
                >
                  Connectez-vous
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}