import React, { useEffect, useRef, ReactNode } from 'react';

interface KeyboardNavigationProps {
  children: ReactNode;
  className?: string;
  onKeyDown?: (event: React.KeyboardEvent) => void;
  enableArrowNavigation?: boolean;
  enableTabTrapping?: boolean;
}

export const KeyboardNavigation: React.FC<KeyboardNavigationProps> = ({
  children,
  className = '',
  onKeyDown,
  enableArrowNavigation = true,
  enableTabTrapping = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enableArrowNavigation && !enableTabTrapping) return;

    const container = containerRef.current;
    if (!container) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const focusableElements = container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );

      const focusableArray = Array.from(focusableElements) as HTMLElement[];
      const currentFocus = document.activeElement as HTMLElement;
      const currentIndex = focusableArray.indexOf(currentFocus);

      if (enableArrowNavigation) {
        switch (event.key) {
          case 'ArrowDown':
          case 'ArrowRight':
            event.preventDefault();
            const nextIndex = currentIndex + 1;
            if (nextIndex < focusableArray.length) {
              focusableArray[nextIndex].focus();
            } else if (focusableArray.length > 0) {
              focusableArray[0].focus(); // Wrap around
            }
            break;

          case 'ArrowUp':
          case 'ArrowLeft':
            event.preventDefault();
            const prevIndex = currentIndex - 1;
            if (prevIndex >= 0) {
              focusableArray[prevIndex].focus();
            } else if (focusableArray.length > 0) {
              focusableArray[focusableArray.length - 1].focus(); // Wrap around
            }
            break;

          case 'Home':
            event.preventDefault();
            if (focusableArray.length > 0) {
              focusableArray[0].focus();
            }
            break;

          case 'End':
            event.preventDefault();
            if (focusableArray.length > 0) {
              focusableArray[focusableArray.length - 1].focus();
            }
            break;
        }
      }

      if (enableTabTrapping) {
        if (event.key === 'Tab') {
          if (focusableArray.length === 0) {
            event.preventDefault();
            return;
          }

          if (event.shiftKey) {
            // Shift + Tab (backward)
            if (currentFocus === focusableArray[0]) {
              event.preventDefault();
              focusableArray[focusableArray.length - 1].focus();
            }
          } else {
            // Tab (forward)
            if (currentFocus === focusableArray[focusableArray.length - 1]) {
              event.preventDefault();
              focusableArray[0].focus();
            }
          }
        }

        // Escape key to exit trap
        if (event.key === 'Escape') {
          // Find the element that opened this trapped area and return focus
          const opener = document.querySelector('[aria-expanded="true"]') as HTMLElement;
          if (opener) {
            opener.focus();
            opener.setAttribute('aria-expanded', 'false');
          }
        }
      }

      // Call custom onKeyDown if provided
      if (onKeyDown) {
        onKeyDown(event as any);
      }
    };

    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [enableArrowNavigation, enableTabTrapping, onKeyDown]);

  return (
    <div
      ref={containerRef}
      className={className}
      role={enableArrowNavigation ? 'group' : undefined}
      aria-label={enableArrowNavigation ? 'Use arrow keys to navigate' : undefined}
    >
      {children}
    </div>
  );
};