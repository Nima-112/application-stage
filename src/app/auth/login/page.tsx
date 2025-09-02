'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Format d\'email invalide';
    }
    
    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      // Appel à l'API d'authentification via le contexte
      await login(formData.email, formData.password);
      
      // Récupérer le rôle de l'utilisateur depuis le localStorage
      const userRole = localStorage.getItem('userRole');
      
      // Rediriger en fonction du rôle de l'utilisateur
      if (userRole === 'CANDIDATE') {
        router.push('/candidat');
      } else if (userRole === 'RECRUITER') {
        router.push('/recruteur');
      } else if (userRole === 'ADMIN') {
        router.push('/admin');
      } else {
        // Redirection par défaut
        router.push('/');
      }
    } catch (error) {
      console.error('Erreur de connexion:', error);
      setErrors({
        form: 'Échec de la connexion. Veuillez vérifier vos identifiants.',
      });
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
              <h1 className="text-2xl font-bold text-gray-900">Connexion</h1>
              <p className="mt-2 text-sm text-blue-900">
                Accédez à votre compte pour gérer vos candidatures et offres d'emploi
              </p>
            </div>
            
            {errors.form && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-md">
                {errors.form}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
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
                <div className="mt-1 text-right">
                  <Link 
                    href="/auth/forgot-password" 
                    className="text-sm text-primary-600 hover:text-primary-500"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
              </div>
              
              <div>
                <Button
                  type="submit"
                  className="w-full"
                  isLoading={isLoading}
                >
                  Se connecter
                </Button>
              </div>
            </form>
            
            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-blue-900">Connexion rapide avec un compte de test</span>
                </div>
              </div>
              
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={async () => {
                    setFormData({
                      email: 'candidat@example.com',
                      password: 'password123'
                    });
                    setIsLoading(true);
                    try {
                      await login('candidat@example.com', 'password123');
                      router.push('/candidat');
                    } catch (error) {
                      console.error('Erreur de connexion:', error);
                      setErrors({
                        form: 'Échec de la connexion. Veuillez vérifier vos identifiants.',
                      });
                      setIsLoading(false);
                    }
                  }}
                  className="w-full inline-flex justify-center py-2 px-4 border border-blue-500 rounded-md shadow-sm bg-blue-50 text-sm font-medium text-blue-700 hover:bg-blue-100"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Compte Candidat
                </button>
                
                <button
                  type="button"
                  onClick={async () => {
                    setFormData({
                      email: 'recruteur@example.com',
                      password: 'password123'
                    });
                    setIsLoading(true);
                    try {
                      await login('recruteur@example.com', 'password123');
                      router.push('/recruteur');
                    } catch (error) {
                      console.error('Erreur de connexion:', error);
                      setErrors({
                        form: 'Échec de la connexion. Veuillez vérifier vos identifiants.',
                      });
                      setIsLoading(false);
                    }
                  }}
                  className="w-full inline-flex justify-center py-2 px-4 border border-green-500 rounded-md shadow-sm bg-green-50 text-sm font-medium text-green-700 hover:bg-green-100"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Compte Recruteur
                </button>
                
                <button
                  type="button"
                  onClick={async () => {
                    setFormData({
                      email: 'admin@example.com',
                      password: 'password123'
                    });
                    setIsLoading(true);
                    try {
                      await login('admin@example.com', 'password123');
                      router.push('/admin');
                    } catch (error) {
                      console.error('Erreur de connexion:', error);
                      setErrors({
                        form: 'Échec de la connexion. Veuillez vérifier vos identifiants.',
                      });
                      setIsLoading(false);
                    }
                  }}
                  className="w-full inline-flex justify-center py-2 px-4 border border-purple-500 rounded-md shadow-sm bg-purple-50 text-sm font-medium text-purple-700 hover:bg-purple-100"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Compte Administrateur
                </button>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <p className="text-sm text-blue-900">
                Vous n'avez pas de compte ?{' '}
                <Link 
                  href="/auth/register" 
                  className="font-medium text-primary-600 hover:text-primary-500"
                >
                  Inscrivez-vous
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}