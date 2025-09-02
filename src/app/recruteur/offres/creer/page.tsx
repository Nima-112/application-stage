'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import { UserRole } from '@/types';

export default function CreateJobOfferPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Étape 1: Informations générales
    title: '',
    department: '',
    location: '',
    type: '',
    category: '',
    salary: '',
    applicationDeadline: '',
    
    // Étape 2: Description détaillée
    description: '',
    responsibilities: [''],
    requirements: [''],
    benefits: [''],
    experience: '',
    education: '',
    
    // Étape 3: Questions personnalisées
    questions: [
      { type: 'text', question: '', required: true },
    ],
    includeQcm: false,
  });

  // Gérer les changements dans les champs de formulaire
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Gérer les changements dans les champs de type array (responsabilités, exigences, avantages)
  const handleArrayChange = (field, index, value) => {
    setFormData(prev => {
      const newArray = [...prev[field]];
      newArray[index] = value;
      return {
        ...prev,
        [field]: newArray
      };
    });
  };

  // Ajouter un élément à un tableau
  const handleAddArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  // Supprimer un élément d'un tableau
  const handleRemoveArrayItem = (field, index) => {
    setFormData(prev => {
      const newArray = [...prev[field]];
      newArray.splice(index, 1);
      return {
        ...prev,
        [field]: newArray
      };
    });
  };

  // Gérer les changements dans les questions personnalisées
  const handleQuestionChange = (index, field, value) => {
    setFormData(prev => {
      const newQuestions = [...prev.questions];
      newQuestions[index] = {
        ...newQuestions[index],
        [field]: value
      };
      return {
        ...prev,
        questions: newQuestions
      };
    });
  };

  // Ajouter une nouvelle question
  const handleAddQuestion = (type = 'text') => {
    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, { type, question: '', required: true }]
    }));
  };

  // Supprimer une question
  const handleRemoveQuestion = (index) => {
    setFormData(prev => {
      const newQuestions = [...prev.questions];
      newQuestions.splice(index, 1);
      return {
        ...prev,
        questions: newQuestions
      };
    });
  };

  // Passer à l'étape suivante
  const handleNextStep = () => {
    setCurrentStep(prev => prev + 1);
  };

  // Revenir à l'étape précédente
  const handlePrevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  // Soumettre le formulaire
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Données du formulaire soumises:', formData);
    
    // Dans une application réelle, vous enverriez ces données à votre API
    // Simuler une soumission réussie
    setTimeout(() => {
      router.push('/recruteur/offres');
    }, 1000);
  };

  return (
    <MainLayout userRole={UserRole.RECRUITER}>
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Créer une nouvelle offre d'emploi</h1>
            <p className="mt-1 text-sm text-gray-500">
              Remplissez les informations ci-dessous pour publier une nouvelle offre d'emploi.
            </p>
          </div>

          {/* Indicateur d'étapes */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className={`h-2 ${currentStep >= 1 ? 'bg-primary-500' : 'bg-gray-200'} rounded-l-full`}></div>
              </div>
              <div className="flex-1">
                <div className={`h-2 ${currentStep >= 2 ? 'bg-primary-500' : 'bg-gray-200'}`}></div>
              </div>
              <div className="flex-1">
                <div className={`h-2 ${currentStep >= 3 ? 'bg-primary-500' : 'bg-gray-200'} rounded-r-full`}></div>
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <div className={`text-xs font-medium ${currentStep >= 1 ? 'text-primary-600' : 'text-gray-500'}`}>Informations générales</div>
              <div className={`text-xs font-medium ${currentStep >= 2 ? 'text-primary-600' : 'text-gray-500'}`}>Description détaillée</div>
              <div className={`text-xs font-medium ${currentStep >= 3 ? 'text-primary-600' : 'text-gray-500'}`}>Questions personnalisées</div>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                {currentStep === 1 && 'Étape 1: Informations générales'}
                {currentStep === 2 && 'Étape 2: Description détaillée'}
                {currentStep === 3 && 'Étape 3: Questions personnalisées'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit}>
                {/* Étape 1: Informations générales */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700">Titre du poste *</label>
                        <Input
                          id="title"
                          name="title"
                          value={formData.title}
                          onChange={handleChange}
                          placeholder="ex: Développeur Frontend React"
                          required
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label htmlFor="department" className="block text-sm font-medium text-gray-700">Département *</label>
                        <Input
                          id="department"
                          name="department"
                          value={formData.department}
                          onChange={handleChange}
                          placeholder="ex: Développement Produit"
                          required
                          className="mt-1"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700">Lieu *</label>
                        <Input
                          id="location"
                          name="location"
                          value={formData.location}
                          onChange={handleChange}
                          placeholder="ex: Casablanca, Maroc"
                          required
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700">Type de contrat *</label>
                        <Select
                          id="type"
                          name="type"
                          value={formData.type}
                          onChange={handleChange}
                          required
                          className="mt-1"
                        >
                          <option value="">Sélectionner un type</option>
                          <option value="full-time">Temps plein</option>
                          <option value="part-time">Temps partiel</option>
                          <option value="internship">Stage</option>
                          <option value="freelance">Freelance</option>
                          <option value="cdd">CDD</option>
                          <option value="cdi">CDI</option>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700">Catégorie *</label>
                        <Select
                          id="category"
                          name="category"
                          value={formData.category}
                          onChange={handleChange}
                          required
                          className="mt-1"
                        >
                          <option value="">Sélectionner une catégorie</option>
                          <option value="it-software">IT & Logiciel</option>
                          <option value="marketing">Marketing</option>
                          <option value="sales">Ventes</option>
                          <option value="finance">Finance</option>
                          <option value="hr">Ressources Humaines</option>
                          <option value="engineering">Ingénierie</option>
                          <option value="design">Design</option>
                          <option value="other">Autre</option>
                        </Select>
                      </div>
                      <div>
                        <label htmlFor="salary" className="block text-sm font-medium text-gray-700">Salaire</label>
                        <Input
                          id="salary"
                          name="salary"
                          value={formData.salary}
                          onChange={handleChange}
                          placeholder="ex: 15 000 - 20 000 MAD"
                          className="mt-1"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="applicationDeadline" className="block text-sm font-medium text-gray-700">Date limite de candidature *</label>
                      <Input
                        id="applicationDeadline"
                        name="applicationDeadline"
                        type="date"
                        value={formData.applicationDeadline}
                        onChange={handleChange}
                        required
                        className="mt-1"
                      />
                    </div>
                  </div>
                )}

                {/* Étape 2: Description détaillée */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description du poste *</label>
                      <Textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Décrivez le poste, ses objectifs et le contexte de travail..."
                        required
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Responsabilités *</label>
                      {formData.responsibilities.map((responsibility, index) => (
                        <div key={index} className="flex items-center mb-2">
                          <Input
                            value={responsibility}
                            onChange={(e) => handleArrayChange('responsibilities', index, e.target.value)}
                            placeholder={`Responsabilité ${index + 1}`}
                            className="flex-grow"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveArrayItem('responsibilities', index)}
                            disabled={formData.responsibilities.length <= 1}
                            className="ml-2 p-2 text-red-500 hover:text-red-700 disabled:text-gray-300"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleAddArrayItem('responsibilities')}
                        className="mt-2 inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Ajouter une responsabilité
                      </button>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Exigences *</label>
                      {formData.requirements.map((requirement, index) => (
                        <div key={index} className="flex items-center mb-2">
                          <Input
                            value={requirement}
                            onChange={(e) => handleArrayChange('requirements', index, e.target.value)}
                            placeholder={`Exigence ${index + 1}`}
                            className="flex-grow"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveArrayItem('requirements', index)}
                            disabled={formData.requirements.length <= 1}
                            className="ml-2 p-2 text-red-500 hover:text-red-700 disabled:text-gray-300"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleAddArrayItem('requirements')}
                        className="mt-2 inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Ajouter une exigence
                      </button>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Avantages</label>
                      {formData.benefits.map((benefit, index) => (
                        <div key={index} className="flex items-center mb-2">
                          <Input
                            value={benefit}
                            onChange={(e) => handleArrayChange('benefits', index, e.target.value)}
                            placeholder={`Avantage ${index + 1}`}
                            className="flex-grow"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveArrayItem('benefits', index)}
                            disabled={formData.benefits.length <= 1}
                            className="ml-2 p-2 text-red-500 hover:text-red-700 disabled:text-gray-300"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleAddArrayItem('benefits')}
                        className="mt-2 inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Ajouter un avantage
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="experience" className="block text-sm font-medium text-gray-700">Expérience requise *</label>
                        <Input
                          id="experience"
                          name="experience"
                          value={formData.experience}
                          onChange={handleChange}
                          placeholder="ex: 2-4 ans"
                          required
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label htmlFor="education" className="block text-sm font-medium text-gray-700">Formation *</label>
                        <Input
                          id="education"
                          name="education"
                          value={formData.education}
                          onChange={handleChange}
                          placeholder="ex: Bac+5 en informatique ou équivalent"
                          required
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Étape 3: Questions personnalisées */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-900">Questions personnalisées</h3>
                        <div className="flex space-x-2">
                          <button
                            type="button"
                            onClick={() => handleAddQuestion('text')}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Ajouter une question texte
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddQuestion('qcm')}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Ajouter un QCM
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-gray-500 mb-4">
                        Ajoutez des questions personnalisées pour mieux évaluer les candidats. Ces questions seront posées lors de la candidature.
                      </p>

                      {formData.questions.length === 0 ? (
                        <div className="text-center py-6 bg-gray-50 rounded-lg">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune question</h3>
                          <p className="mt-1 text-sm text-gray-500">
                            Commencez par ajouter une question pour personnaliser votre processus de recrutement.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {formData.questions.map((question, index) => (
                            <div key={index} className="border border-gray-200 rounded-md p-4">
                              <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center">
                                  <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-primary-100 text-primary-800 text-sm font-medium mr-2">
                                    {index + 1}
                                  </span>
                                  <span className="text-sm font-medium text-gray-700">
                                    {question.type === 'text' ? 'Question texte' : 'Question à choix multiples'}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveQuestion(index)}
                                  className="text-gray-400 hover:text-red-500"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                  </svg>
                                </button>
                              </div>

                              <div className="space-y-4">
                                <div>
                                  <label htmlFor={`question-${index}`} className="block text-sm font-medium text-gray-700">Question</label>
                                  <Input
                                    id={`question-${index}`}
                                    value={question.question}
                                    onChange={(e) => handleQuestionChange(index, 'question', e.target.value)}
                                    placeholder="Saisissez votre question ici"
                                    className="mt-1"
                                  />
                                </div>

                                {question.type === 'qcm' && (
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Options de réponse</label>
                                    {/* Ici, vous pouvez ajouter la logique pour gérer les options de QCM */}
                                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                                      <div className="flex">
                                        <div className="flex-shrink-0">
                                          <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                          </svg>
                                        </div>
                                        <div className="ml-3">
                                          <p className="text-sm text-yellow-700">
                                            La fonctionnalité d'ajout d'options pour les QCM sera disponible prochainement.
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                <div className="flex items-center">
                                  <input
                                    id={`required-${index}`}
                                    type="checkbox"
                                    checked={question.required}
                                    onChange={(e) => handleQuestionChange(index, 'required', e.target.checked)}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                  />
                                  <label htmlFor={`required-${index}`} className="ml-2 block text-sm text-gray-700">
                                    Question obligatoire
                                  </label>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </form>
            </CardContent>
            <CardFooter className="flex justify-between">
              {currentStep > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevStep}
                >
                  Précédent
                </Button>
              )}
              {currentStep < 3 ? (
                <Button
                  type="button"
                  onClick={handleNextStep}
                  className="ml-auto"
                >
                  Suivant
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  className="ml-auto"
                >
                  Publier l'offre
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}