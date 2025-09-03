import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface OnboardingState {
  showWizard: boolean;
  showQuickTour: boolean;
  hasSeenWelcome: boolean;
  completedSteps: string[];
}

export const useOnboarding = () => {
  const { user } = useAuth();
  const [state, setState] = useState<OnboardingState>({
    showWizard: false,
    showQuickTour: false,
    hasSeenWelcome: false,
    completedSteps: []
  });

  useEffect(() => {
    if (!user) return;

    // Load onboarding state from localStorage
    const savedState = localStorage.getItem(`onboarding_${user.id}`);
    const defaultState: OnboardingState = {
      showWizard: false,
      showQuickTour: false,
      hasSeenWelcome: false,
      completedSteps: []
    };

    if (savedState) {
      const parsed = JSON.parse(savedState);
      setState({ ...defaultState, ...parsed });
    } else {
      // New user - show onboarding wizard
      setState({
        ...defaultState,
        showWizard: true
      });
    }
  }, [user]);

  const updateState = (updates: Partial<OnboardingState>) => {
    setState(prev => {
      const newState = { ...prev, ...updates };
      
      // Save to localStorage
      if (user) {
        localStorage.setItem(`onboarding_${user.id}`, JSON.stringify(newState));
      }
      
      return newState;
    });
  };

  const completeWizard = () => {
    updateState({
      showWizard: false,
      hasSeenWelcome: true,
      showQuickTour: true,
      completedSteps: [...state.completedSteps, 'wizard']
    });
  };

  const completeTour = () => {
    updateState({
      showQuickTour: false,
      completedSteps: [...state.completedSteps, 'tour']
    });
  };

  const skipWizard = () => {
    updateState({
      showWizard: false,
      hasSeenWelcome: true,
      completedSteps: [...state.completedSteps, 'wizard_skipped']
    });
  };

  const skipTour = () => {
    updateState({
      showQuickTour: false,
      completedSteps: [...state.completedSteps, 'tour_skipped']
    });
  };

  const resetOnboarding = () => {
    setState({
      showWizard: true,
      showQuickTour: false,
      hasSeenWelcome: false,
      completedSteps: []
    });
    
    if (user) {
      localStorage.removeItem(`onboarding_${user.id}`);
    }
  };

  const markStepComplete = (step: string) => {
    if (!state.completedSteps.includes(step)) {
      updateState({
        completedSteps: [...state.completedSteps, step]
      });
    }
  };

  const isStepComplete = (step: string) => {
    return state.completedSteps.includes(step);
  };

  const getNextSuggestedAction = () => {
    if (!isStepComplete('first_card')) {
      return {
        title: 'Create your first business card',
        description: 'Get started by creating your first digital business card',
        action: 'create_card',
        href: '/cards/new'
      };
    }

    if (!isStepComplete('card_shared')) {
      return {
        title: 'Share your business card',
        description: 'Generate a QR code or get a shareable link',
        action: 'share_card',
        href: '/cards'
      };
    }

    if (!isStepComplete('profile_complete')) {
      return {
        title: 'Complete your profile',
        description: 'Add more information to your profile',
        action: 'complete_profile',
        href: '/profile'
      };
    }

    return null;
  };

  return {
    ...state,
    completeWizard,
    completeTour,
    skipWizard,
    skipTour,
    resetOnboarding,
    markStepComplete,
    isStepComplete,
    getNextSuggestedAction
  };
};