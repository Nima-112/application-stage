'use client';

import { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';

export default function ParametresPage() {
  // Utiliser le contexte d'authentification
  const { isAuthenticated, userRole, userName } = useAuth();
  
  // Rediriger vers la page de connexion si l'utilisateur n'est pas authentifié
  useEffect(() => {
    // Dans une application réelle, vous utiliseriez ici un router pour rediriger
    // si (!isAuthenticated) {
    //   router.push('/auth/login');
    // }
  }, [isAuthenticated]);
  
  const [generalSettings, setGeneralSettings] = useState({
    language: 'fr',
    theme: 'light',
    notifications: true,
    emailNotifications: true,
    smsNotifications: false,
  });

  const [securitySettings, setSecuritySettings] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorAuth: false,
  });

  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: 'public',
    showEmail: true,
    showPhone: false,
    allowDataCollection: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');

  const handleGeneralChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    
    setGeneralSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSecurityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    
    setSecuritySettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handlePrivacyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    
    setPrivacySettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const validatePasswordChange = () => {
    const newErrors: Record<string, string> = {};
    
    if (securitySettings.newPassword && !securitySettings.currentPassword) {
      newErrors.currentPassword = 'Veuillez entrer votre mot de passe actuel';
    }
    
    if (securitySettings.newPassword && securitySettings.newPassword.length < 8) {
      newErrors.newPassword = 'Le mot de passe doit contenir au moins 8 caractères';
    }
    
    if (securitySettings.newPassword !== securitySettings.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveGeneral = () => {
    // Simuler une sauvegarde réussie
    setSuccessMessage('Paramètres généraux mis à jour avec succès');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleSaveSecurity = () => {
    if (!validatePasswordChange()) return;
    
    // Simuler une sauvegarde réussie
    setSuccessMessage('Paramètres de sécurité mis à jour avec succès');
    setTimeout(() => setSuccessMessage(''), 3000);
    
    // Réinitialiser les champs de mot de passe
    setSecuritySettings(prev => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }));
  };

  const handleSavePrivacy = () => {
    // Simuler une sauvegarde réussie
    setSuccessMessage('Paramètres de confidentialité mis à jour avec succès');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  return (
    <MainLayout>
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold mb-6">Paramètres</h1>
        
        {successMessage && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {successMessage}
          </div>
        )}
        
        {/* Paramètres généraux */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Paramètres généraux</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Select
                label="Langue"
                name="language"
                value={generalSettings.language}
                onChange={handleGeneralChange}
                options={[
                  { value: 'fr', label: 'Français' },
                  { value: 'en', label: 'English' },
                  { value: 'ar', label: 'العربية' },
                ]}
              />
              
              <Select
                label="Thème"
                name="theme"
                value={generalSettings.theme}
                onChange={handleGeneralChange}
                options={[
                  { value: 'light', label: 'Clair' },
                  { value: 'dark', label: 'Sombre' },
                  { value: 'system', label: 'Système' },
                ]}
              />
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="notifications"
                  name="notifications"
                  checked={generalSettings.notifications}
                  onChange={handleGeneralChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="notifications" className="text-sm font-medium text-gray-700">
                  Activer les notifications
                </label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="emailNotifications"
                  name="emailNotifications"
                  checked={generalSettings.emailNotifications}
                  onChange={handleGeneralChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="emailNotifications" className="text-sm font-medium text-gray-700">
                  Recevoir des notifications par email
                </label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="smsNotifications"
                  name="smsNotifications"
                  checked={generalSettings.smsNotifications}
                  onChange={handleGeneralChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="smsNotifications" className="text-sm font-medium text-gray-700">
                  Recevoir des notifications par SMS
                </label>
              </div>
              
              <div className="pt-4">
                <Button onClick={handleSaveGeneral}>Enregistrer les modifications</Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Paramètres de sécurité */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Sécurité</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                type="password"
                label="Mot de passe actuel"
                name="currentPassword"
                value={securitySettings.currentPassword}
                onChange={handleSecurityChange}
                error={errors.currentPassword}
              />
              
              <Input
                type="password"
                label="Nouveau mot de passe"
                name="newPassword"
                value={securitySettings.newPassword}
                onChange={handleSecurityChange}
                error={errors.newPassword}
              />
              
              <Input
                type="password"
                label="Confirmer le nouveau mot de passe"
                name="confirmPassword"
                value={securitySettings.confirmPassword}
                onChange={handleSecurityChange}
                error={errors.confirmPassword}
              />
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="twoFactorAuth"
                  name="twoFactorAuth"
                  checked={securitySettings.twoFactorAuth}
                  onChange={handleSecurityChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="twoFactorAuth" className="text-sm font-medium text-gray-700">
                  Activer l'authentification à deux facteurs
                </label>
              </div>
              
              <div className="pt-4">
                <Button onClick={handleSaveSecurity}>Mettre à jour le mot de passe</Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Paramètres de confidentialité */}
        <Card>
          <CardHeader>
            <CardTitle>Confidentialité</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Select
                label="Visibilité du profil"
                name="profileVisibility"
                value={privacySettings.profileVisibility}
                onChange={handlePrivacyChange}
                options={[
                  { value: 'public', label: 'Public' },
                  { value: 'contacts', label: 'Contacts uniquement' },
                  { value: 'private', label: 'Privé' },
                ]}
              />
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="showEmail"
                  name="showEmail"
                  checked={privacySettings.showEmail}
                  onChange={handlePrivacyChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="showEmail" className="text-sm font-medium text-gray-700">
                  Afficher mon email sur mon profil
                </label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="showPhone"
                  name="showPhone"
                  checked={privacySettings.showPhone}
                  onChange={handlePrivacyChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="showPhone" className="text-sm font-medium text-gray-700">
                  Afficher mon numéro de téléphone sur mon profil
                </label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="allowDataCollection"
                  name="allowDataCollection"
                  checked={privacySettings.allowDataCollection}
                  onChange={handlePrivacyChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="allowDataCollection" className="text-sm font-medium text-gray-700">
                  Autoriser la collecte de données pour améliorer l'expérience
                </label>
              </div>
              
              <div className="pt-4">
                <Button onClick={handleSavePrivacy}>Enregistrer les préférences</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}