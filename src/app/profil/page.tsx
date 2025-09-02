'use client';

import { useState, useEffect, useRef } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';
import { candidateAPI, skillsAPI } from '@/services/api';

export default function ProfilePage() {
  // Utiliser le contexte d'authentification
  const { isAuthenticated, userRole, userName } = useAuth();
  
  // États pour les données du profil
  const [user, setUser] = useState({
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    role: userRole ? userRole.toLowerCase() : 'candidate',
    phone: '',
    cnie: '',
    city: '',
    address: '',
    bio: '',
    skills: [],
    profileImage: '/placeholder-avatar.jpg',
    createdAt: '',
    nationality: '', // Ajout du champ nationalité
    yearsOfExperience: 0, // Ajout du champ années d'expérience
  });

  const [formData, setFormData] = useState(user);
  const [isEditing, setIsEditing] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [isLoading, setIsLoading] = useState(true); // Commencer avec loading=true
  const [successMessage, setSuccessMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photoUploading, setPhotoUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Charger les données depuis l'API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        // Récupérer les informations du profil utilisateur
        const userProfile = await candidateAPI.getProfile();
        
        // Récupérer les détails du candidat
        let candidateDetails = {};
        try {
          candidateDetails = await candidateAPI.getCandidateDetails(userProfile.id);
        } catch (error) {
          console.error('Erreur lors de la récupération des détails du candidat:', error);
        }
        
        // Récupérer les candidatures du candidat (qui contiennent les compétences)
        const jobApplicationsResponse = await candidateAPI.getJobApplications(userProfile.id);
        const jobApplications = jobApplicationsResponse.job_applications || [];
        
        // Récupérer la liste des compétences disponibles
        const skillsResponse = await skillsAPI.getSkills();
        const availableSkills = skillsResponse.skills || [];
        
        // Extraire les compétences de la candidature la plus récente
        let skillsData = [];
        if (jobApplications.length > 0) {
          const latestApplication = jobApplications.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
          
          skillsData = (latestApplication.skills || []).map(appSkill => {
            const skillInfo = availableSkills.find(s => s.id === appSkill.skill_id) || {};
            return skillInfo.name || 'Compétence inconnue';
          });
        }
        
        // Construire le profil complet
        const profileData = {
          id: userProfile.id || '',
          firstName: userProfile.name ? userProfile.name.split(' ')[0] : '',
          lastName: userProfile.name ? userProfile.name.split(' ').slice(1).join(' ') : '',
          email: userProfile.email || '',
          role: userRole ? userRole.toLowerCase() : 'candidate',
          phone: userProfile.phone || '',
          cnie: candidateDetails.cnie || '',
          city: userProfile.city || '',
          address: userProfile.address || '',
          bio: candidateDetails.bio || '',
          skills: skillsData,
          profileImage: userProfile.image || '/placeholder-avatar.jpg',
          createdAt: userProfile.created_at || '',
          nationality: candidateDetails.nationality || '', // Récupération de la nationalité
          yearsOfExperience: candidateDetails.years_of_experience || 0, // Récupération des années d'expérience
        };
        
        setUser(profileData);
        setFormData(profileData);
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [userRole]);
  
  // Réinitialiser le formulaire lorsque l'utilisateur change
  useEffect(() => {
    setFormData(user);
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    // Effacer l'erreur lorsque l'utilisateur commence à taper
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove),
    }));
  };

  const validateForm = () => {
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
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Le numéro de téléphone est requis';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Format de téléphone invalide';
    }
    
    if (!formData.city.trim()) {
      newErrors.city = 'La ville est requise';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      // Préparer les données pour l'API
      const userData = {
        id: formData.id,
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        // Autres champs à mettre à jour
      };
      
      // Préparer les données du candidat pour l'API
      const candidateData = {
        user_id: formData.id,
        cnie: formData.cnie,
        nationality: formData.nationality,
        years_of_experience: formData.yearsOfExperience,
        bio: formData.bio,
      };
      
      // Appeler l'API pour mettre à jour le profil utilisateur
      const userResponse = await candidateAPI.updateProfile(userData);
      
      // Appeler l'API pour mettre à jour les détails du candidat
      const candidateResponse = await candidateAPI.updateCandidateDetails(candidateData);
      
      // Mettre à jour l'état local avec les données mises à jour
      setUser({
        ...formData,
        // Mettre à jour les champs qui pourraient avoir été modifiés par le serveur
        ...userResponse,
        ...candidateResponse,
      });
      
      setIsEditing(false);
      setSuccessMessage('Profil mis à jour avec succès!');
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (error) {
      console.error('Erreur de mise à jour du profil:', error);
      setErrors({
        form: 'Échec de la mise à jour. Veuillez réessayer.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(user);
    setIsEditing(false);
    setErrors({});
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
      case UserRole.ADMIN.toLowerCase():
        return <Badge variant="destructive">Administrateur</Badge>;
      case 'recruiter':
      case UserRole.RECRUITER.toLowerCase():
        return <Badge variant="success">Recruteur</Badge>;
      case 'candidate':
      case UserRole.CANDIDATE.toLowerCase():
        return <Badge variant="secondary">Candidat</Badge>;
      default:
        return <Badge>Utilisateur</Badge>;
    }
  };


  // Helper to get absolute image URL
  const getProfileImageUrl = (imgPath: string) => {
    if (!imgPath) return 'https://via.placeholder.com/150';
    if (imgPath.startsWith('/uploads/')) {
      return `http://localhost:8000${imgPath}`;
    }
    return imgPath;
  };

  // Handle profile photo change
  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUploading(true);
    try {
      const updatedUser = await candidateAPI.uploadProfilePhoto(file);
      const imgUrl = getProfileImageUrl(updatedUser.image);
      setUser(prev => ({ ...prev, profileImage: imgUrl }));
      setFormData(prev => ({ ...prev, profileImage: imgUrl }));
      setSuccessMessage('Photo de profil mise à jour !');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrors(prev => ({ ...prev, form: 'Erreur lors du téléchargement de la photo.' }));
    } finally {
      setPhotoUploading(false);
    }
  };

  // Trigger file input click
  const triggerPhotoInput = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  return (
    <MainLayout>
      <div className="bg-gray-50 py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement du profil...</p>
            </div>
          ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            {/* En-tête du profil */}
            <div className="bg-gradient-to-r from-primary-600 to-primary-800 px-6 py-8 sm:p-10">
              <div className="flex flex-col sm:flex-row items-center">
                <div className="relative">
                  <img
                    src={getProfileImageUrl(formData.profileImage || user.profileImage)}
                    alt={`${user.firstName} ${user.lastName}`}
                    className="h-24 w-24 rounded-full border-4 border-white object-cover"
                  />
                  {isEditing && (
                    <>
                      <button
                        type="button"
                        className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-md"
                        title="Changer la photo de profil"
                        onClick={triggerPhotoInput}
                        disabled={photoUploading}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </button>
                      <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={handlePhotoChange}
                        disabled={photoUploading}
                      />
                      {photoUploading && (
                        <div className="absolute bottom-0 left-0 right-0 flex justify-center">
                          <span className="text-xs text-primary-700 bg-white rounded px-2 py-1">Téléchargement...</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-6 text-center sm:text-left">
                  <h1 className="text-2xl font-bold text-black">
                    {user.firstName} {user.lastName}
                  </h1>
                  <div className="mt-1 text-black">{user.email}</div>
                  <div className="mt-2">{getRoleBadge(user.role)}</div>
                </div>
                <div className="mt-6 sm:mt-0 sm:ml-auto">
                  {!isEditing ? (
                    <Button
                      onClick={() => setIsEditing(true)}
                      variant="outline"
                      className="bg-white hover:bg-gray-50"
                    >
                      Modifier le profil
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button
                        onClick={handleCancel}
                        variant="outline"
                        className="bg-white hover:bg-gray-50"
                      >
                        Annuler
                      </Button>
                      <Button
                        onClick={handleSubmit}
                        disabled={isLoading}
                      >
                        {isLoading ? 'Enregistrement...' : 'Enregistrer'}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Contenu du profil */}
            <div className="px-6 py-8 sm:p-10">
              {successMessage && (
                <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                  {successMessage}
                </div>
              )}

              {errors.form && (
                <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {errors.form}
                </div>
              )}

              <form>
                <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
                  <Input
                    label="Prénom"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    disabled={!isEditing}
                    error={errors.firstName}
                  />

                  <Input
                    label="Nom"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    disabled={!isEditing}
                    error={errors.lastName}
                  />

                  <Input
                    label="Email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    error={errors.email}
                  />

                  <Input
                    label="Téléphone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    error={errors.phone}
                  />

                  <Input
                    label="CNIE"
                    name="cnie"
                    value={formData.cnie || ''}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />

                  <Input
                    label="Ville"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!isEditing}
                    error={errors.city}
                  />

                  <Input
                    label="Nationalité"
                    name="nationality"
                    value={formData.nationality}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />

                  <Input
                    label="Années d'expérience"
                    name="yearsOfExperience"
                    type="number"
                    value={formData.yearsOfExperience}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />

                  <div className="sm:col-span-2">
                    <Input
                      label="Adresse"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Textarea
                      label="Bio"
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      disabled={!isEditing}
                      rows={3}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-black mb-1">
                      Compétences
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {formData.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
                        >
                          {skill}
                          {isEditing && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(skill)}
                              className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full text-primary-600 hover:bg-primary-200"
                            >
                              <span className="sr-only">Supprimer</span>
                              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                    {isEditing && (
                      <div className="flex">
                        <Input
                          placeholder="Ajouter une compétence"
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          className="mr-2"
                        />
                        <Button
                          type="button"
                          onClick={handleAddSkill}
                          variant="outline"
                        >
                          Ajouter
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </form>

              <div className="mt-8 pt-8 border-t border-gray-200">
                <h3 className="text-lg font-medium text-black">Informations du compte</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Membre depuis {new Date(user.createdAt).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}