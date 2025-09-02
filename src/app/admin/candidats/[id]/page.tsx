'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';

export default function CandidateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const candidateId = params.id as string;
  
  // États pour les données du candidat et le chargement
  const [candidate, setCandidate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Simuler le chargement des données depuis une API
  useEffect(() => {
    const fetchCandidate = async () => {
      setLoading(true);
      try {
        // Dans une application réelle, cela serait un appel API
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Données simulées pour le candidat
        const candidateData = {
          id: candidateId,
          firstName: 'Ahmed',
          lastName: 'Benjelloun',
          email: 'ahmed.benjelloun@example.com',
          phone: '0623456789',
          cnie: 'AB123456',
          city: 'Casablanca',
          address: '123 Avenue Hassan II',
          dateOfBirth: '1992-05-15',
          gender: 'male',
          education: [
            { degree: 'Master en Design UX', institution: 'École Nationale des Arts', year: '2018' },
            { degree: 'Licence en Design Graphique', institution: 'Université Mohammed V', year: '2016' },
          ],
          experience: [
            { position: 'UX Designer Senior', company: 'DigitalAgency', duration: '2020-2023' },
            { position: 'Designer UI/UX', company: 'TechStartup', duration: '2018-2020' },
          ],
          skills: ['UI Design', 'UX Research', 'Figma', 'Adobe XD', 'Prototypage'],
          languages: ['Français', 'Anglais', 'Arabe'],
          bio: 'Designer UX/UI avec 5 ans d\'expérience dans la conception d\'interfaces utilisateur centrées sur l\'utilisateur.',
          status: 'active',
          registrationDate: '2023-01-10',
          lastLogin: '2023-06-15',
          applications: [
            { jobId: '201', jobTitle: 'UX Designer', company: 'TechRecruit', date: '2023-06-14', status: 'interviewed' },
            { jobId: '202', jobTitle: 'UI/UX Designer', company: 'DigitalCorp', date: '2023-06-10', status: 'rejected' },
          ],
          profileImage: '/images/candidates/ahmed-benjelloun.jpg',
        };
        
        setCandidate(candidateData);
        setFormData(candidateData);
      } catch (error) {
        console.error('Erreur lors du chargement des données du candidat:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCandidate();
  }, [candidateId]);
  
  // Gérer les changements dans le formulaire
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
    
    // Effacer l'erreur lorsque l'utilisateur commence à taper
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  // Valider le formulaire
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Le prénom est requis';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Le nom est requis';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Format d\'email invalide';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Le numéro de téléphone est requis';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Soumettre le formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      // Simuler une mise à jour réussie
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Dans une application réelle, vous appelleriez votre API de mise à jour ici
      // const response = await updateCandidate(formData);
      
      setCandidate(formData);
      setIsEditing(false);
      setSuccessMessage('Profil du candidat mis à jour avec succès!');
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (error) {
      console.error('Erreur de mise à jour du profil:', error);
      setErrors({
        form: 'Échec de la mise à jour. Veuillez réessayer.',
      });
    }
  };
  
  // Annuler l'édition
  const handleCancel = () => {
    setFormData(candidate);
    setIsEditing(false);
    setErrors({});
  };
  
  // Supprimer le candidat
  const handleDelete = async () => {
    setIsDeleting(true);
    
    try {
      // Simuler une suppression réussie
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Dans une application réelle, vous appelleriez votre API de suppression ici
      // await deleteCandidate(candidateId);
      
      // Rediriger vers la liste des candidats
      router.push('/admin/candidats');
    } catch (error) {
      console.error('Erreur lors de la suppression du candidat:', error);
      setDeleteConfirmation(false);
      setErrors({
        form: 'Échec de la suppression. Veuillez réessayer.',
      });
    } finally {
      setIsDeleting(false);
    }
  };
  
  // Convertir un candidat en recruteur
  const handleConvertToRecruiter = async () => {
    try {
      // Simuler une conversion réussie
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Dans une application réelle, vous appelleriez votre API de conversion ici
      // await convertToRecruiter(candidateId);
      
      setSuccessMessage('Le candidat a été converti en recruteur avec succès!');
      
      // Mettre à jour le statut localement
      setCandidate((prev: any) => ({
        ...prev,
        role: 'recruiter',
      }));
      
      // Effacer le message de succès après 3 secondes
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (error) {
      console.error('Erreur lors de la conversion du candidat en recruteur:', error);
      setErrors({
        form: 'Échec de la conversion. Veuillez réessayer.',
      });
    }
  };
  
  // Afficher un état de chargement
  if (loading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </MainLayout>
    );
  }
  
  // Afficher un message si le candidat n'est pas trouvé
  if (!candidate) {
    return (
      <MainLayout>
        <div className="bg-gray-50 py-12">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Candidat non trouvé</h1>
              <p className="text-gray-600 mb-6">Le candidat que vous recherchez n'existe pas ou a été supprimé.</p>
              <Button onClick={() => router.push('/admin/candidats')}>Retour à la liste des candidats</Button>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }
  
  return (
    <MainLayout>
      <div className="bg-gray-50 py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {/* En-tête avec actions */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Détails du candidat
              </h1>
              <p className="text-gray-600 mt-1">ID: {candidateId}</p>
            </div>
            <div className="mt-4 sm:mt-0 flex flex-wrap gap-2">
              {!isEditing ? (
                <>
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="outline"
                    className="bg-white"
                  >
                    Modifier
                  </Button>
                  <Button
                    onClick={handleConvertToRecruiter}
                    variant="outline"
                    className="bg-white"
                  >
                    Convertir en recruteur
                  </Button>
                  <Button
                    onClick={() => setDeleteConfirmation(true)}
                    variant="destructive"
                  >
                    Supprimer
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    className="bg-white"
                  >
                    Annuler
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    className="bg-primary-500 hover:bg-primary-600 text-white"
                  >
                    Enregistrer
                  </Button>
                </>
              )}
            </div>
          </div>
          
          {/* Messages de succès ou d'erreur */}
          {successMessage && (
            <div className="mb-6 p-3 bg-green-100 text-green-800 rounded-md">
              {successMessage}
            </div>
          )}
          
          {errors.form && (
            <div className="mb-6 p-3 bg-red-100 text-red-800 rounded-md">
              {errors.form}
            </div>
          )}
          
          {/* Modale de confirmation de suppression */}
          {deleteConfirmation && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full">
                <h2 className="text-xl font-bold mb-4">Confirmer la suppression</h2>
                <p className="mb-6">Êtes-vous sûr de vouloir supprimer ce candidat ? Cette action est irréversible.</p>
                <div className="flex justify-end space-x-2">
                  <Button
                    onClick={() => setDeleteConfirmation(false)}
                    variant="outline"
                    disabled={isDeleting}
                  >
                    Annuler
                  </Button>
                  <Button
                    onClick={handleDelete}
                    variant="destructive"
                    disabled={isDeleting}
                  >
                    {isDeleting ? 'Suppression...' : 'Supprimer'}
                  </Button>
                </div>
              </div>
            </div>
          )}
          
          {/* Informations du candidat */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Colonne de gauche - Informations personnelles */}
            <div className="md:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informations personnelles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                      value={formData.cnie}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                    <Input
                      label="Ville"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                    <Input
                      label="Date de naissance"
                      name="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                    <Select
                      label="Genre"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      disabled={!isEditing}
                      options={[
                        { value: 'male', label: 'Homme' },
                        { value: 'female', label: 'Femme' },
                        { value: 'other', label: 'Autre' },
                      ]}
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
                        rows={4}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Compétences et langues */}
              <Card>
                <CardHeader>
                  <CardTitle>Compétences et langues</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Compétences</h3>
                      <div className="flex flex-wrap gap-2">
                        {formData.skills.map((skill: string) => (
                          <Badge key={skill} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Langues</h3>
                      <div className="flex flex-wrap gap-2">
                        {formData.languages.map((language: string) => (
                          <Badge key={language} variant="outline">{language}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Candidatures */}
              <Card>
                <CardHeader>
                  <CardTitle>Candidatures</CardTitle>
                </CardHeader>
                <CardContent>
                  {formData.applications.length > 0 ? (
                    <div className="space-y-4">
                      {formData.applications.map((application: any) => (
                        <div key={application.jobId} className="border rounded-md p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-medium text-gray-900">{application.jobTitle}</h3>
                              <p className="text-sm text-gray-600">{application.company}</p>
                              <p className="text-sm text-gray-500 mt-1">
                                Postuler le {new Date(application.date).toLocaleDateString('fr-FR')}
                              </p>
                            </div>
                            <Badge
                              variant={
                                application.status === 'interviewed' ? 'info' :
                                application.status === 'rejected' ? 'destructive' :
                                application.status === 'hired' ? 'success' : 'secondary'
                              }
                            >
                              {application.status === 'interviewed' ? 'Entretien' :
                               application.status === 'rejected' ? 'Refusé' :
                               application.status === 'hired' ? 'Embauché' : 'En attente'}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">Aucune candidature trouvée</p>
                  )}
                </CardContent>
              </Card>
            </div>
            
            {/* Colonne de droite - Photo de profil, éducation et expérience */}
            <div className="space-y-6">
              {/* Photo de profil */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center">
                    <img
                      src={candidate.profileImage || 'https://via.placeholder.com/150'}
                      alt={`${candidate.firstName} ${candidate.lastName}`}
                      className="h-32 w-32 rounded-full object-cover mb-4"
                    />
                    <h3 className="font-medium text-lg text-gray-900">
                      {candidate.firstName} {candidate.lastName}
                    </h3>
                    <p className="text-gray-600">{candidate.email}</p>
                    <div className="mt-4">
                      <Badge variant="secondary">Candidat</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Éducation */}
              <Card>
                <CardHeader>
                  <CardTitle>Éducation</CardTitle>
                </CardHeader>
                <CardContent>
                  {formData.education.map((edu: any, index: number) => (
                    <div key={index} className="mb-3 last:mb-0">
                      <h3 className="font-medium text-gray-900">{edu.degree}</h3>
                      <p className="text-sm text-gray-600">{edu.institution}</p>
                      <p className="text-sm text-gray-500">{edu.year}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
              
              {/* Expérience */}
              <Card>
                <CardHeader>
                  <CardTitle>Expérience</CardTitle>
                </CardHeader>
                <CardContent>
                  {formData.experience.map((exp: any, index: number) => (
                    <div key={index} className="mb-3 last:mb-0">
                      <h3 className="font-medium text-gray-900">{exp.position}</h3>
                      <p className="text-sm text-gray-600">{exp.company}</p>
                      <p className="text-sm text-gray-500">{exp.duration}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
              
              {/* Informations du compte */}
              <Card>
                <CardHeader>
                  <CardTitle>Informations du compte</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Statut</span>
                      <Badge
                        variant={formData.status === 'active' ? 'success' : 'destructive'}
                      >
                        {formData.status === 'active' ? 'Actif' : 'Inactif'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Date d'inscription</span>
                      <span className="font-medium">{new Date(formData.registrationDate).toLocaleDateString('fr-FR')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Dernière connexion</span>
                      <span className="font-medium">{new Date(formData.lastLogin).toLocaleDateString('fr-FR')}</span>
                    </div>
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