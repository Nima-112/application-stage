'use client';

import { useState, useEffect, useRef, memo, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';

/* Animations CSS */
const styles = {
  '@keyframes float': {
    '0%': { transform: 'translateY(0px)' },
    '50%': { transform: 'translateY(-10px)' },
    '100%': { transform: 'translateY(0px)' }
  },
  '@keyframes pulse': {
    '0%': { opacity: 0.6 },
    '50%': { opacity: 1 },
    '100%': { opacity: 0.6 }
  },
  '@keyframes fadeIn': {
    'from': { opacity: 0, transform: 'translateY(10px)' },
    'to': { opacity: 1, transform: 'translateY(0)' }
  },
  '@keyframes typing': {
    'from': { width: 0 },
    'to': { width: '100%' }
  },
  '.animate-float': {
    animation: 'float 3s ease-in-out infinite'
  },
  '.animate-pulse': {
    animation: 'pulse 2s ease-in-out infinite'
  },
  '.animate-fadeIn': {
    animation: 'fadeIn 0.5s ease-out forwards'
  },
  '.animate-typing': {
    animation: 'typing 1s steps(30, end)'
  }
};
import { useParams, useRouter } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { UserRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

export default function InterviewPage() {
  const params = useParams();
  const router = useRouter();
  const auth = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isInterviewStarted, setIsInterviewStarted] = useState(false);
  const [isInterviewCompleted, setIsInterviewCompleted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  
  // Log l'état actuel de currentQuestion à chaque changement
  useEffect(() => {
    console.log('État actuel de currentQuestion:', currentQuestion);
  }, [currentQuestion]);
  const [userAnswers, setUserAnswers] = useState<Record<string, any>>({});
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes en secondes
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  
  // État initial pour les données de l'entretien
  const [interviewData, setInterviewData] = useState({
    id: '',
    jobTitle: '',
    company: '',
    candidateName: '',
    duration: 0,
    totalQuestions: 0,
    questions: [],
  });

  // Initialiser les messages avec un message de bienvenue vide qui sera mis à jour
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      id: Date.now(),
      sender: 'bot',
      content: {
        text: 'Chargement de votre entretien...',
        buttons: [{ text: "Commencer l'entretien", action: 'start_interview' }],
      },
      type: 'start'
    },
    {
      id: Date.now() + 1,
      sender: 'bot',
      content: 'Cet entretien comporte plusieurs questions. Prenez votre temps pour répondre.',
      type: 'guide'
    },
    {
      id: Date.now() + 2,
      sender: 'bot',
      content: "Cliquez sur \"Commencer l'entretien\" quand vous êtes prêt.",
      type: 'guide'
    }
  ]);

  // Ajouter un message
  const addMessage = useCallback((sender: 'user' | 'bot', content: any, type: 'text' | 'qcm' | 'oral' | 'start' | 'guide' | 'audio' = 'text') => {
    // Créer un nouvel objet message avec un ID unique pour faciliter la suppression
    // Utiliser un ID plus stable pour éviter les problèmes de rendu
    const newMessage = { id: Date.now() + (Math.random() * 1000), sender, content, type };
    
    // Utiliser une fonction pour mettre à jour l'état de manière fiable
    setChatMessages(prev => [...prev, newMessage]);
    
    // Retourner l'ID du message pour référence future
    return newMessage.id;
  }, []); // Pas de dépendances pour éviter les problèmes de fermeture

  // Effet pour mettre à jour le message de bienvenue une fois les données chargées
  useEffect(() => {
    if (interviewData.jobTitle && interviewData.company) {
      // Mettre à jour le premier message avec les informations correctes
      setChatMessages(prev => {
        const updated = [...prev];
        if (updated.length > 0 && updated[0].type === 'start') {
          updated[0] = {
            ...updated[0],
            content: {
              text: `Bonjour et bienvenue à votre entretien virtuel pour le poste de ${interviewData.jobTitle} chez ${interviewData.company}. Êtes-vous prêt à commencer ?`,
              buttons: [{ text: "Commencer l'entretien", action: 'start_interview' }],
            }
          };
        }
        return updated;
      });
    }
  }, [interviewData.jobTitle, interviewData.company]);
  
  // Effet pour faire défiler automatiquement le chat vers le bas lorsque les messages changent
  useEffect(() => {
    const chatContainer = document.getElementById('chat-container');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [chatMessages]);

  // Vérifier l'authentification
  // useEffect(() => {
  //   if (!auth.isAuthenticated || auth.userRole !== UserRole.CANDIDATE) {
  //     router.push('/auth/login');
  //   }
  // }, [auth.isAuthenticated, auth.userRole, router]);

  // Effet pour charger les données de l'entretien en fonction de l'ID de l'offre
  useEffect(() => {
    const fetchInterviewData = async () => {
      setIsLoading(true);
      try {
        // Dans une application réelle, vous feriez un appel API ici
        // Simuler un délai de chargement
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simuler des données différentes en fonction de l'ID
        const jobTitle = params.id === '1' ? 'Développeur Full Stack' : 'Développeur Frontend React';
        const company = params.id === '1' ? 'TechCorp' : 'Société ABC';
        
        // Questions simulées pour l'entretien
        const questions = [
          {
            id: '1',
            type: 'text',
            question: 'Présentez-vous en quelques phrases.',
            expectedDuration: 60, // secondes
          },
          {
            id: '2',
            type: 'oral',
            question: 'Parlez-moi de votre expérience avec React.',
            expectedDuration: 90, // secondes
          },
          {
            id: '3',
            type: 'text',
            question: 'Quelles sont vos principales qualités professionnelles ?',
            expectedDuration: 60, // secondes
          },
          {
            id: '4',
            type: 'oral',
            question: 'Décrivez un projet difficile sur lequel vous avez travaillé et comment vous avez surmonté les défis.',
            expectedDuration: 60, // secondes
          },
          {
            id: '5',
            type: 'oral',
            question: 'Expliquez comment vous aborderiez l\'optimisation des performances d\'une application React.',
            expectedDuration: 120, // secondes
          },
        ];
        
        setInterviewData({
          id: params.id as string,
          jobTitle,
          company,
          candidateName: 'Mohammed El Amrani',
          duration: 30, // minutes
          totalQuestions: questions.length,
          questions: questions
        });
      } catch (error) {
        console.error('Erreur lors du chargement des données de l\'entretien:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (params.id) {
      fetchInterviewData();
    }
  }, [params.id]);

  // Formater le temps restant
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  // Démarrer l'entretien
  // Utiliser useCallback pour éviter les recréations inutiles de cette fonction
  const startInterview = useCallback(() => {
    if (!interviewData?.questions?.length) {
      addMessage('bot', 'Désolé, aucune question n\'est disponible pour cet entretien. Veuillez réessayer plus tard.', 'text');
      return;
    }
    
    // Réinitialiser complètement l'état
    setUserAnswers({});
    
    // Définir la première question
    const firstQuestion = interviewData.questions[0];
    
    // Ajouter le message du bot pour la première question
    addMessage('bot', firstQuestion.question, firstQuestion.type as any);
    
    // Mettre à jour tous les états en une seule fois
    setCurrentStep(1);
    setIsInterviewStarted(true);
    setCurrentQuestion(firstQuestion);
    
    // Démarrer le timer avec une approche plus efficace
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Terminer l'entretien si le temps est écoulé
          clearInterval(timerRef.current as NodeJS.Timeout);
          completeInterviewFn();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [interviewData, addMessage, setCurrentQuestion, setCurrentStep, setIsInterviewStarted, setUserAnswers, setTimeLeft, completeInterviewFn]);

  // Passer à la question suivante
  // Utiliser useCallback pour éviter les recréations inutiles de cette fonction
  const nextQuestion = useCallback(() => {
    if (!interviewData || !currentQuestion) {
      return;
    }
    
    const currentIndex = interviewData.questions.findIndex(q => q.id === currentQuestion.id);
    const nextIndex = currentIndex + 1;
    
    if (nextIndex < interviewData.questions.length) {
      const nextQ = interviewData.questions[nextIndex];
      const newStep = currentStep + 1;
      
      // Ajouter le message du bot avant de changer la question
      console.log('nextQuestion: Ajout du message bot pour la question suivante', nextQ.type);
      addMessage('bot', nextQ.question, nextQ.type as any);
      
      // Mettre à jour l'étape et la question en une seule fois
      setCurrentStep(newStep);
      setCurrentQuestion(nextQ);
      
      console.log(`Passage à la question ${nextIndex + 1}/${interviewData.questions.length} effectué`);
    } else {
      console.log('Toutes les questions ont été répondues, fin de l\'entretien');
      completeInterview();
    }
    
    console.log('=== FIN nextQuestion ===');
  }, [currentStep, currentQuestion, interviewData, addMessage, setCurrentQuestion, setCurrentStep, completeInterviewFn]);

  // Déclarer completeInterview avant de l'utiliser
  // Nous utilisons une déclaration de fonction pour éviter les problèmes de référence
  function completeInterviewFn() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsInterviewCompleted(true);
    addMessage('bot', 'Merci d\'avoir répondu à toutes les questions.');

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      addMessage('bot', 'L\'entretien est maintenant terminé. Vos réponses ont été enregistrées. Vous recevrez bientôt un email avec les résultats.');
    }, 2000);
  }
  
  // Terminer l'entretien avec useCallback
  const completeInterview = useCallback(completeInterviewFn, [addMessage, setIsInterviewCompleted, setIsLoading])

  // Gérer la soumission des réponses textuelles
  // Utiliser useCallback pour éviter les recréations inutiles de cette fonction
  const handleTextAnswer = useCallback((e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement, MouseEvent>, textValue?: string) => {
    e.preventDefault();
    console.log('=== DÉBUT handleTextAnswer ===');
    console.log('Event type:', e.type);
    console.log('TextValue passé en paramètre:', textValue);
    console.log('Question actuelle:', currentQuestion?.id, currentQuestion?.question);
    
    let answer = '';
    
    // Récupérer la réponse soit depuis le paramètre textValue, soit depuis le formulaire
    if (textValue !== undefined) {
      answer = textValue;
      console.log('Utilisation de la valeur textValue fournie:', answer);
    } else {
      try {
        const formData = new FormData(e.currentTarget as HTMLFormElement);
        answer = formData.get('answer') as string;
        console.log('Valeur extraite du formulaire:', answer);
      } catch (error) {
        console.error('Erreur lors de l\'extraction de la réponse du formulaire:', error);
      }
    }
    
    console.log('Réponse finale à traiter:', answer);
    
    // Vérifier si la réponse est vide
    if (!answer || answer.trim() === '') {
      console.warn('Réponse vide détectée - Traitement annulé');
      return; // Ne pas traiter les réponses vides
    }

    // Ajouter la réponse à la conversation
    console.log('Ajout du message utilisateur à la conversation');
    addMessage('user', answer);

    // Enregistrer la réponse dans l'état
    console.log('Enregistrement de la réponse pour la question ID:', currentQuestion?.id);
    setUserAnswers(prev => {
      const newAnswers = {
        ...prev,
        [currentQuestion?.id]: answer
      };
      console.log('État userAnswers mis à jour:', newAnswers);
      return newAnswers;
    });

    // IMPORTANT: Ne pas réinitialiser le formulaire ou le texte ici
    // La gestion de l'état du formulaire est déléguée au composant TextQuestion
    
    // Ajouter un message du bot pour indiquer que la réponse a été enregistrée
    console.log('Ajout du message de confirmation du bot');
    addMessage('bot', 'Votre réponse a été enregistrée. Cliquez sur "Suivant" quand vous êtes prêt à continuer.');
    
    console.log('=== FIN handleTextAnswer ===');
  }, [addMessage, setUserAnswers, currentQuestion]);

  // Gérer la sélection des réponses QCM
  const handleQcmAnswer = useCallback((selectedOptions: string[]) => {
    if (!currentQuestion) return;
    
    console.log('=== DÉBUT handleQcmAnswer ===');
    console.log('Options sélectionnées:', selectedOptions);
    
    const answerText = selectedOptions.join(', ');
    addMessage('user', answerText);
    
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: selectedOptions,
    }));
    
    // Passer à la question suivante après un court délai
    setTimeout(() => {
      nextQuestion();
    }, 500);
    
    console.log('=== FIN handleQcmAnswer ===');
  }, [addMessage, currentQuestion, nextQuestion, setUserAnswers]);

  // Gérer l'enregistrement audio pour les questions orales - optimisé pour les performances
  const startRecording = useCallback(async () => {
    // Vérifier si le navigateur prend en charge l'API MediaRecorder
    if (typeof window === 'undefined' || !window.MediaRecorder) {
      alert('L\'enregistrement audio n\'est pas pris en charge par votre navigateur. Veuillez utiliser Chrome, Firefox ou Edge.');
      return false;
    }
    
    // Nettoyer les ressources existantes avant de commencer un nouvel enregistrement
    if (mediaRecorderRef.current) {
      try {
        if (mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
        if (mediaRecorderRef.current.stream) {
          mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
      } catch (e) {
        console.error('Erreur lors du nettoyage des ressources audio:', e);
      }
      // Pas besoin d'attendre avec setTimeout - cela ralentit l'application
    }
    
    // Réinitialiser les références immédiatement
    audioChunksRef.current = [];
    mediaRecorderRef.current = null;
    
    let recordingStarted = false;
    
    try {
      // Optimiser les contraintes audio pour réduire la charge de traitement
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1, // Mono pour la voix
          sampleRate: 22050 // Réduire le taux d'échantillonnage pour améliorer les performances
        } 
      });
      
      // Vérification rapide des pistes audio
      if (stream.getAudioTracks().length === 0) {
        throw new Error('Aucune piste audio disponible');
      }
      
      // Utiliser un format audio léger et bien supporté
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') 
        ? 'audio/webm' 
        : MediaRecorder.isTypeSupported('audio/mp4') 
          ? 'audio/mp4' 
          : '';
      
      // Créer un MediaRecorder avec des paramètres optimisés pour les performances
      const options = mimeType ? { 
        mimeType,
        audioBitsPerSecond: 64000 // Réduire à 64 kbps pour de meilleures performances
      } : undefined;
      
      let recorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch (e) {
        // Fallback simple sans options spécifiques
        recorder = new MediaRecorder(stream);
      }
      
      mediaRecorderRef.current = recorder;
      
      // Optimiser la collecte des données audio - collecter moins fréquemment
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      recorder.onerror = (event) => {
        alert(`Erreur d'enregistrement: ${event.error?.message || 'Erreur inconnue'}`);
        setIsRecording(false);
        
        // Nettoyer les ressources
        try {
          stream.getTracks().forEach(track => track.stop());
        } catch (e) {
          // Ignorer l'erreur silencieusement
        }
      };
      
      recorder.onstop = () => {
        // Vérification rapide des données audio
        if (!audioChunksRef.current || audioChunksRef.current.length === 0) {
          setIsRecording(false);
          return;
        }
        
        // Utiliser un type MIME simple et bien supporté
        const audioType = mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: audioType });
        
        // Vérification minimale de la validité du blob
        if (audioBlob.size < 100) {
          alert('L\'enregistrement audio a échoué. Veuillez réessayer.');
          setIsRecording(false);
          return;
        }
        
        // Créer une URL pour le blob - éviter les opérations de débogage coûteuses
        const audioUrl = URL.createObjectURL(audioBlob);
        
        // Éviter de créer des éléments audio inutiles pour le débogage
        // et les opérations de journalisation coûteuses
        
        // Mettre à jour l'état de manière efficace
        setTranscript(audioUrl);
        addMessage('user', audioUrl, 'audio');
        setUserAnswers(prev => ({
          ...prev,
          [currentQuestion.id]: {
            audioBlob,
            transcript: audioUrl,
          },
        }));
        
        // Arrêter toutes les pistes audio de manière efficace
        try {
          stream.getTracks().forEach(track => track.stop());
        } catch (e) {
          console.error('Erreur lors de l\'arrêt des pistes audio:', e);
        }

        setIsRecording(false);
        
        // Ajouter un message du bot pour confirmer l'enregistrement
        addMessage('bot', 'Votre enregistrement audio a été sauvegardé. Vous pouvez l\'écouter ci-dessous avant de passer à la question suivante.', 'guide');
        
        // Programmer la libération de l'URL pour éviter les fuites de mémoire
        // mais le faire après un délai pour s'assurer que l'audio est chargé
        setTimeout(() => {
          URL.revokeObjectURL(audioUrl);
        }, 5000);
      };
      
      // Configurer pour obtenir des données plus fréquemment
      try {
        recorder.start(200); // Collecter des données plus fréquemment (toutes les 200ms)
        recordingStarted = true;
        setIsRecording(true);
        return true;
      } catch (startError) {
        alert('Erreur lors du démarrage de l\'enregistrement. Veuillez réessayer.');
        
        // Nettoyer en cas d'échec
        try {
          stream.getTracks().forEach(track => track.stop());
        } catch (e) {
          // Ignorer l'erreur silencieusement
        }
        return false;
      }
    } catch (error) {
      // Messages d'erreur plus spécifiques selon le type d'erreur
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        alert('Vous devez autoriser l\'accès au microphone pour utiliser cette fonctionnalité.');
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        alert('Aucun microphone n\'a été détecté sur votre appareil.');
      } else {
        alert(`Impossible d'accéder au microphone: ${error instanceof Error ? error.message : 'Erreur inconnue'}. Veuillez vérifier les permissions.`);
      }
      
      setIsRecording(false);
      return false;
    }
    
    return recordingStarted;
  }, [isRecording, setIsRecording, setTranscript, nextQuestion, addMessage, setUserAnswers, currentQuestion]);

  // Version optimisée de stopRecording avec moins de branches conditionnelles et de code dupliqué
  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    
    if (!recorder) {
      setIsRecording(false);
      return false;
    }
    
    try {
      // Simplifier la logique - arrêter l'enregistrement s'il est en cours
      if (recorder.state === 'recording' || recorder.state === 'paused') {
        recorder.stop();
        return true;
      }
      
      // Si l'enregistreur n'est pas en cours d'enregistrement, nettoyer les ressources
      setIsRecording(false);
      
      // Nettoyer les ressources audio de manière efficace
      if (recorder.stream) {
        recorder.stream.getTracks().forEach(track => track.stop());
      }
      
      // Réinitialiser les références
      mediaRecorderRef.current = null;
      audioChunksRef.current = [];
      return false;
    } catch (error) {
      // Gestion d'erreur simplifiée
      console.error('Erreur lors de l\'arrêt de l\'enregistrement:', error);
      setIsRecording(false);
      
      // Nettoyer les ressources même en cas d'erreur
      try {
        if (recorder.stream) {
          recorder.stream.getTracks().forEach(track => track.stop());
        }
      } catch (e) {
        console.error('Erreur lors du nettoyage des ressources audio:', e);
      }
      
      // Réinitialiser les références
      mediaRecorderRef.current = null;
      audioChunksRef.current = [];
      return false;
    }
  }, [setIsRecording]);

  // Nettoyer les intervalles et les enregistrements à la sortie
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (mediaRecorderRef.current && isRecording) {
        try {
          if (mediaRecorderRef.current.state === 'recording' || mediaRecorderRef.current.state === 'paused') {
            console.log('Nettoyage: arrêt de l\'enregistrement en cours');
            mediaRecorderRef.current.stop();
          }
          
          // Nettoyer les pistes audio
          if (mediaRecorderRef.current.stream) {
            mediaRecorderRef.current.stream.getTracks().forEach(track => {
              console.log(`Nettoyage: arrêt de la piste ${track.kind}`);
              track.stop();
            });
          }
        } catch (e) {
          console.warn('Erreur lors du nettoyage des ressources audio:', e);
        }
      }
    };
  }, [isRecording]);

  // Composant pour les questions orales
  // Utiliser React.memo pour éviter les rendus inutiles du composant OralQuestion
  interface OralQuestionProps {
    isRecording: boolean;
    startRecording: () => void;
    stopRecording: () => void;
    transcript: string;
    nextQuestion: () => void;
  }
  
  // Définition explicite du composant OralQuestion comme une fonction React
const OralQuestion = memo(function OralQuestion({ isRecording, startRecording, stopRecording, transcript, nextQuestion }: OralQuestionProps) {
    console.log('OralQuestion rendu, isRecording:', isRecording, 'transcript:', transcript ? 'disponible' : 'non disponible');
    const [recordingTime, setRecordingTime] = useState(0);
    const [localError, setLocalError] = useState<string | null>(null);
    const [isBrowserCompatible, setIsBrowserCompatible] = useState(true);
    const [micPermissionStatus, setMicPermissionStatus] = useState<'prompt'|'granted'|'denied'|'unknown'>('unknown');
    const [localIsRecording, setLocalIsRecording] = useState(false); // État local pour gérer l'affichage des boutons
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    
    // Vérifier si le navigateur prend en charge l'API MediaRecorder
    useEffect(() => {
      const checkBrowserCompatibility = async () => {
        if (typeof window === 'undefined') return false;
        
        console.log('Vérification de la compatibilité du navigateur...');
        
        if (!window.MediaRecorder) {
          console.error('MediaRecorder n\'est pas pris en charge par ce navigateur');
          setLocalError('L\'enregistrement audio n\'est pas pris en charge par votre navigateur. Veuillez utiliser Chrome, Firefox ou Edge.');
          setIsBrowserCompatible(false);
          return false;
        }
        
        // Vérifier également si l'accès aux médias est disponible
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          console.error('getUserMedia n\'est pas pris en charge par ce navigateur');
          setLocalError('L\'accès au microphone n\'est pas pris en charge par votre navigateur. Veuillez utiliser un navigateur récent.');
          setIsBrowserCompatible(false);
          return false;
        }
        
        // Vérifier les formats audio supportés
        const checkSupportedFormats = () => {
          const formats = [
            'audio/webm',
            'audio/webm;codecs=opus',
            'audio/ogg;codecs=opus',
            'audio/mp4',
            'audio/wav',
            'audio/mpeg'
          ];
          
          const supportedFormats = formats.filter(format => {
            const isSupported = MediaRecorder.isTypeSupported(format);
            return isSupported;
          });
          
          if (supportedFormats.length === 0) {
            console.warn('Aucun format audio standard n\'est pris en charge');
            setLocalError('Votre navigateur ne prend pas en charge les formats audio standards. Les enregistrements pourraient ne pas fonctionner correctement.');
            return false;
          }
          
          return true;
        };
        
        // Vérifier les permissions du microphone
        try {
          if (navigator.permissions && navigator.permissions.query) {
            const permissionStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
            setMicPermissionStatus(permissionStatus.state as 'prompt'|'granted'|'denied');
            
            permissionStatus.onchange = () => {
              setMicPermissionStatus(permissionStatus.state as 'prompt'|'granted'|'denied');
            };
            
            if (permissionStatus.state === 'denied') {
              setLocalError('L\'accès au microphone a été refusé. Veuillez autoriser l\'accès au microphone dans les paramètres de votre navigateur.');
              return false;
            }
          }
        } catch (error) {
          console.warn('Impossible de vérifier les permissions du microphone:', error);
        }
        
        return checkSupportedFormats();
      };
      
      checkBrowserCompatibility().then(isCompatible => {
        setIsBrowserCompatible(isCompatible);
      });
    }, []);
    
    // Effet pour gérer le timer d'enregistrement
    useEffect(() => {
      if (localIsRecording) {
        timerRef.current = setInterval(() => {
          setRecordingTime(prev => prev + 1);
        }, 1000);
      } else {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setRecordingTime(0);
      }
      
      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }, [localIsRecording]);
    
    // Réinitialiser l'état local d'enregistrement lorsque la question change
    useEffect(() => {
      setLocalIsRecording(false);
      setRecordingTime(0);
    }, [currentQuestion]);
    
    // Formater le temps d'enregistrement (mm:ss)
    const formatRecordingTime = () => {
      const minutes = Math.floor(recordingTime / 60);
      const seconds = recordingTime % 60;
      return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };
    
    // Fonctions locales pour s'assurer que les événements sont correctement liés
    const handleStartRecording = useCallback(() => {
      console.log('Démarrage de l\'enregistrement demandé');
      try {
        setLocalError(null);
        if (!isBrowserCompatible) {
          setLocalError('Votre navigateur ne prend pas en charge l\'enregistrement audio. Veuillez utiliser Chrome, Firefox ou Edge.');
          return;
        }
        
        if (micPermissionStatus === 'denied') {
          console.error('Permission du microphone refusée');
          setLocalError('L\'accès au microphone a été refusé. Veuillez autoriser l\'accès au microphone dans les paramètres de votre navigateur.');
          return;
        }
        
        console.log('Appel de la fonction startRecording...');
        const success = startRecording();
        console.log(`Résultat de startRecording: ${success}`);
        
        if (success) {
          setLocalIsRecording(true);
        } else {
          console.warn('Échec du démarrage de l\'enregistrement');
          setLocalError('Impossible de démarrer l\'enregistrement. Veuillez vérifier les permissions de votre microphone et réessayer.');
        }
      } catch (error) {
        console.error('Erreur lors du démarrage de l\'enregistrement:', error);
        setLocalError(`Erreur: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
      }
    }, [startRecording, isBrowserCompatible, micPermissionStatus]);
    
    const handleStopRecording = useCallback(() => {
      console.log('Arrêt de l\'enregistrement demandé');
      try {
        console.log('Appel de la fonction stopRecording...');
        const success = stopRecording();
        console.log(`Résultat de stopRecording: ${success}`);
        
        if (success) {
          setLocalIsRecording(false);
        } else {
          console.warn('Échec de l\'arrêt de l\'enregistrement');
          setLocalError('Impossible d\'arrêter l\'enregistrement. L\'enregistrement pourrait ne pas être sauvegardé correctement.');
        }
      } catch (error) {
        console.error('Erreur lors de l\'arrêt de l\'enregistrement:', error);
        setLocalError(`Erreur: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
      }
    }, [stopRecording]);
    
    // Suppression des logs de débogage excessifs pour améliorer les performances
    
    // Afficher un message spécifique si le navigateur n'est pas compatible
    if (!isBrowserCompatible) {
      return (
        <div className="text-center py-4">
          <div className="p-3 bg-red-100 text-red-700 rounded-md mb-4">
            <p className="font-medium mb-1">Navigateur non compatible</p>
            <p>L'enregistrement audio n'est pas pris en charge par votre navigateur. Veuillez utiliser Chrome, Firefox ou Edge récent.</p>
          </div>
        </div>
      );
    }
    
    // Afficher un message spécifique si l'accès au microphone a été refusé
    if (micPermissionStatus === 'denied') {
      return (
        <div className="text-center py-4">
          <div className="p-3 bg-yellow-100 text-yellow-700 rounded-md mb-4">
            <p className="font-medium mb-1">Accès au microphone refusé</p>
            <p>L'accès au microphone a été refusé. Veuillez autoriser l'accès au microphone dans les paramètres de votre navigateur.</p>
          </div>
        </div>
      );
    }
    
    return (
      <motion.div 
        className="py-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {localError && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg mb-4 shadow-sm"
          >
            <div className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{localError}</span>
            </div>
          </motion.div>
        )}
        
        {!localIsRecording ? (
          <div className="flex flex-col items-center">
            <div className="mb-6 bg-indigo-100 p-6 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <p className="text-gray-600 mb-4">Cliquez sur le bouton ci-dessous pour commencer à enregistrer votre réponse</p>
            <Button 
              onClick={handleStartRecording} 
              type="button" 
              disabled={!!localError}
              className="bg-gradient-to-r from-indigo-800 to-blue-700 hover:from-indigo-900 hover:to-blue-800 transition-all duration-200 px-6 py-2 rounded-full"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
              Commencer l'enregistrement
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-red-500 to-red-600 p-4 rounded-lg shadow-md text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="h-3 w-3 bg-white rounded-full animate-pulse mr-3"></div>
                  <span className="font-medium">Enregistrement en cours</span>
                </div>
                <div className="font-mono text-white/90 bg-white/20 px-3 py-1 rounded-full text-sm">
                  {formatRecordingTime()}
                </div>
              </div>
              
              <div className="mt-4 w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-white h-full rounded-full" 
                  style={{ width: `${(recordingTime / 60) * 100}%` }}
                ></div>
              </div>
            </div>
            
            <Button 
              onClick={handleStopRecording} 
              variant="destructive" 
              type="button"
              className="w-full py-3 bg-white border border-red-200 text-red-600 hover:bg-red-50 transition-all duration-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
              </svg>
              Arrêter l'enregistrement
            </Button>
          </div>
        )}
        
        {transcript && (
          <motion.div 
            className="mt-6 bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            {transcript.startsWith('http') ? (
              <div>
                <div className="flex items-center mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-indigo-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                  <h4 className="font-medium text-gray-900">Votre enregistrement</h4>
                </div>
                <audio controls src={transcript} className="w-full rounded-md shadow-sm border border-gray-200 mb-4" style={{height: "50px"}}></audio>
              </div>
            ) : (
              <div>
                <div className="flex items-center mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-indigo-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  <h4 className="font-medium text-gray-900">Transcription</h4>
                </div>
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 mb-4 leading-relaxed">
                  {transcript}
                </div>
              </div>
            )}
            
            <div className="flex justify-center mt-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Votre réponse a été enregistrée. Vous pouvez l'écouter avant de continuer.</p>
                <Button 
                  onClick={nextQuestion} 
                  variant="secondary"
                  className="bg-indigo-800 hover:bg-indigo-900 text-white border-none transition-all duration-200 px-8 py-3 shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                  </svg>
                  Question suivante
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    );
  });

  // Définir l'interface des props pour TextQuestion
  interface TextQuestionProps {
    currentQuestion: Question | null;
    handleTextAnswer: (e: React.FormEvent, value: string) => void;
    nextQuestion: () => void;
  }

  // Composant pour les questions textuelles avec état local explicite
  
  // Définir la fonction de comparaison personnalisée pour memo avant de l'utiliser
  function arePropsEqual(prevProps: TextQuestionProps, nextProps: TextQuestionProps) {
    return prevProps.currentQuestion?.id === nextProps.currentQuestion?.id;
  }

  const TextQuestion = memo(function TextQuestion({
    currentQuestion,
    handleTextAnswer,
    nextQuestion
  }: TextQuestionProps) {
    const textareaRef = useRef<HTMLInputElement>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [textValue, setTextValue] = useState('');
    const [charCount, setCharCount] = useState(0);
    const maxChars = 500;

    useEffect(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, [currentQuestion?.id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const text = e.target.value;
      setTextValue(text);
      setCharCount(text.length);
    };

    const handleSubmit = useCallback((e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitted) return;
      
      if (textValue.trim() === '') return;
      
      setIsSubmitted(true);
      handleTextAnswer(e, textValue);
    }, [isSubmitted, handleTextAnswer, textValue]);

    return (
      <motion.div 
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              ref={textareaRef as React.RefObject<HTMLInputElement>}
              name="answer"
              value={textValue}
              onChange={handleChange}
              className="w-full p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white shadow-sm transition-all duration-200 ease-in-out"
              placeholder="Tapez votre réponse ici..."
              disabled={isSubmitted}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
            />
          <div className="absolute top-1/2 right-3 transform -translate-y-1/2 text-xs text-gray-500">
            {charCount}/{maxChars}
          </div>
          </div>
          <div className="flex justify-between items-center">
            <div className="text-xs text-gray-500">
              <span className="inline-flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Soyez concis et précis dans votre réponse
              </span>
            </div>
            <div className="flex space-x-3">
              {isSubmitted ? (
                <Button 
                  onClick={nextQuestion} 
                  variant="secondary"
                  className="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 border-none transition-all duration-200"
                >
                  Question suivante
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  disabled={isSubmitted}
                  className="bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 transition-all duration-200"
                >
                  Soumettre
                </Button>
              )}
            </div>
          </div>
        </form>
      </motion.div>
    );
  }, arePropsEqual);

  // Composant pour les questions à choix multiples
  // Utiliser React.memo pour éviter les rendus inutiles du composant QcmQuestion
  const QcmQuestion = memo(() => {
    const [selected, setSelected] = useState<string[]>([]);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Optimisation: Utiliser useCallback pour éviter de recréer la fonction à chaque rendu
    const handleOptionClick = useCallback((option: string) => {
      if (isSubmitted) return;
      
      if (currentQuestion.multiple) {
        setSelected(prev => {
          // Optimisation: Utiliser le pattern de mise à jour fonctionnelle
          if (prev.includes(option)) {
            return prev.filter(item => item !== option);
          } else {
            return [...prev, option];
          }
        });
      } else {
        setIsSubmitted(true);
        handleQcmAnswer([option]);
      }
    }, [isSubmitted, currentQuestion.multiple, handleQcmAnswer]);

    // Optimisation: Utiliser useCallback pour éviter de recréer la fonction à chaque rendu
    const handleSubmit = useCallback(() => {
      if (selected.length > 0 && !isSubmitted) {
        setIsSubmitted(true);
        handleQcmAnswer(selected);
      }
    }, [selected, isSubmitted, handleQcmAnswer]);

    return (
      <motion.div 
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="grid grid-cols-1 gap-3">
          {currentQuestion.options.map((option: string, index: number) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: index * 0.1 }}
            >
              <button
                type="button"
                onClick={() => handleOptionClick(option)}
                className={`w-full p-4 rounded-lg border text-left transition-all duration-200 flex items-center ${selected.includes(option) 
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-500 text-white border-transparent shadow-md' 
                  : 'bg-white border-gray-200 text-gray-800 hover:border-indigo-300 hover:bg-indigo-50'}`}
                disabled={isSubmitted && !selected.includes(option)}
              >
                <div className={`w-6 h-6 rounded-full mr-3 flex items-center justify-center border ${selected.includes(option) 
                  ? 'bg-white border-white' 
                  : 'border-gray-300'}`}
                >
                  {selected.includes(option) && (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="font-medium">{option}</span>
              </button>
            </motion.div>
          ))}
        </div>
        
        <div className="flex justify-between items-center pt-2">
          <div className="text-xs text-gray-500">
            {currentQuestion.multiple ? (
              <span className="inline-flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Vous pouvez sélectionner plusieurs options
              </span>
            ) : (
              <span className="inline-flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Sélectionnez une seule option
              </span>
            )}
          </div>
          
          <div className="flex space-x-3">
            {isSubmitted ? (
              <Button 
                onClick={nextQuestion} 
                variant="secondary"
                className="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 border-none transition-all duration-200"
              >
                Question suivante
              </Button>
            ) : currentQuestion.multiple && (
              <Button 
                onClick={handleSubmit} 
                disabled={selected.length === 0}
                className="bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 transition-all duration-200"
              >
                Valider
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    );
  });

  // Rendu du contenu de l'entretien - version optimisée
  // Mémoriser la dernière clé de question rendue pour détecter les rendus inutiles
  const lastRenderedKeyRef = useRef<string | null>(null);
  
  // Mémoriser les composants pour éviter les recréations inutiles
  const memoizedComponents = useRef<Record<string, React.ReactNode>>({});
  
  // Limiter la taille du cache des composants mémorisés pour éviter les fuites de mémoire
  const MAX_CACHED_COMPONENTS = 5;
  const cachedKeysQueue = useRef<string[]>([]);
  
  // Utiliser useCallback pour éviter les recréations inutiles de cette fonction
  const renderInterviewContent = useCallback(() => {
    if (!isInterviewStarted || isInterviewCompleted || !currentQuestion) {
      return null;
    }

    // Utiliser une clé stable basée uniquement sur l'ID et le type de question
    const questionKey = `question-${currentQuestion.id}-${currentQuestion.type}`;
    
    // Vérifier si nous rendons la même question qu'avant
    const isRerendering = lastRenderedKeyRef.current === questionKey;
    
    // Mettre à jour la référence de la dernière clé rendue
    lastRenderedKeyRef.current = questionKey;
    
    // Si le composant est déjà mémorisé et que c'est la même question, réutiliser le composant mémorisé
    if (memoizedComponents.current[questionKey] && isRerendering) {
      return memoizedComponents.current[questionKey];
    }
    
    // Créer un nouveau composant et le mémoriser
    let component;
    
    switch (currentQuestion.type) {
      case 'text':
          component = (
            <TextQuestion
              key={questionKey}
              currentQuestion={currentQuestion}
              handleTextAnswer={handleTextAnswer}
              nextQuestion={nextQuestion}
            />
          );
          break;
      case 'qcm':
        component = <QcmQuestion key={questionKey} />;
        break;
      case 'oral':
        component = (
          <OralQuestion 
            key={questionKey} 
            isRecording={isRecording} 
            startRecording={startRecording} 
            stopRecording={stopRecording} 
            transcript={transcript} 
            nextQuestion={nextQuestion}
          />
        );
        break;
      default:
        return null;
    }
    
    // Gérer la taille du cache pour éviter les fuites de mémoire
    if (!cachedKeysQueue.current.includes(questionKey)) {
      cachedKeysQueue.current.push(questionKey);
      
      // Si le cache dépasse la taille maximale, supprimer le composant le plus ancien
      if (cachedKeysQueue.current.length > MAX_CACHED_COMPONENTS) {
        const oldestKey = cachedKeysQueue.current.shift();
        if (oldestKey && oldestKey !== questionKey) {
          delete memoizedComponents.current[oldestKey];
        }
      }
    }
    
    // Mémoriser le composant pour les rendus futurs
    memoizedComponents.current[questionKey] = component;
    
    return component;
  }, [currentQuestion, isInterviewStarted, isInterviewCompleted, isRecording, startRecording, stopRecording, transcript, handleTextAnswer, nextQuestion]);

  // Mémoriser les props du MainLayout pour éviter les re-rendus inutiles
  const layoutProps = useMemo(() => ({
    userRole: auth.userRole || UserRole.CANDIDATE,
    userName: auth.userName || "Ahmed Benali"
  }), [auth.userRole, auth.userName]);
  
  return (
    <MainLayout {...layoutProps}>
      <div className="bg-gray-50 min-h-screen flex flex-col">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow flex">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
            {/* Colonne de l'avatar 3D - fixe */}
            <div className="lg:col-span-1 sticky top-8 self-start h-[calc(100vh-8rem)]">
              <Card className="h-full bg-gradient-to-br from-blue-50 to-indigo-50 border-none shadow-md overflow-hidden">
                <CardContent className="flex flex-col items-center justify-center py-6 h-full">
                  <div className="text-center relative">
                    <div className="w-64 h-64 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-indigo-500 opacity-80 animate-pulse"></div>
                      <div className="absolute inset-2 bg-gradient-to-br from-blue-300 to-indigo-400 rounded-full flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-32 h-32 animate-float">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/>
                        </svg>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-blue-600 to-transparent"></div>
                    </div>
                    <h3 className="text-2xl font-bold text-indigo-800 mb-2">Votre Recruteur IA</h3>
                    <p className="text-indigo-600 text-sm mb-4">Assistant d'entretien intelligent</p>
                    
                    <div className="flex items-center justify-center space-x-2 mb-4">
                      <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></span>
                      <span className="text-sm text-green-600 font-medium">En ligne</span>
                    </div>
                    
                    <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 shadow-sm border border-indigo-100">
                      <p className="text-xs text-gray-600 mb-2">Compétences de l'IA:</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">Analyse de réponses</span>
                        <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">Feedback personnalisé</span>
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">Reconnaissance vocale</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Colonne du Chatbot */}
            <div className="lg:col-span-2">
              <Card className="h-full flex flex-col bg-gradient-to-br from-gray-50 to-white border-none shadow-md overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-600 to-blue-500 p-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-6 h-6">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/>
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-white font-bold">Entretien IA</h3>
                      <div className="flex items-center">
                        <span className="h-2 w-2 bg-green-400 rounded-full mr-1"></span>
                        <span className="text-xs text-white/80">Assistant actif</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/20 rounded-lg px-3 py-1 text-white text-sm font-medium">
                    {isInterviewStarted ? formatTime(timeLeft) : '30:00'}
                  </div>
                </div>
                
                <CardContent className="flex-grow p-0 overflow-hidden">
                  <div className="h-full flex flex-col">
                    <div id="chat-container" className="flex-grow p-4 space-y-4 overflow-y-auto max-h-[60vh] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                      <div className="flex flex-col space-y-4">
                        {chatMessages && chatMessages.length > 0 ? (
                          chatMessages.map((msg) => {
                            return (
                              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                                {msg.sender === 'bot' && (
                                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center mr-2 mt-1 shadow-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/>
                                    </svg>
                                  </div>
                                )}
                                <div 
                                  className={`rounded-lg px-4 py-3 max-w-sm ${msg.sender === 'user' 
                                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
                                    : 'bg-white border border-gray-200 text-gray-800 shadow-sm'}`}
                                >
                                  {msg.type === 'start' && (
                                    <div>
                                      <p className="mb-3">{msg.content.text}</p>
                                      <div className="mt-2 flex space-x-2">
                                        {msg.content.buttons.map((btn: any, i: number) => (
                                          <Button key={i} onClick={startInterview} size="sm" variant="secondary" className="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 border-none">
                                            {btn.text}
                                          </Button>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {msg.type === 'text' && <p>{msg.content}</p>}
                                  {msg.type === 'guide' && <p className="italic text-indigo-600 text-sm">{msg.content}</p>}
                                  {msg.type === 'qcm' && (
                                    <div>
                                      <p>{msg.content}</p>
                                    </div>
                                  )}
                                  {msg.type === 'oral' && <p>{msg.content}</p>}
                                  {msg.type === 'audio' && (
                                    <div className="w-full">
                                      <p className="text-sm mb-2 font-medium">Votre réponse audio:</p>
                                      <audio 
                                        controls 
                                        src={msg.content} 
                                        className="w-full mt-1 rounded-md shadow-sm border border-gray-200" 
                                        style={{height: "50px"}}
                                        preload="metadata"
                                      ></audio>
                                    </div>
                                  )}
                                </div>
                                {msg.sender === 'user' && (
                                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center ml-2 mt-1 shadow-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#4F46E5" className="w-5 h-5">
                                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                    </svg>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center text-gray-500 py-10">Aucun message à afficher</div>
                        )}
                      </div>
                    </div>
                    
                    <div className="p-4 border-t border-gray-200 bg-white/80 backdrop-blur-sm">
                      {isInterviewStarted && !isInterviewCompleted && (
                        <div>
                          {/* Indicateur de progression */}
                          {currentQuestion && interviewData.questions.length > 0 && (
                            <div className="mb-3">
                              <div className="flex justify-between text-xs text-gray-500 mb-1">
                                <span>Question {currentStep} sur {interviewData.questions.length}</span>
                                <span>{Math.round((currentStep / interviewData.questions.length) * 100)}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div 
                                  className="bg-gradient-to-r from-blue-500 to-indigo-600 h-1.5 rounded-full transition-all duration-300 ease-in-out" 
                                  style={{ width: `${(currentStep / interviewData.questions.length) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          )}
                          
                          {renderInterviewContent()}
                        </div>
                      )}
                      
                      {isInterviewCompleted && (
                        <div className="text-center py-4">
                          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-600 mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <h3 className="text-lg font-medium text-gray-900 mb-1">Entretien terminé</h3>
                          <p className="text-gray-600 mb-4">Merci d'avoir participé à cet entretien virtuel.</p>
                          <Button onClick={() => router.push('/candidat/entretien')} variant="secondary">
                            Retour aux entretiens
                          </Button>
                        </div>
                      )}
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