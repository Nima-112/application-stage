'use client';

import { useState, useEffect } from 'react';
import { useRef, useCallback } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import { UserRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { candidateAPI, usersAPI } from '@/services/api';

interface Skill {
  id: string;
  name: string;
  level: 'débutant' | 'intermédiaire' | 'avancé' | 'expert';
  years: number;
}

interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface Experience {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  achievements?: string[];
}

interface Language {
  id: string;
  name: string;
  level: 'débutant' | 'intermédiaire' | 'professionnel' | 'courant' | 'natif';
}

interface ProfileState {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  nationality: string;
  birthDate: string | null;
  title: string;
  summary: string;
  profilePicture: string;
  yearsOfExperience: number;
  educationLevel: string;
  cvUrl: string;
  availability: string;
  preferredLocations: string[];
  preferredContractType: string;
  preferredSalary: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  matchScore: number;
}

export default function CandidateProfilePage() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [newLanguage, setNewLanguage] = useState('');
  const [languageLevel, setLanguageLevel] = useState<'débutant' | 'intermédiaire' | 'professionnel' | 'courant' | 'natif'>('intermédiaire');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialProfileState: ProfileState = {
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    nationality: '',
    birthDate: null,
    title: '',
    summary: '',
    profilePicture: '/images/profile.jpg',
    yearsOfExperience: 0,
    educationLevel: '',
    cvUrl: '',
    availability: 'Disponible immédiatement',
    preferredLocations: [],
    preferredContractType: '',
    preferredSalary: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    matchScore: 0,
  };

  const [profile, setProfile] = useState<ProfileState>(initialProfileState);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<ProfileState>(initialProfileState);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [skillLevel, setSkillLevel] = useState<'débutant' | 'intermédiaire' | 'avancé' | 'expert'>('intermédiaire');
  const [educations, setEducations] = useState<Education[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);

  const [selectedProfileImage, setSelectedProfileImage] = useState<File | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const fullProfile = await candidateAPI.getCandidateProfile();

      const userProfile = fullProfile.user;
      const candidateDetails = fullProfile.candidate;
      const educationsData = fullProfile.educations;
      const experiencesData = fullProfile.experiences;
      const languagesData = fullProfile.languages;

      const profileData: ProfileState = {
        id: userProfile.id,
        firstName: userProfile.name ? userProfile.name.split(' ')[0] : '',
        lastName: userProfile.name ? userProfile.name.split(' ').slice(1).join(' ') : '',
        email: userProfile.email,
        phone: userProfile.phone || '',
        address: userProfile.address || '',
        city: userProfile.city || '',
        nationality: userProfile.nationality || '',
        birthDate: userProfile.date_of_birth || null,
        title: candidateDetails.current_job_title || '',
        summary: userProfile.bio || '',
        profilePicture: userProfile.image ? (userProfile.image.startsWith('/uploads/') ? `http://localhost:8000${userProfile.image}` : userProfile.image) : '/images/profile.jpg',
        yearsOfExperience: candidateDetails.years_of_experience || 0,
        educationLevel: candidateDetails.education_level || '',
        cvUrl: candidateDetails.cv_path || '',
        availability: candidateDetails.availability_date ? new Date(candidateDetails.availability_date).toLocaleDateString('fr-FR') : 'Disponible immédiatement',
        preferredLocations: candidateDetails.preferred_location ? [candidateDetails.preferred_location] : [],
        preferredContractType: candidateDetails.preferred_job_type || '',
        preferredSalary: candidateDetails.preferred_salary || '',
        linkedinUrl: candidateDetails.linkedin_url || '',
        githubUrl: candidateDetails.github_url || '',
        portfolioUrl: candidateDetails.portfolio_url || '',
        matchScore: candidateDetails.match_score || 0,
      };

      let skillsData: Skill[] = [];
      if (userProfile.skills) {
        skillsData = userProfile.skills.split(',').map((skill: string) => ({ id: skill.trim(), name: skill.trim(), level: 'intermédiaire', years: 1 }));
      }

      setProfile(profileData);
      setEditedProfile(profileData);
      setSkills(skillsData);
      setEducations(educationsData);
      setExperiences(experiencesData);
      setLanguages(languagesData);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  }, [setLoading, setProfile, setEditedProfile, setSkills, setEducations, setExperiences, setLanguages]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Présent';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  const getSkillLevelBadgeVariant = (level: Skill['level']) => {
    switch (level) {
      case 'expert':
        return 'success';
      case 'avancé':
        return 'info';
      case 'intermédiaire':
        return 'warning';
      case 'débutant':
        return 'default';
      default:
        return 'default';
    }
  };

  const getLanguageLevelBadgeVariant = (level: Language['level']) => {
    switch (level) {
      case 'natif':
        return 'success';
      case 'courant':
        return 'info';
      case 'professionnel':
        return 'warning';
      case 'intermédiaire':
        return 'default';
      case 'débutant':
        return 'destructive';
      default:
        return 'default';
    }
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditedProfile(prev => ({
      ...prev,
      [name]: name === 'yearsOfExperience' ? parseInt(value) : value
    }));
  };

  const handleProfileImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedProfileImage(event.target.files[0]);
      const reader = new FileReader();
      reader.onload = (e) => {
        setEditedProfile(prev => ({ ...prev, profilePicture: e.target?.result as string }));
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  const handleProfileImageUpload = async () => {
    if (!selectedProfileImage) return;

    try {
      setLoading(true);
      const uploadedImage = await usersAPI.uploadProfilePicture(selectedProfileImage);
      const fullImageUrl = uploadedImage.image.startsWith('/uploads/') ? `http://localhost:8000${uploadedImage.image}` : uploadedImage.image;
      setProfile(prev => ({ ...prev, profilePicture: fullImageUrl }));
      setEditedProfile(prev => ({ ...prev, profilePicture: fullImageUrl }));
      alert('Photo de profil mise à jour avec succès !');
    } catch (error) {
      console.error('Erreur lors du téléchargement de la photo de profil:', error);
      alert('Erreur lors du téléchargement de la photo de profil. Veuillez réessayer.');
    } finally {
      setLoading(false);
      setSelectedProfileImage(null);
    }
  };

  const addSkill = () => {
    if (newSkill.trim() === '') return;

    const newSkillObj: Skill = {
      id: `new-${Date.now()}`,
      name: newSkill,
      level: skillLevel,
      years: 1,
    };

    setSkills([...skills, newSkillObj]);
    setNewSkill('');
    setSkillLevel('intermédiaire');
  };

  const removeSkill = (skillId: string) => {
    setSkills(skills.filter(skill => skill.id !== skillId));
  };

  const addLanguage = () => {
    if (newLanguage.trim() === '') return;

    const newLanguageObj: Language = {
      id: `new-${Date.now()}`,
      name: newLanguage,
      level: languageLevel,
    };

    setLanguages([...languages, newLanguageObj]);
    setNewLanguage('');
    setLanguageLevel('intermédiaire');
  };

  const removeLanguage = (languageId: string) => {
    setLanguages(languages.filter(language => language.id !== languageId));
  };

  const saveProfile = async () => {
    try {
      const userUpdateData = {
        name: `${editedProfile.firstName} ${editedProfile.lastName}`,
        email: editedProfile.email,
        phone: editedProfile.phone,
        address: editedProfile.address,
        city: editedProfile.city,
        nationality: editedProfile.nationality,
        date_of_birth: editedProfile.birthDate?.trim() ? editedProfile.birthDate : null,
        bio: editedProfile.summary,
      };
      await usersAPI.updateUserMe(userUpdateData);

      const candidateUpdatePayload = {
        current_job_title: editedProfile.title,
        availability_date: editedProfile.availability === 'Disponible immédiatement' ? null : editedProfile.availability,
        preferred_job_type: editedProfile.preferredContractType,
        preferred_location: editedProfile.preferredLocations.join(','),
        preferred_salary: editedProfile.preferredSalary,
        linkedin_url: editedProfile.linkedinUrl,
        github_url: editedProfile.githubUrl,
        portfolio_url: editedProfile.portfolioUrl,
        years_of_experience: editedProfile.yearsOfExperience,
        education_level: editedProfile.educationLevel,
      };
      await candidateAPI.updateCandidateDetails(candidateUpdatePayload);

      if (selectedProfileImage) {
        await handleProfileImageUpload();
      }

      await fetchData();
      setIsEditing(false);
      alert('Profil mis à jour avec succès !');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du profil:', error);
      alert('Erreur lors de la mise à jour du profil. Veuillez réessayer.');
    }
  };

  const cancelEditing = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const auth = useAuth();

  return (
    <MainLayout userRole={auth.userRole || UserRole.CANDIDATE} userName={auth.userName || (profile ? `${profile.firstName} ${profile.lastName}` : 'Chargement...')}>
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Gérez vos informations personnelles et professionnelles
                </p>
              </div>
             
                {!isEditing ? (
                  <Button onClick={() => setIsEditing(true)}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Modifier le profil
                  </Button>
                ) : (
                  <div className="flex space-x-3">
                    <Button variant="outline" onClick={cancelEditing}>
                      Annuler
                    </Button>
                    <Button onClick={saveProfile}>
                      Enregistrer
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="space-y-6">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="bg-white shadow-sm rounded-lg p-6 animate-pulse">
                  <div className="h-5 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informations personnelles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-1/4 mb-6 md:mb-0 flex flex-col items-center">
                      <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-100 mb-4">
                        {profile.profilePicture ? (
                          <img 
                            src={profile.profilePicture.startsWith('/uploads/') ? `http://localhost:8000${profile.profilePicture}` : profile.profilePicture} 
                            alt={`${profile.firstName} ${profile.lastName}`} 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary-100 text-primary-600">
                            <span className="text-2xl font-bold">
                              {profile.firstName.charAt(0)}{profile.lastName.charAt(0)}
                            </span>
                          </div>
                        )}
                      </div>
                      {isEditing && (
                        <>
                          <input 
                            type="file" 
                            accept="image/*" 
                            ref={fileInputRef} 
                            onChange={handleProfileImageChange} 
                            style={{ display: 'none' }}
                          />
                          <Button variant="outline" size="sm" className="mb-2" onClick={() => fileInputRef.current?.click()}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Changer la photo
                          </Button>
                        </>
                      )}
                      <div className="text-center">
                        <Badge variant="success" className="mb-2">
                          {profile.matchScore}% de correspondance
                        </Badge>
                        <p className="text-sm text-gray-500">
                          {profile.availability}
                        </p>
                      </div>
                    </div>
                    <div className="md:w-3/4 md:pl-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Prénom
                          </label>
                          {isEditing ? (
                            <Input
                              name="firstName"
                              value={editedProfile.firstName}
                              onChange={handleProfileChange}
                            />
                          ) : (
                            <p className="text-gray-900">{profile.firstName}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nom
                          </label>
                          {isEditing ? (
                            <Input
                              name="lastName"
                              value={editedProfile.lastName}
                              onChange={handleProfileChange}
                            />
                          ) : (
                            <p className="text-gray-900">{profile.lastName}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                          </label>
                          {isEditing ? (
                            <Input
                              name="email"
                              type="email"
                              value={editedProfile.email}
                              onChange={handleProfileChange}
                            />
                          ) : (
                            <p className="text-gray-900">{profile.email}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Téléphone
                          </label>
                          {isEditing ? (
                            <Input
                              name="phone"
                              value={editedProfile.phone}
                              onChange={handleProfileChange}
                            />
                          ) : (
                            <p className="text-gray-900">{profile.phone}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Adresse
                          </label>
                          {isEditing ? (
                            <Input
                              name="address"
                              value={editedProfile.address}
                              onChange={handleProfileChange}
                            />
                          ) : (
                            <p className="text-gray-900">{profile.address}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Date de naissance
                          </label>
                          {isEditing ? (
                            <Input
                              name="birthDate"
                              type="date"
                              value={editedProfile.birthDate || ''}
                              onChange={handleProfileChange}
                            />
                          ) : (
                            <p className="text-gray-900">{formatDate(profile.birthDate)}</p>
                          )}
                        </div>
                        <div className="col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Titre professionnel
                          </label>
                          {isEditing ? (
                            <Input
                              name="title"
                              value={editedProfile.title}
                              onChange={handleProfileChange}
                            />
                          ) : (
                            <p className="text-gray-900">{profile.title}</p>
                          )}
                        </div>
                        <div className="col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Résumé professionnel
                          </label>
                          {isEditing ? (
                            <Textarea
                              name="summary"
                              value={editedProfile.summary}
                              onChange={handleProfileChange}
                              rows={4}
                            />
                          ) : (
                            <p className="text-gray-900">{profile.summary}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Préférences professionnelles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Années d&apos;expérience
                      </label>
                      {isEditing ? (
                        <Input
                          name="yearsOfExperience"
                          type="number"
                          value={editedProfile.yearsOfExperience}
                          onChange={handleProfileChange}
                        />
                      ) : (
                        <p className="text-gray-900">{profile.yearsOfExperience} ans</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Niveau d&apos;éducation
                      </label>
                      {isEditing ? (
                        <Input
                          name="educationLevel"
                          value={editedProfile.educationLevel}
                          onChange={handleProfileChange}
                        />
                      ) : (
                        <p className="text-gray-900">{profile.educationLevel}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Disponibilité
                      </label>
                      {isEditing ? (
                        <select
                          name="availability"
                          value={editedProfile.availability}
                          onChange={handleProfileChange}
                          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                        >
                          <option value="Disponible immédiatement">Disponible immédiatement</option>
                          <option value="Disponible dans 1 mois">Disponible dans 1 mois</option>
                          <option value="Disponible dans 3 mois">Disponible dans 3 mois</option>
                          <option value="En veille">En veille</option>
                        </select>
                      ) : (
                        <p className="text-gray-900">{profile.availability}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Type de contrat préféré
                      </label>
                      {isEditing ? (
                        <select
                          name="preferredContractType"
                          value={editedProfile.preferredContractType}
                          onChange={handleProfileChange}
                          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                        >
                          <option value="CDI">CDI</option>
                          <option value="CDD">CDD</option>
                          <option value="Freelance">Freelance</option>
                          <option value="Stage">Stage</option>
                          <option value="Alternance">Alternance</option>
                        </select>
                      ) : (
                        <p className="text-gray-900">{profile.preferredContractType}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Salaire souhaité
                      </label>
                      {isEditing ? (
                        <Input
                          name="preferredSalary"
                          value={editedProfile.preferredSalary}
                          onChange={handleProfileChange}
                        />
                      ) : (
                        <p className="text-gray-900">{profile.preferredSalary}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lieux préférés
                      </label>
                      {isEditing ? (
                        <Input
                          name="preferredLocations"
                          value={editedProfile.preferredLocations.join(', ')}
                          onChange={(e) => {
                            const locations = e.target.value.split(',').map(loc => loc.trim());
                            setEditedProfile(prev => ({ ...prev, preferredLocations: locations }));
                          }}
                          placeholder="Séparez les lieux par des virgules"
                        />
                      ) : (
                        <p className="text-gray-900">{profile.preferredLocations.join(', ')}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Liens professionnels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        CV
                      </label>
                      {isEditing ? (
                        <div className="flex items-center">
                          <Input
                            name="cvUrl"
                            value={editedProfile.cvUrl}
                            onChange={handleProfileChange}
                            className="mr-2"
                          />
                          <Button variant="outline" size="sm">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            Télécharger
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <a 
                            href={profile.cvUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-primary-600 hover:text-primary-700 flex items-center"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Voir mon CV
                          </a>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Portfolio
                      </label>
                      {isEditing ? (
                        <Input
                          name="portfolioUrl"
                          value={editedProfile.portfolioUrl}
                          onChange={handleProfileChange}
                        />
                      ) : (
                        <a 
                          href={profile.portfolioUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary-600 hover:text-primary-700 flex items-center"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                          </svg>
                          {profile.portfolioUrl}
                        </a>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        LinkedIn
                      </label>
                      {isEditing ? (
                        <Input
                          name="linkedinUrl"
                          value={editedProfile.linkedinUrl}
                          onChange={handleProfileChange}
                        />
                      ) : (
                        <a 
                          href={profile.linkedinUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary-600 hover:text-primary-700 flex items-center"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                          </svg>
                          {profile.linkedinUrl ? profile.linkedinUrl.split('/').pop() : 'Profil LinkedIn'}
                        </a>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        GitHub
                      </label>
                      {isEditing ? (
                        <Input
                          name="githubUrl"
                          value={editedProfile.githubUrl}
                          onChange={handleProfileChange}
                        />
                      ) : (
                        <a 
                          href={profile.githubUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary-600 hover:text-primary-700 flex items-center"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                          </svg>
                          {profile.githubUrl ? profile.githubUrl.split('/').pop() : 'Profil GitHub'}
                        </a>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Compétences</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing && (
                    <div className="mb-6 p-4 border border-gray-200 rounded-md bg-gray-50">
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Ajouter une compétence</h3>
                      <div className="flex flex-col md:flex-row gap-3">
                        <Input
                          placeholder="Nom de la compétence"
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          className="flex-1"
                        />
                        <select
                          value={skillLevel}
                          onChange={(e) => setSkillLevel(e.target.value as Skill['level'])}
                          className="mt-1 block w-full md:w-48 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                        >
                          <option value="débutant">Débutant</option>
                          <option value="intermédiaire">Intermédiaire</option>
                          <option value="avancé">Avancé</option>
                          <option value="expert">Expert</option>
                        </select>
                        <Button onClick={addSkill} className="md:w-auto">
                          Ajouter
                        </Button>
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {skills.map((skill) => (
                      <div key={skill.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-md">
                        <div className="flex items-center">
                          <span className="font-medium text-gray-900">{skill.name}</span>
                          <Badge 
                            variant={getSkillLevelBadgeVariant(skill.level)}
                            className="ml-2"
                          >
                            {skill.level}
                          </Badge>
                          <span className="ml-2 text-sm text-gray-500">{skill.years} {skill.years > 1 ? 'ans' : 'an'}</span>
                        </div>
                        {isEditing && (
                          <button 
                            onClick={() => removeSkill(skill.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Expériences professionnelles</CardTitle>
                    {isEditing && (
                      <Button variant="outline" size="sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Ajouter une expérience
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {experiences.map((experience) => (
                      <div key={experience.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                          <div>
                            <h3 className="text-lg font-medium text-gray-900">{experience.title}</h3>
                            <p className="text-gray-700">
                              {experience.company}, {experience.location}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatDate(experience.startDate)} - {formatDate(experience.endDate)}
                            </p>
                          </div>
                          {isEditing && (
                            <div className="mt-2 md:mt-0 flex space-x-2">
                              <button className="text-primary-500 hover:text-primary-700">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                              </button>
                              <button className="text-red-500 hover:text-red-700">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          )}
                        </div>
                        <p className="mt-3 text-gray-600">{experience.description}</p>
                        {experience.achievements && experience.achievements.length > 0 && (
                          <div className="mt-3">
                            <h4 className="text-sm font-medium text-gray-700">Réalisations clés :</h4>
                            <ul className="mt-1 list-disc list-inside text-gray-600 text-sm">
                              {experience.achievements.map((achievement, index) => (
                                <li key={index}>{achievement}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Formation</CardTitle>
                    {isEditing && (
                      <Button variant="outline" size="sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Ajouter une formation
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {educations.map((education) => (
                      <div key={education.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                          <div>
                            <h3 className="text-lg font-medium text-gray-900">{education.degree}</h3>
                            <p className="text-gray-700">
                              {education.institution}, {education.location}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatDate(education.startDate)} - {formatDate(education.endDate)}
                            </p>
                          </div>
                          {isEditing && (
                            <div className="mt-2 md:mt-0 flex space-x-2">
                              <button className="text-primary-500 hover:text-primary-700">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                              </button>
                              <button className="text-red-500 hover:text-red-700">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          )}
                        </div>
                        <p className="mt-3 text-gray-600">{education.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Langues</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing && (
                    <div className="mb-6 p-4 border border-gray-200 rounded-md bg-gray-50">
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Ajouter une langue</h3>
                      <div className="flex flex-col md:flex-row gap-3">
                        <Input
                          placeholder="Nom de la langue"
                          value={newLanguage}
                          onChange={(e) => setNewLanguage(e.target.value)}
                          className="flex-1"
                        />
                        <select
                          value={languageLevel}
                          onChange={(e) => setLanguageLevel(e.target.value as Language['level'])}
                          className="mt-1 block w-full md:w-48 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                        >
                          <option value="débutant">Débutant</option>
                          <option value="intermédiaire">Intermédiaire</option>
                          <option value="professionnel">Professionnel</option>
                          <option value="courant">Courant</option>
                          <option value="natif">Natif</option>
                        </select>
                        <Button onClick={addLanguage} className="md:w-auto">
                          Ajouter
                        </Button>
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {languages.map((language) => (
                      <div key={language.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-md">
                        <div className="flex items-center">
                          <span className="font-medium text-gray-900">{language.name}</span>
                          <Badge 
                            variant={getLanguageLevelBadgeVariant(language.level)}
                            className="ml-2"
                          >
                            {language.level}
                          </Badge>
                        </div>
                        {isEditing && (
                          <button 
                            onClick={() => removeLanguage(language.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
     
    </MainLayout>
  );
}