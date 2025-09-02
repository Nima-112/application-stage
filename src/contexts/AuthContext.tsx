'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserRole } from '@/types';
import { authAPI } from '@/services/api';

type AuthContextType = {
  isAuthenticated: boolean;
  userRole: UserRole | null;
  userName: string | null;
  userImage: string | null;
  userId: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Simuler la vérification de l'authentification au chargement
  useEffect(() => {
    // Dans une application réelle, cela serait une vérification avec un service d'authentification
    // ou une vérification de token dans localStorage/sessionStorage
    const checkAuth = () => {
      // Vérifier si l'utilisateur est déjà connecté (simulé)
      const storedAuth = localStorage.getItem('isAuthenticated');
      const storedRole = localStorage.getItem('userRole');
      const storedName = localStorage.getItem('userName');
      const storedUserId = localStorage.getItem('userId');
      
      if (storedAuth === 'true') {
        setIsAuthenticated(true);
        setUserRole(storedRole as UserRole);
        setUserName(storedName);
        setUserId(storedUserId);
        // Dans une application réelle, vous pourriez également charger l'image de profil
      }
    };
    
    checkAuth();
  }, []);

  // Fonction de connexion
  const login = async (email: string, password: string) => {
    try {
      // Appel à l'API d'authentification
      const response = await authAPI.login(email, password);
      
      // Stocker le token JWT
      localStorage.setItem('token', response.access_token);
      
      // Vérifier le token pour obtenir les informations de l'utilisateur
      const userData = await authAPI.testToken();
      
      // Mettre à jour l'état d'authentification
      setIsAuthenticated(true);
      setUserRole(userData.role as UserRole);
      setUserName(userData.name);
      setUserId(userData.id);
      if (userData.image) {
        setUserImage(userData.image);
      }
      
      // Stocker l'état d'authentification
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userRole', userData.role);
      localStorage.setItem('userName', userData.name);
      localStorage.setItem('userId', userData.id);
    } catch (error) {
      console.error('Erreur de connexion:', error);
      throw error;
    }
  };

  // Fonction de déconnexion
  const logout = async () => {
    try {
      // Appeler l'API pour informer le backend de la déconnexion
      await authAPI.logout();
      
      // Mettre à jour l'état local
      setIsAuthenticated(false);
      setUserRole(null);
      setUserName(null);
      setUserImage(null);
      setUserId(null);
      
      // Nettoyer le stockage
      localStorage.removeItem('token');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userName');
      localStorage.removeItem('userId');
      
      console.log('Déconnexion réussie');
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      // Même en cas d'erreur, on nettoie le stockage local
      localStorage.removeItem('token');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userName');
      localStorage.removeItem('userId');
      
      // Et on met à jour l'état local
      setIsAuthenticated(false);
      setUserRole(null);
      setUserName(null);
      setUserImage(null);
      setUserId(null);
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userRole, userName, userImage, userId, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}