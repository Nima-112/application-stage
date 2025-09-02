// Types d'utilisateurs
export enum UserRole {
  ADMIN = 'ADMIN',
  RECRUITER = 'RECRUITER',
  CANDIDATE = 'CANDIDATE',
}

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  cnie?: string; // Carte Nationale d'Identité Électronique
  phone?: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Types pour les offres d'emploi
export interface JobOffer {
  id: string;
  title: string;
  description: string;
  requirements: string;
  location: string;
  salary?: string;
  company: string;
  recruiterId: string;
  status: 'OPEN' | 'CLOSED';
  createdAt: Date;
  updatedAt: Date;
  applications?: JobApplication[];
}

// Types pour les candidatures
export interface JobApplication {
  id: string;
  candidateId: string;
  jobOfferId: string;
  status: 'PENDING' | 'INTERVIEW_SCHEDULED' | 'INTERVIEW_COMPLETED' | 'ACCEPTED' | 'REJECTED';
  cv: string; // URL du CV
  coverLetter?: string;
  education: Education[];
  experience: Experience[];
  skills: Skill[];
  interviewScore?: number;
  interviewReport?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Types pour l'éducation
export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: Date;
  endDate?: Date;
  description?: string;
}

// Types pour l'expérience professionnelle
export interface Experience {
  id: string;
  company: string;
  position: string;
  location?: string;
  startDate: Date;
  endDate?: Date;
  description?: string;
}

// Types pour les compétences
export interface Skill {
  id: string;
  name: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
}

// Types pour l'entretien IA
export interface InterviewQuestion {
  id: string;
  question: string;
  type: 'TEXT' | 'QCM' | 'ORAL';
  options?: string[];
  correctAnswer?: string;
  category: 'GENERAL' | 'TECHNICAL' | 'BEHAVIORAL';
  skillRequired?: string;
}

export interface InterviewAnswer {
  id: string;
  questionId: string;
  answer: string;
  isCorrect?: boolean;
  score?: number;
}

export interface InterviewSession {
  id: string;
  applicationId: string;
  candidateId: string;
  jobOfferId: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  questions: InterviewQuestion[];
  answers: InterviewAnswer[];
  totalScore?: number;
  report?: string;
  recommendation?: string;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}