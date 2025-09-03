import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckIcon, 
  ArrowRightIcon, 
  ArrowLeftIcon,
  UserIcon,
  CreditCardIcon,
  ShareIcon,
  ChartBarIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { templatesApi, cardsApi } from '../../services/api';
import { toast } from 'react-hot-toast';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  component: React.ComponentType<any>;
}

export const OnboardingWizard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [userData, setUserData] = useState({
    role: '',
    industry: '',
    goals: [] as string[],
    templatePreference: '',
    selectedTemplate: null as any,
    cardData: {
      name: '',
      title: '',
      company: '',
      email: '',
      phone: '',
      website: '',
      linkedin: ''
    }
  });

  // Check if user should see onboarding
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
    const userCardCount = localStorage.getItem('userCardCount');
    
    if (!hasSeenOnboarding || (userCardCount === '0' && user)) {
      setIsVisible(true);
    }
  }, [user]);

  const steps: OnboardingStep[] = [
    {
      id: 'welcome',
      title: 'Welcome to Cardi!',
      description: 'Let\'s create your first digital business card in just a few steps.',
      icon: SparklesIcon,
      component: WelcomeStep
    },
    {
      id: 'profile',
      title: 'Tell us about yourself',
      description: 'Help us personalize your experience.',
      icon: UserIcon,
      component: ProfileStep
    },
    {
      id: 'template',
      title: 'Choose your style',
      description: 'Pick a template that represents you.',
      icon: CreditCardIcon,
      component: TemplateStep
    },
    {
      id: 'information',
      title: 'Add your details',
      description: 'Fill in your business card information.',
      icon: ShareIcon,
      component: InformationStep
    },
    {
      id: 'complete',
      title: 'You\'re all set!',
      description: 'Your first business card is ready to share.',
      icon: CheckIcon,
      component: CompleteStep
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    setIsVisible(false);
  };

  const handleComplete = async () => {
    try {
      // Validate required fields
      if (!userData.cardData.name) {
        toast.error('Please enter your name to continue');
        return;
      }

      if (!userData.selectedTemplate?.id) {
        toast.error('Please select a template to continue');
        return;
      }

      // Create the user's first business card
      const cardPayload = {
        title: `${userData.cardData.name}${userData.cardData.title ? ` - ${userData.cardData.title}` : ''}`,
        templateId: userData.selectedTemplate.id,
        data: userData.cardData,
        isPublic: true,
        analyticsEnabled: true
      };

      await cardsApi.createCard(cardPayload);
      
      localStorage.setItem('hasSeenOnboarding', 'true');
      setIsVisible(false);
      
      toast.success('Welcome to Cardi! Your first business card has been created.');
      navigate('/cards');
    } catch (error: any) {
      console.error('Error creating card:', error);
      
      // More detailed error handling
      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.error || 'Invalid data provided';
        toast.error(`Failed to create card: ${errorMessage}`);
      } else if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        window.location.href = '/login';
      } else {
        toast.error('Failed to create your card. You can create one manually later.');
      }
      
      // Don't auto-skip on error to let user fix the issue
      // handleSkip();
    }
  };

  if (!isVisible) return null;

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          {/* Progress Bar */}
          <div className="bg-gray-100 h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-full transition-all duration-500 ease-out"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>

          {/* Header */}
          <div className="p-8 pb-0">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  {React.createElement(steps[currentStep].icon, { 
                    className: "w-6 h-6 text-white" 
                  })}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {steps[currentStep].title}
                  </h2>
                  <p className="text-gray-600">
                    {steps[currentStep].description}
                  </p>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                Step {currentStep + 1} of {steps.length}
              </div>
            </div>

            {/* Step Indicators */}
            <div className="flex items-center space-x-4 mb-8">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index < currentStep 
                      ? 'bg-green-500 text-white'
                      : index === currentStep
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {index < currentStep ? (
                      <CheckIcon className="w-4 h-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-12 h-0.5 ${
                      index < currentStep ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <div className="px-8 pb-8">
            <CurrentStepComponent 
              userData={userData}
              setUserData={setUserData}
              onNext={handleNext}
              onPrevious={handlePrevious}
              onComplete={handleComplete}
              onSkip={handleSkip}
              currentStep={currentStep}
              totalSteps={steps.length}
            />
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-8 py-4 flex items-center justify-between">
            <button
              onClick={handleSkip}
              className="text-gray-500 hover:text-gray-700 font-medium"
            >
              Skip for now
            </button>
            
            <div className="flex items-center space-x-3">
              {currentStep > 0 && (
                <button
                  onClick={handlePrevious}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                  <span>Previous</span>
                </button>
              )}
              
              {currentStep < steps.length - 1 ? (
                <button
                  onClick={handleNext}
                  className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 font-medium"
                >
                  <span>Next</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleComplete}
                  className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 font-medium"
                >
                  <span>Create My Card</span>
                  <CheckIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Individual Step Components
const WelcomeStep: React.FC<any> = () => (
  <div className="text-center py-12">
    <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
      <SparklesIcon className="w-12 h-12 text-white" />
    </div>
    <h3 className="text-2xl font-bold text-gray-900 mb-4">
      Let's create your digital business card!
    </h3>
    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
      In the next few steps, we'll help you create a professional digital business card 
      that you can share instantly with QR codes, NFC, or simple links.
    </p>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
      <div className="text-center">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CreditCardIcon className="w-8 h-8 text-blue-600" />
        </div>
        <h4 className="font-semibold text-gray-900 mb-2">Beautiful Templates</h4>
        <p className="text-sm text-gray-600">Choose from 8 professionally designed templates</p>
      </div>
      
      <div className="text-center">
        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShareIcon className="w-8 h-8 text-purple-600" />
        </div>
        <h4 className="font-semibold text-gray-900 mb-2">Easy Sharing</h4>
        <p className="text-sm text-gray-600">Share via QR codes, NFC, or direct links</p>
      </div>
      
      <div className="text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ChartBarIcon className="w-8 h-8 text-green-600" />
        </div>
        <h4 className="font-semibold text-gray-900 mb-2">Track Analytics</h4>
        <p className="text-sm text-gray-600">See who views your card and when</p>
      </div>
    </div>
  </div>
);

const ProfileStep: React.FC<any> = ({ userData, setUserData }) => {
  const roles = [
    'Entrepreneur', 'Sales Professional', 'Developer', 'Designer', 'Consultant',
    'Marketing Manager', 'CEO/Executive', 'Freelancer', 'Student', 'Other'
  ];

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Real Estate',
    'Legal', 'Consulting', 'Creative', 'Retail', 'Manufacturing', 'Other'
  ];

  const goals = [
    'Network at events', 'Generate leads', 'Build professional connections',
    'Share portfolio', 'Promote services', 'Job hunting', 'Brand building'
  ];

  return (
    <div className="space-y-8">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          What's your role?
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {roles.map((role) => (
            <button
              key={role}
              onClick={() => setUserData({...userData, role})}
              className={`p-3 text-sm border rounded-lg transition-colors ${
                userData.role === role
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Which industry are you in?
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {industries.map((industry) => (
            <button
              key={industry}
              onClick={() => setUserData({...userData, industry})}
              className={`p-3 text-sm border rounded-lg transition-colors ${
                userData.industry === industry
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              {industry}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          What are your main goals? (Select all that apply)
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {goals.map((goal) => (
            <label key={goal} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="checkbox"
                checked={userData.goals.includes(goal)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setUserData({...userData, goals: [...userData.goals, goal]});
                  } else {
                    setUserData({...userData, goals: userData.goals.filter(g => g !== goal)});
                  }
                }}
                className="rounded text-blue-600"
              />
              <span className="text-sm">{goal}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

const TemplateStep: React.FC<any> = ({ userData, setUserData }) => {
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const data = await templatesApi.getTemplates();
        setTemplates(data);
        // Auto-select first template if none selected
        if (data.length > 0 && !userData.selectedTemplate) {
          setUserData(prev => ({
            ...prev,
            selectedTemplate: data[0]
          }));
        }
      } catch (error) {
        console.error('Failed to load templates:', error);
      }
    };
    loadTemplates();
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Choose your template style
        </h3>
        <p className="text-gray-600">
          Based on your profile, we recommend these templates for {userData.role?.toLowerCase()}s in {userData.industry?.toLowerCase()}.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {templates.map((template: any) => (
          <button
            key={template.id}
            onClick={() => setUserData({...userData, selectedTemplate: template})}
            className={`aspect-[3/4] rounded-lg border-2 transition-all hover:scale-105 ${
              userData.selectedTemplate?.id === template.id
                ? 'border-blue-500 ring-2 ring-blue-200'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <div className="h-full bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex flex-col items-center justify-center p-4">
              <div className="text-2xl mb-2">🎨</div>
              <span className="font-medium text-gray-900">{template.name}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

const InformationStep: React.FC<any> = ({ userData, setUserData }) => {
  const { user } = useAuth();

  const updateCardData = (field: string, value: string) => {
    setUserData({
      ...userData,
      cardData: { ...userData.cardData, [field]: value }
    });
  };

  // Pre-fill with user data
  useEffect(() => {
    if (user && !userData.cardData.name) {
      setUserData({
        ...userData,
        cardData: {
          ...userData.cardData,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email
        }
      });
    }
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Fill in your business card information
        </h3>
        <p className="text-gray-600 mb-6">
          Don't worry, you can always edit this information later.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name *
          </label>
          <input
            type="text"
            value={userData.cardData.name}
            onChange={(e) => updateCardData('name', e.target.value)}
            className="input-field"
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Job Title *
          </label>
          <input
            type="text"
            value={userData.cardData.title}
            onChange={(e) => updateCardData('title', e.target.value)}
            className="input-field"
            placeholder="Senior Developer"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Company
          </label>
          <input
            type="text"
            value={userData.cardData.company}
            onChange={(e) => updateCardData('company', e.target.value)}
            className="input-field"
            placeholder="Tech Corp"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email *
          </label>
          <input
            type="email"
            value={userData.cardData.email}
            onChange={(e) => updateCardData('email', e.target.value)}
            className="input-field"
            placeholder="john@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone
          </label>
          <input
            type="tel"
            value={userData.cardData.phone}
            onChange={(e) => updateCardData('phone', e.target.value)}
            className="input-field"
            placeholder="+1 (555) 123-4567"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Website
          </label>
          <input
            type="url"
            value={userData.cardData.website}
            onChange={(e) => updateCardData('website', e.target.value)}
            className="input-field"
            placeholder="https://yourwebsite.com"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            LinkedIn Profile
          </label>
          <input
            type="url"
            value={userData.cardData.linkedin}
            onChange={(e) => updateCardData('linkedin', e.target.value)}
            className="input-field"
            placeholder="https://linkedin.com/in/yourprofile"
          />
        </div>
      </div>
    </div>
  );
};

const CompleteStep: React.FC<any> = ({ userData }) => (
  <div className="text-center py-12">
    <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
      <CheckIcon className="w-12 h-12 text-white" />
    </div>
    
    <h3 className="text-2xl font-bold text-gray-900 mb-4">
      Congratulations! 🎉
    </h3>
    
    <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
      Your digital business card is ready! You can now share it with anyone using 
      QR codes, NFC, or a simple link.
    </p>

    <div className="bg-gray-50 rounded-xl p-6 max-w-md mx-auto">
      <h4 className="font-semibold text-gray-900 mb-4">Your Card Preview</h4>
      <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
        <div className="text-lg font-bold">{userData.cardData.name}</div>
        <div className="text-sm text-gray-600 mb-2">{userData.cardData.title}</div>
        <div className="text-sm text-gray-600">{userData.cardData.company}</div>
        <div className="text-sm text-blue-600 mt-2">{userData.cardData.email}</div>
      </div>
    </div>
  </div>
);