import { useState, useEffect, useCallback } from 'react';

interface AccessibilitySettings {
  highContrast: boolean;
  reducedMotion: boolean;
  largeText: boolean;
  focusVisible: boolean;
  screenReaderOptimized: boolean;
  colorBlindFriendly: boolean;
}

interface AccessibilityHook {
  settings: AccessibilitySettings;
  updateSetting: (key: keyof AccessibilitySettings, value: boolean) => void;
  resetSettings: () => void;
  announceToScreenReader: (message: string, priority?: 'polite' | 'assertive') => void;
  isReducedMotion: boolean;
  isHighContrast: boolean;
  fontSize: 'normal' | 'large' | 'extra-large';
  setFontSize: (size: 'normal' | 'large' | 'extra-large') => void;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  highContrast: false,
  reducedMotion: false,
  largeText: false,
  focusVisible: true,
  screenReaderOptimized: false,
  colorBlindFriendly: false,
};

export const useAccessibility = (): AccessibilityHook => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    // Load from localStorage or detect system preferences
    const saved = localStorage.getItem('accessibility-settings');
    if (saved) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    }

    // Detect system preferences
    const systemSettings: Partial<AccessibilitySettings> = {};
    
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      systemSettings.reducedMotion = true;
    }
    
    if (window.matchMedia('(prefers-contrast: high)').matches) {
      systemSettings.highContrast = true;
    }

    return { ...DEFAULT_SETTINGS, ...systemSettings };
  });

  const [fontSize, setFontSizeState] = useState<'normal' | 'large' | 'extra-large'>(() => {
    return localStorage.getItem('font-size') as any || 'normal';
  });

  // Apply settings to document
  useEffect(() => {
    const root = document.documentElement;
    
    // High contrast
    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    
    // Reduced motion
    if (settings.reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
    
    // Large text
    if (settings.largeText) {
      root.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
    }
    
    // Focus visible
    if (settings.focusVisible) {
      root.classList.add('focus-visible');
    } else {
      root.classList.remove('focus-visible');
    }
    
    // Screen reader optimized
    if (settings.screenReaderOptimized) {
      root.classList.add('screen-reader-optimized');
    } else {
      root.classList.remove('screen-reader-optimized');
    }
    
    // Color blind friendly
    if (settings.colorBlindFriendly) {
      root.classList.add('color-blind-friendly');
    } else {
      root.classList.remove('color-blind-friendly');
    }

    // Font size
    root.classList.remove('font-normal', 'font-large', 'font-extra-large');
    root.classList.add(`font-${fontSize}`);

    // Save to localStorage
    localStorage.setItem('accessibility-settings', JSON.stringify(settings));
    localStorage.setItem('font-size', fontSize);
  }, [settings, fontSize]);

  // Listen for system preference changes
  useEffect(() => {
    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      updateSetting('reducedMotion', e.matches);
    };

    const handleContrastChange = (e: MediaQueryListEvent) => {
      updateSetting('highContrast', e.matches);
    };

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const contrastQuery = window.matchMedia('(prefers-contrast: high)');

    reducedMotionQuery.addListener(handleReducedMotionChange);
    contrastQuery.addListener(handleContrastChange);

    return () => {
      reducedMotionQuery.removeListener(handleReducedMotionChange);
      contrastQuery.removeListener(handleContrastChange);
    };
  }, []);

  const updateSetting = useCallback((key: keyof AccessibilitySettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setFontSizeState('normal');
  }, []);

  const announceToScreenReader = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    // Create or update screen reader announcement area
    let announcer = document.getElementById('screen-reader-announcer');
    
    if (!announcer) {
      announcer = document.createElement('div');
      announcer.id = 'screen-reader-announcer';
      announcer.setAttribute('aria-live', priority);
      announcer.setAttribute('aria-atomic', 'true');
      announcer.style.position = 'absolute';
      announcer.style.left = '-10000px';
      announcer.style.width = '1px';
      announcer.style.height = '1px';
      announcer.style.overflow = 'hidden';
      document.body.appendChild(announcer);
    }

    // Update the priority if different
    announcer.setAttribute('aria-live', priority);
    
    // Clear and set message
    announcer.textContent = '';
    setTimeout(() => {
      announcer!.textContent = message;
    }, 100);
  }, []);

  const setFontSize = useCallback((size: 'normal' | 'large' | 'extra-large') => {
    setFontSizeState(size);
  }, []);

  return {
    settings,
    updateSetting,
    resetSettings,
    announceToScreenReader,
    isReducedMotion: settings.reducedMotion,
    isHighContrast: settings.highContrast,
    fontSize,
    setFontSize,
  };
};