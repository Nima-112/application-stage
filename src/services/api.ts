import axios from 'axios';
import { UserRole } from '@/types';

// Fonction utilitaire pour gérer les erreurs réseau de manière cohérente
async function handleNetworkError(error: any) {
  console.log('Erreur réseau - Pas de réponse:', error.request);
  try {
    // Tenter une requête simple pour vérifier si le serveur est en ligne
    await axios.get('http://localhost:8000/api/v1/', { timeout: 8000 });
    throw new Error('Erreur de connexion au serveur. Veuillez réessayer dans quelques instants.');
  } catch (pingError) {
    console.error('Détails de l\'erreur de ping:', pingError);
    throw new Error('Le serveur semble inaccessible. Veuillez vérifier que le backend est démarré sur le port 8000 et que votre connexion internet fonctionne.');
  }
}

// Fonction utilitaire pour gérer les erreurs d'authentification de manière cohérente
function handleAuthError(error: any) {
  // Vérifier si c'est une erreur d'authentification mais ne pas lancer d'erreur
  // pour permettre aux données du profil d'être récupérées même en cas d'erreur
  if (error.response && (error.response.status === 401 || (error.response.data.detail && error.response.data.detail.includes("credentials")))) {
    console.log('Erreur d\'authentification détectée:', error.response.data);
    // Ne pas lancer d'erreur ici pour permettre la récupération des données du profil
    return false;
  }
  return true; // Continuer le traitement normal de l'erreur
}

// Create an axios instance with default config
const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1/',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  withCredentials: true,
  timeout: 15000, // Augmenter le timeout par défaut à 15 secondes
});

// Add a request interceptor to include the auth token in requests
api.interceptors.request.use(
  (config) => {
    // Get the token from localStorage
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle authentication errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 401 Unauthorized errors globally
    if (error.response && error.response.status === 401) {
      console.log('Erreur d\'authentification détectée par l\'intercepteur');
      
      // Clear authentication data
      localStorage.removeItem('token');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userName');
      localStorage.removeItem('userId');
      
      // Create a custom error with a more user-friendly message
      const authError = new Error('Identifiants invalides. Veuillez vous reconnecter.');
      
      // If we're in a browser environment, redirect to login
      if (typeof window !== 'undefined') {
        // Store the current path to redirect back after login
        const currentPath = window.location.pathname + window.location.search;
        if (!currentPath.includes('/auth/login')) {
          // Add a small delay to allow the error to be logged
          setTimeout(() => {
            window.location.href = `/auth/login?redirect=${encodeURIComponent(currentPath)}`;
          }, 100);
        }
      }
      
      return Promise.reject(authError);
    }
    return Promise.reject(error);
  }
);

// Candidate Profile API calls
export const candidateAPI = {
  updateProfile: async (userData) => {
    try {
      const response = await api.put(`/users/me`, userData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          } catch (e) {
            return data;
          }
        }],
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la mise à jour du profil');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },
  
  updateCandidateDetails: async (candidateData) => {
    try {
      const response = await api.put(`/candidates/me`, candidateData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          } catch (e) {
            return data;
          }
        }],
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la mise à jour des détails du candidat');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },
  
  getCandidateProfile: async () => {
    try {
      const response = await api.get('/candidates/me/profile', {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          } catch (e) {
            return data;
          }
        }],
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        if (handleAuthError(error)) {
          throw new Error(error.response.data.detail || 'Erreur lors de la récupération du profil candidat');
        }
        return {};
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  createEducation: async (educationData: any) => {
    try {
      const response = await api.post('/candidates/me/educations/', educationData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la création de la formation');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  updateEducation: async (educationId: string, educationData: any) => {
    try {
      const response = await api.put(`/candidates/me/educations/${educationId}`, educationData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la mise à jour de la formation');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  deleteEducation: async (educationId: string) => {
    try {
      const response = await api.delete(`/candidates/me/educations/${educationId}`, {
        timeout: 15000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la suppression de la formation');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  createExperience: async (experienceData: any) => {
    try {
      const response = await api.post('/candidates/me/experiences/', experienceData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la création de l\'expérience');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  updateExperience: async (experienceId: string, experienceData: any) => {
    try {
      const response = await api.put(`/candidates/me/experiences/${experienceId}`, experienceData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la mise à jour de l\'expérience');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  deleteExperience: async (experienceId: string) => {
    try {
      const response = await api.delete(`/candidates/me/experiences/${experienceId}`, {
        timeout: 15000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la suppression de l\'expérience');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  createLanguage: async (languageData: any) => {
    try {
      const response = await api.post('/candidates/me/languages/', languageData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de l\'ajout de la langue');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  updateLanguage: async (languageId: string, languageData: any) => {
    try {
      const response = await api.put(`/candidates/me/languages/${languageId}`, languageData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la mise à jour de la langue');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  deleteLanguage: async (languageId: string) => {
    try {
      const response = await api.delete(`/candidates/me/languages/${languageId}`, {
        timeout: 15000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la suppression de la langue');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },

  uploadCv: async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post('/candidates/me/cv', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors du téléchargement du CV');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },
};

// Skills API calls
export const skillsAPI = {
  getSkills: async () => {
    try {
      const response = await api.get('/skills', {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          } catch (e) {
            return data;
          }
        }],
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        // Si handleAuthError retourne true, continuer avec le traitement normal de l'erreur
        if (handleAuthError(error)) {
          throw new Error(error.response.data.detail || 'Erreur lors de la récupération des compétences');
        }
        // Si c'est une erreur d'authentification, retourner un objet vide pour éviter de bloquer l'affichage
        return { skills: [] };
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },
};

// Recruiter API calls
export const recruiterAPI = {
  // Récupérer les statistiques du tableau de bord du recruteur
  getDashboardStats: async (recruiterId: string) => {
    try {
      // Comme il n'y a pas d'endpoint spécifique pour les statistiques, nous allons combiner plusieurs appels
      // 1. Récupérer les offres d'emploi du recruteur
      const jobOffersResponse = await api.get(`/job-offers/recruiter/${recruiterId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      
      // 2. Récupérer les candidatures pour les offres de ce recruteur
      const applicationsResponse = await api.get('/job-applications', {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      
      // Calculer les statistiques à partir des données récupérées
      const jobOffers = jobOffersResponse.data.job_offers || [];
      const applications = applicationsResponse.data.job_applications || [];
      
      // Filtrer les candidatures pour les offres de ce recruteur
      const recruiterApplications = applications.filter(app => {
        const jobOffer = jobOffers.find(offer => offer.id === app.job_offer_id);
        return jobOffer !== undefined;
      });
      
      // Calculer les statistiques
      const totalJobOffers = jobOffers.length;
      const activeJobOffers = jobOffers.filter(offer => offer.status === 'OPEN').length;
      const totalApplications = recruiterApplications.length;
      const newApplications = recruiterApplications.filter(app => app.status === 'PENDING').length;
      
      // Pour les statistiques plus avancées, nous simulons certaines valeurs
      // Dans une application réelle, ces données viendraient d'endpoints spécifiques
      const interviewsCompleted = Math.round(totalApplications * 0.4); // Simulation: 40% des candidatures ont eu un entretien
      const candidatesHired = Math.round(interviewsCompleted * 0.15); // Simulation: 15% des entretiens aboutissent à une embauche
      const averageApplicationsPerOffer = totalJobOffers > 0 ? (totalApplications / totalJobOffers).toFixed(2) : 0;
      const conversionRate = interviewsCompleted > 0 ? ((candidatesHired / interviewsCompleted) * 100).toFixed(1) : 0;
      
      return {
        totalJobOffers,
        activeJobOffers,
        totalApplications,
        newApplications,
        interviewsCompleted,
        candidatesHired,
        averageApplicationsPerOffer: parseFloat(averageApplicationsPerOffer as string),
        conversionRate: parseFloat(conversionRate as string),
      };
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la récupération des statistiques');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },
  
  // Récupérer les candidatures récentes
  getRecentApplications: async (recruiterId: string, limit: number = 5) => {
    try {
      // 1. Récupérer les offres d'emploi du recruteur
      const jobOffersResponse = await api.get(`/job-offers/recruiter/${recruiterId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      
      // 2. Récupérer les candidatures
      const applicationsResponse = await api.get('/job-applications', {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      
      const jobOffers = jobOffersResponse.data.job_offers || [];
      const applications = applicationsResponse.data.job_applications || [];
      
      // Filtrer les candidatures pour les offres de ce recruteur et récupérer les informations des candidats
      const recentApplications = [];
      
      for (const app of applications) {
        const jobOffer = jobOffers.find(offer => offer.id === app.job_offer_id);
        if (jobOffer) {
          // Récupérer les informations du candidat
          try {
            const candidateResponse = await api.get(`/users/${app.candidate_id}`);
            const candidate = candidateResponse.data;
            
            recentApplications.push({
              id: app.id,
              candidateName: candidate.name,
              jobTitle: jobOffer.title,
              date: app.created_at,
              status: app.status.toLowerCase(),
            });
            
            if (recentApplications.length >= limit) break;
          } catch (error) {
            console.log(`Erreur lors de la récupération du candidat ${app.candidate_id}:`, error);
          }
        }
      }
      
      // Trier par date (plus récent d'abord)
      return recentApplications.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors de la récupération des candidatures récentes');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },
  
  // Récupérer les offres d'emploi récentes
  getRecentJobOffers: async (recruiterId: string, limit: number = 5) => {
    try {
      const response = await api.get(`/job-offers/recruiter/${recruiterId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
      });
      
      const jobOffers = response.data.job_offers || [];
      
      // Transformer les données pour correspondre au format attendu par le frontend
      const recentJobOffers = jobOffers.map(offer => ({
        id: offer.id,
        title: offer.title,
        company: offer.company,
        location: offer.location,
        date: offer.created_at,
        applications: 0, // Cette information n'est pas disponible directement, il faudrait un autre appel API
        status: offer.status.toLowerCase(),
      }));
      
      // Trier par date (plus récent d'abord) et limiter le nombre
      return recentJobOffers
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, limit);
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        // Si handleAuthError retourne true, continuer avec le traitement normal de l'erreur
        if (handleAuthError(error)) {
          throw new Error(error.response.data.detail || 'Erreur lors de la récupération des offres récentes');
        }
        // Si c'est une erreur d'authentification, retourner un tableau vide pour éviter de bloquer l'affichage
        return [];
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },
};

// Auth API calls
export const authAPI = {
  login: async (email: string, password: string) => {
    try {
      // Convert to FormData as FastAPI expects form data for OAuth2
      const formData = new URLSearchParams();
      formData.append('username', email); // FastAPI OAuth2 expects 'username'
      formData.append('password', password);
      
      const response = await api.post('/auth/login', formData, {
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        // Pour la fonction login, on utilise un message spécifique pour les erreurs d'authentification
        if (error.response.status === 401 || (error.response.data.detail && error.response.data.detail.includes("credentials"))) {
          throw new Error("Identifiants invalides. Veuillez vérifier votre email et mot de passe.");
        } else {
          throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
        }
      } else if (error.request) {
        // Request was made but no response received
        await handleNetworkError(error);
      }
      
      throw error;
    }
  },
  logout: async () => {
    try {
      // Appeler l'endpoint de déconnexion du backend pour invalider le token
      const response = await api.post('/logout', {}, {
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      // Supprimer le token du localStorage est géré dans le contexte d'authentification
      return { success: true, ...response.data };
    } catch (error) {
      console.error('Logout error:', error);
      
      // Even with an error, we consider the logout successful on client side
      // But we still log the error for debugging purposes
      if (error.request) {
        console.log('Network Error - No response:', error.request);
      }
      
      return { success: true, message: 'Déconnexion locale réussie' };
    }
  },
  testToken: async () => {
    try {
      const response = await api.post('/auth/login/test-token', {}, {
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Test token error:', error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
};

// Users API calls
export const usersAPI = {
  getUsers: async (skip = 0, limit = 100) => {
    try {
      const response = await api.get(`/users?skip=${skip}&limit=${limit}`, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => data],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error('Get users error:', error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  getUser: async (userId: string) => {
    try {
      const response = await api.get(`/users/${userId}`, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => data],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error(`Get user ${userId} error:`, error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  createUser: async (userData: {
    email: string;
    name: string;
    role: string;
    password: string;
    confirm_password: string;
    cnie?: string;
    phone?: string;
    address?: string;
    city?: string;
    nationality?: string;
    skills?: string;
    bio?: string;
    image?: string;
  }) => {
    try {
      // Log des données envoyées pour le débogage
      console.log('Données utilisateur envoyées:', userData);
      
      // Make sure confirm_password is included in userData if the backend expects it
      const dataToSend = { ...userData };
      if (!dataToSend.confirm_password) {
        dataToSend.confirm_password = dataToSend.password;
      }

      // Utiliser l'instance axios configurée avec withCredentials et un timeout plus long
      // Définir explicitement les en-têtes pour éviter les problèmes CORS
      const response = await axios.post('http://localhost:8000/api/v1/users/', dataToSend, { 
        timeout: 30000, // Augmenter le timeout à 30 secondes
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        withCredentials: true,
        // Désactiver les transformations automatiques pour éviter les problèmes de parsing
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      
      return response.data;
    } catch (error) {
      console.error('Create user error:', error);
      
      // Vérifier si c'est une erreur axios avec une réponse du serveur
      if (error.response && error.response.data) {
        // Vérifier si c'est une erreur d'email déjà existant
        if (error.response.data.detail && error.response.data.detail.includes('email already exists')) {
          throw new Error('Cet email est déjà utilisé. Veuillez en utiliser un autre.');
        }
        // Sinon, renvoyer le message d'erreur du serveur
        throw new Error(error.response.data.detail || `Erreur HTTP: ${error.response.status}`);
      } else if (error.request) {
        // La requête a été faite mais pas de réponse reçue
        await handleNetworkError(error);
      }
      
      throw error;
    }
  },
  updateUser: async (userId: string, userData: any) => {
    try {
      const response = await api.put(`/users/${userId}`, userData, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error(`Update user ${userId} error:`, error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  deleteUser: async (userId: string) => {
    try {
      const response = await api.delete(`/users/${userId}`, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Delete user ${userId} error:`, error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  updateUserMe: async (userData: any) => {
    try {
      const response = await api.put(`/users/me`, userData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000,
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          } catch (e) {
            return data;
          }
        }],
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        const errorMessage = typeof error.response.data.detail === 'string'
          ? error.response.data.detail
          : JSON.stringify(error.response.data.detail);
        throw new Error(errorMessage || 'Erreur lors de la mise à jour du profil utilisateur');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },
  uploadProfilePicture: async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post('/users/me/photo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        console.log('Erreur de réponse du serveur:', error.response.data);
        throw new Error(error.response.data.detail || 'Erreur lors du téléchargement de la photo de profil');
      } else if (error.request) {
        return handleNetworkError(error);
      } else {
        console.log('Erreur lors de la configuration de la requête:', error.message);
        throw new Error('Erreur lors de la configuration de la requête');
      }
    }
  },
};

// Job Offers API calls
export const jobOffersAPI = {
  getJobOffers: async (skip = 0, limit = 100, status?: string) => {
    try {
      // Construire l'URL avec les paramètres de pagination et de filtrage
      let url = `/job-offers/?skip=${skip}&limit=${limit}`;
      if (status) {
        url += `&status=${status}`;
      }
      
      const response = await api.get(url, { 
        timeout: 15000, // Augmenter le timeout à 15 secondes
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Get job offers error:', error);
      
      // Vérifier si c'est une erreur axios avec une réponse du serveur
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // La requête a été faite mais aucune réponse n'a été reçue
        console.log('Network Error - No response:', error.request);
        throw new Error('Erreur de connexion au serveur. Veuillez vérifier votre connexion internet et réessayer.');
      }
      
      throw error;
    }
  },
  getJobOffersByRecruiter: async (recruiterId: string, skip = 0, limit = 100, status?: string) => {
    try {
      // Construire l'URL avec les paramètres de pagination et de filtrage
      let url = `/job-offers/recruiter/${recruiterId}?skip=${skip}&limit=${limit}`;
      if (status) {
        url += `&status=${status}`;
      }
      
      const response = await api.get(url, { 
        timeout: 15000, // Augmenter le timeout à 15 secondes
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Get job offers by recruiter error:', error);
      throw error;
    }
  },
  getJobOffer: async (jobOfferId: string) => {
    try {
      const response = await api.get(`/job-offers/${jobOfferId}`, { 
        timeout: 15000, // Augmenter le timeout à 15 secondes
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => data],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      
      return response.data;
    } catch (error) {
      console.error(`Get job offer ${jobOfferId} error:`, error);
      if (error.response) {
        // Si handleAuthError retourne true, continuer avec le traitement normal de l'erreur
        if (handleAuthError(error)) {
          throw new Error(error.response.data.detail || `Erreur lors de la récupération de l'offre d'emploi ${jobOfferId}`);
        }
        // Si c'est une erreur d'authentification, retourner un objet vide pour éviter de bloquer l'affichage
        return {};
      }
      throw error;
    }
  },
  createJobOffer: async (jobOfferData: any) => {
    try {
      const response = await api.post('/job-offers/', jobOfferData, { 
        timeout: 30000, // Augmenter le timeout à 30 secondes
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error('Create job offer error:', error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  updateJobOffer: async (jobOfferId: string, jobOfferData: any) => {
    try {
      const response = await api.put(`/job-offers/${jobOfferId}`, jobOfferData, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error(`Update job offer ${jobOfferId} error:`, error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  deleteJobOffer: async (jobOfferId: string) => {
    try {
      const response = await api.delete(`/job-offers/${jobOfferId}`, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Delete job offer ${jobOfferId} error:`, error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
};

// Job Applications API calls
export const jobApplicationsAPI = {
  getJobApplications: async (skip = 0, limit = 100, status?: string) => {
    try {
      let url = `/job-applications?skip=${skip}&limit=${limit}`;
      if (status) {
        url += `&status=${status}`;
      }
      const response = await api.get(url, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => data],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error('Get job applications error:', error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  getJobApplication: async (jobApplicationId: string) => {
    try {
      const response = await api.get(`/job-applications/${jobApplicationId}`, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => data],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error(`Get job application ${jobApplicationId} error:`, error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  createJobApplication: async (jobApplicationData: any) => {
    try {
      const response = await api.post('/job-applications/', jobApplicationData, { 
        timeout: 30000, // Augmenter le timeout à 30 secondes
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error('Create job application error:', error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  updateJobApplication: async (jobApplicationId: string, jobApplicationData: any) => {
    try {
      const response = await api.put(`/job-applications/${jobApplicationId}`, jobApplicationData, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => JSON.stringify(data)],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error(`Update job application ${jobApplicationId} error:`, error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  deleteJobApplication: async (jobApplicationId: string) => {
    try {
      const response = await api.delete(`/job-applications/${jobApplicationId}`, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Delete job application ${jobApplicationId} error:`, error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
};

// End of recruiterAPI implementation

// Interviews API calls
export const interviewsAPI = {
  getInterviews: async (skip = 0, limit = 100) => {
    try {
      const response = await api.get(`/interviews?skip=${skip}&limit=${limit}`, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => data],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error('Get interviews error:', error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
  getInterview: async (interviewId: string) => {
    try {
      const response = await api.get(`/interviews/${interviewId}`, { 
        timeout: 15000, // Increase timeout to 15 seconds
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // Disable automatic transformations to prevent parsing issues
        transformRequest: [(data) => data],
        transformResponse: [(data) => {
          try {
            return JSON.parse(data);
          }
          catch (e) {
            return data;
          }
        }]
      });
      return response.data;
    } catch (error) {
      console.error(`Get interview ${interviewId} error:`, error);
      
      // Check if it's an axios error with a server response
      if (error.response && error.response.data) {
        throw new Error(error.response.data.detail || `HTTP Error: ${error.response.status}`);
      } else if (error.request) {
        // Request was made but no response received
        console.log('Network Error - No response:', error.request);
        throw new Error('Server connection error. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  },
};

export default api;