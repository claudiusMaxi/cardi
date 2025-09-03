import React, { ReactNode, useEffect } from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { useAccessibility } from '../../hooks/useAccessibility';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { announceToScreenReader } = useAccessibility();

  useEffect(() => {
    // Add keyboard shortcuts
    const handleKeyDown = (event: KeyboardEvent) => {
      // Alt + A to toggle accessibility panel
      if (event.altKey && event.key === 'a') {
        event.preventDefault();
        const accessibilityButton = document.querySelector('[aria-label="Open accessibility settings"]') as HTMLElement;
        if (accessibilityButton) {
          accessibilityButton.click();
        }
      }

      // Alt + M to go to main content
      if (event.altKey && event.key === 'm') {
        event.preventDefault();
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
          mainContent.focus();
          announceToScreenReader('Navigated to main content');
        }
      }

      // Alt + N to go to navigation
      if (event.altKey && event.key === 'n') {
        event.preventDefault();
        const navigation = document.getElementById('navigation');
        if (navigation) {
          navigation.focus();
          announceToScreenReader('Navigated to navigation');
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [announceToScreenReader]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <header role="banner">
        <Navbar />
      </header>
      
      <div className="flex">
        <nav 
          id="navigation" 
          role="navigation" 
          aria-label="Main navigation"
          tabIndex={-1}
        >
          <Sidebar />
        </nav>
        
        <main 
          id="main-content" 
          role="main" 
          className="flex-1 lg:ml-64 pt-16"
          tabIndex={-1}
        >
          <div className="container mx-auto px-4 py-8">
            <h1 className="sr-only">Cardi Business Cards - Main Content</h1>
            {children}
          </div>
        </main>
      </div>
      
      <footer id="footer" role="contentinfo" className="sr-only">
        <p>End of main content</p>
      </footer>
    </div>
  );
};