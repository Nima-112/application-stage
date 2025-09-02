import { jobApplicationsAPI, jobOffersAPI, interviewsAPI } from './api';

export interface EnrichedJobApplication {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  applicationDate: string;
  status: string;
  interviewDate: string | null;
  interviewScore: number | null;
  jobDescription: string;
  matchPercentage: number;
  feedback: string | null;
  salary: string;
  contractType: string;
  cv: string;
  coverLetter: string | null;
  jobOfferId: string;
  candidateId: string;
  requirements: string[];
  benefits: string[];
  interviewDuration: number | null;
  interviewType: string | null;
  interviewStatus: string | null;
}

export interface EnrichedInterview {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  applicationId: string;
  interviewDate: string;
  status: string;
  duration: number;
  type: string;
  score: number | null;
  feedback: string | null;
  jobOfferId: string;
}

export class CandidateApplicationsService {
  /**
   * Récupère toutes les candidatures enrichies avec les détails des offres d'emploi
   */
  static async getEnrichedApplications(): Promise<EnrichedJobApplication[]> {
    try {
      // Récupérer toutes les candidatures
      const applicationsResponse = await jobApplicationsAPI.getJobApplications();
      const applicationsData = applicationsResponse.job_applications || [];
      
      // Enrichir chaque candidature avec les détails de l'offre d'emploi
      const enrichedApplications = await Promise.all(
        applicationsData.map(async (app) => {
          try {
            // Récupérer les détails de l'offre d'emploi
            const jobOfferDetails = await jobOffersAPI.getJobOffer(app.job_offer_id);
            
            // Récupérer les informations d'entretien si disponibles
            let interviewDetails = null;
            if (app.status === 'INTERVIEW_SCHEDULED' || app.status === 'INTERVIEW_COMPLETED') {
              try {
                const interviewsResponse = await interviewsAPI.getInterviews();
                const appInterviews = interviewsResponse.interviews?.filter(
                  interview => interview.job_application_id === app.id
                ) || [];
                if (appInterviews.length > 0) {
                  interviewDetails = appInterviews[0];
                }
              } catch (interviewError) {
                console.log('Pas d\'entretien trouvé pour cette candidature:', interviewError);
              }
            }
            
            return {
              id: app.id,
              jobTitle: jobOfferDetails.title || 'Titre non disponible',
              company: jobOfferDetails.company || 'Entreprise non disponible',
              location: jobOfferDetails.location || 'Lieu non disponible',
              applicationDate: app.created_at,
              status: this.mapApiStatusToFrontend(app.status),
              interviewDate: interviewDetails?.start_time || null,
              interviewScore: app.interview_score || interviewDetails?.total_score || null,
              jobDescription: jobOfferDetails.description || 'Description non disponible',
              matchPercentage: this.calculateMatchPercentage(app, jobOfferDetails),
              feedback: app.interview_report || interviewDetails?.report || null,
              salary: jobOfferDetails.salary || 'Non spécifié',
              contractType: jobOfferDetails.job_type || 'Non spécifié',
              cv: app.cv,
              coverLetter: app.cover_letter,
              jobOfferId: app.job_offer_id,
              candidateId: app.candidate_id,
              requirements: jobOfferDetails.requirements || [],
              benefits: jobOfferDetails.benefits || [],
              interviewDuration: interviewDetails?.duration || null,
              interviewType: interviewDetails?.type || null,
              interviewStatus: interviewDetails?.status || null,
            };
          } catch (error) {
            console.error(`Erreur lors du chargement des détails pour la candidature ${app.id}:`, error);
            // Retourner une candidature avec des données partielles
            return {
              id: app.id,
              jobTitle: 'Titre non disponible',
              company: 'Entreprise non disponible',
              location: 'Lieu non disponible',
              applicationDate: app.created_at,
              status: this.mapApiStatusToFrontend(app.status),
              interviewDate: null,
              interviewScore: app.interview_score || null,
              jobDescription: 'Description non disponible',
              matchPercentage: 0,
              feedback: app.interview_report || null,
              salary: 'Non spécifié',
              contractType: 'Non spécifié',
              cv: app.cv,
              coverLetter: app.cover_letter,
              jobOfferId: app.job_offer_id,
              candidateId: app.candidate_id,
              requirements: [],
              benefits: [],
              interviewDuration: null,
              interviewType: null,
              interviewStatus: null,
            };
          }
        })
      );
      
      return enrichedApplications;
    } catch (error) {
      console.error('Erreur lors du chargement des candidatures enrichies:', error);
      throw new Error('Impossible de charger les candidatures');
    }
  }

  /**
   * Récupère les entretiens enrichis à partir des candidatures
   */
  static async getEnrichedInterviews(): Promise<EnrichedInterview[]> {
    try {
      const applications = await this.getEnrichedApplications();
      
      // Créer les données d'entretien à partir des candidatures enrichies
      const interviewsData = applications
        .filter(app => app.interviewDate || app.status === 'interviewed' || app.status === 'accepted' || app.status === 'rejected')
        .map(app => ({
          id: `interview-${app.id}`,
          jobTitle: app.jobTitle,
          company: app.company,
          location: app.location,
          applicationId: app.id,
          interviewDate: app.interviewDate || app.applicationDate,
          status: app.interviewStatus || this.mapInterviewStatus(app.status),
          duration: app.interviewDuration || 45,
          type: app.interviewType || 'virtual',
          score: app.interviewScore,
          feedback: app.feedback,
          jobOfferId: app.jobOfferId,
        }));
      
      return interviewsData;
    } catch (error) {
      console.error('Erreur lors du chargement des entretiens enrichis:', error);
      throw new Error('Impossible de charger les entretiens');
    }
  }

  /**
   * Récupère une candidature enrichie par ID
   */
  static async getEnrichedApplicationById(applicationId: string): Promise<EnrichedJobApplication | null> {
    try {
      const applications = await this.getEnrichedApplications();
      return applications.find(app => app.id === applicationId) || null;
    } catch (error) {
      console.error(`Erreur lors du chargement de la candidature ${applicationId}:`, error);
      return null;
    }
  }

  /**
   * Calcule le pourcentage de correspondance entre un candidat et une offre
   */
  private static calculateMatchPercentage(application: any, jobOffer: any): number {
    let score = 70; // Score de base
    
    // Bonus pour les compétences correspondantes
    if (application.skills && jobOffer.required_skills) {
      const matchingSkills = application.skills.filter((skill: string) => 
        jobOffer.required_skills.includes(skill)
      );
      score += (matchingSkills.length / jobOffer.required_skills.length) * 20;
    }
    
    // Bonus pour l'expérience
    if (application.yearsOfExperience && jobOffer.min_experience) {
      if (parseInt(application.yearsOfExperience) >= parseInt(jobOffer.min_experience)) {
        score += 10;
      }
    }
    
    return Math.min(Math.floor(score), 100);
  }

  /**
   * Mappe les statuts de l'API vers les statuts du frontend
   */
  private static mapApiStatusToFrontend(apiStatus: string): string {
    switch (apiStatus) {
      case 'PENDING': return 'pending';
      case 'INTERVIEW_SCHEDULED': return 'pending';
      case 'INTERVIEW_COMPLETED': return 'interviewed';
      case 'ACCEPTED': return 'accepted';
      case 'REJECTED': return 'rejected';
      default: return 'pending';
    }
  }

  /**
   * Mappe le statut d'entretien
   */
  private static mapInterviewStatus(applicationStatus: string): string {
    switch (applicationStatus) {
      case 'interviewed': return 'completed';
      case 'accepted': return 'completed';
      case 'rejected': return 'completed';
      case 'pending': return 'scheduled';
      default: return 'scheduled';
    }
  }
}
