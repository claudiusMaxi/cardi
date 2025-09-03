import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';
import 'whatwg-fetch';

// Polyfills
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock window.scrollTo
Object.defineProperty(window, 'scrollTo', {
  writable: true,
  value: jest.fn(),
});

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock sessionStorage
const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn(),
};
Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock,
});

// Mock URL.createObjectURL
Object.defineProperty(URL, 'createObjectURL', {
  writable: true,
  value: jest.fn(() => 'mock-object-url'),
});

Object.defineProperty(URL, 'revokeObjectURL', {
  writable: true,
  value: jest.fn(),
});

// Mock File constructor
global.File = class File {
  constructor(chunks: any[], filename: string, options?: any) {
    // @ts-ignore
    this.name = filename;
    // @ts-ignore
    this.size = chunks.reduce((acc, chunk) => acc + (chunk.length || 0), 0);
    // @ts-ignore
    this.type = options?.type || 'text/plain';
    // @ts-ignore
    this.lastModified = Date.now();
  }
} as any;

// Mock FileReader
global.FileReader = class FileReader {
  onload: any;
  onerror: any;
  readAsDataURL = jest.fn().mockImplementation(function(this: any) {
    setTimeout(() => {
      if (this.onload) {
        this.onload({ target: { result: 'data:image/png;base64,mock-base64-data' } });
      }
    }, 0);
  });
  readAsText = jest.fn().mockImplementation(function(this: any) {
    setTimeout(() => {
      if (this.onload) {
        this.onload({ target: { result: 'mock text content' } });
      }
    }, 0);
  });
} as any;

// Mock fetch if not available
if (!global.fetch) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jest.fn().mockResolvedValue({}),
    text: jest.fn().mockResolvedValue(''),
    blob: jest.fn().mockResolvedValue(new Blob()),
  } as any);
}

// Mock crypto.subtle for UUID generation (if needed)
if (!global.crypto) {
  global.crypto = {
    subtle: {},
    getRandomValues: jest.fn((array: any) => {
      for (let i = 0; i < array.length; i++) {
        array[i] = Math.floor(Math.random() * 256);
      }
      return array;
    }),
  } as any;
}

// Mock Clipboard API
Object.defineProperty(navigator, 'clipboard', {
  value: {
    writeText: jest.fn().mockResolvedValue(undefined),
    readText: jest.fn().mockResolvedValue(''),
  },
  writable: true,
});

// Mock geolocation
Object.defineProperty(navigator, 'geolocation', {
  value: {
    getCurrentPosition: jest.fn().mockImplementation(success =>
      success({
        coords: {
          latitude: 51.1,
          longitude: 45.3,
          accuracy: 10,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      })
    ),
    watchPosition: jest.fn(),
    clearWatch: jest.fn(),
  },
  writable: true,
});

// Mock Notification API
Object.defineProperty(window, 'Notification', {
  value: {
    permission: 'granted',
    requestPermission: jest.fn().mockResolvedValue('granted'),
  },
  writable: true,
});

// Mock console methods in test environment
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  // Suppress specific warnings/errors during tests
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning: ReactDOM.render is deprecated') ||
       args[0].includes('Warning: componentWillReceiveProps') ||
       args[0].includes('Warning: componentWillMount'))
    ) {
      return;
    }
    originalError.call(console, ...args);
  };

  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: React.createFactory() is deprecated')
    ) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
});

// Clean up after each test
afterEach(() => {
  // Clear localStorage
  localStorageMock.clear();
  localStorageMock.getItem.mockClear();
  localStorageMock.setItem.mockClear();
  localStorageMock.removeItem.mockClear();

  // Clear sessionStorage
  sessionStorageMock.clear();
  sessionStorageMock.getItem.mockClear();
  sessionStorageMock.setItem.mockClear();
  sessionStorageMock.removeItem.mockClear();

  // Clear fetch mock
  if (jest.isMockFunction(global.fetch)) {
    (global.fetch as jest.MockedFunction<typeof fetch>).mockClear();
  }
});

// Global test utilities
declare global {
  namespace jest {
    interface Matchers<R> {
      toHaveValidationError(field?: string): R;
    }
  }
}

// Custom Jest matchers
expect.extend({
  toHaveValidationError(received: any, field?: string) {
    if (field) {
      const hasFieldError = received.some((error: any) => 
        error.field === field || error.path?.includes(field)
      );
      return {
        message: () => 
          hasFieldError
            ? `Expected not to have validation error for field "${field}"`
            : `Expected to have validation error for field "${field}"`,
        pass: hasFieldError,
      };
    } else {
      const hasError = Array.isArray(received) && received.length > 0;
      return {
        message: () => 
          hasError
            ? 'Expected not to have validation errors'
            : 'Expected to have validation errors',
        pass: hasError,
      };
    }
  },
});

// Test data generators
export const testUtils = {
  // Create mock user
  createMockUser: (overrides = {}) => ({
    id: 'user-123',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    role: 'user',
    isActive: true,
    emailVerified: true,
    gdprConsent: true,
    createdAt: new Date().toISOString(),
    ...overrides,
  }),

  // Create mock business card
  createMockCard: (overrides = {}) => ({
    id: 'card-123',
    userId: 'user-123',
    templateId: 'template-123',
    title: 'Test Card',
    slug: 'test-card',
    data: {
      name: 'John Doe',
      title: 'Software Engineer',
      company: 'Tech Corp',
      email: 'john@techcorp.com',
      phone: '+1-555-0123',
    },
    socialLinks: {},
    isPublic: true,
    isActive: true,
    viewCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  }),

  // Create mock template
  createMockTemplate: (overrides = {}) => ({
    id: 'template-123',
    name: 'Modern Template',
    description: 'A modern business card template',
    category: 'business',
    previewImage: 'https://example.com/preview.png',
    isActive: true,
    isPremium: false,
    ...overrides,
  }),

  // Wait for async operations
  waitFor: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  // Create mock file
  createMockFile: (name = 'test.jpg', type = 'image/jpeg', size = 1024) => {
    const file = new File(['mock file content'], name, { type });
    Object.defineProperty(file, 'size', { value: size });
    return file;
  },

  // Simulate user interaction delay
  simulateDelay: () => new Promise(resolve => setTimeout(resolve, 0)),
};