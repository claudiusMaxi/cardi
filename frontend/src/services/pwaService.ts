// PWA Service - Handles service worker registration, offline storage, and background sync

class PWAService {
  private swRegistration: ServiceWorkerRegistration | null = null;
  private db: IDBDatabase | null = null;
  private readonly DB_NAME = 'cardi_offline_db';
  private readonly DB_VERSION = 1;

  constructor() {
    this.initServiceWorker();
    this.initOfflineDB();
  }

  // Service Worker Management
  private async initServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        this.swRegistration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none'
        });

        console.log('ServiceWorker registered successfully');

        // Check for updates
        this.swRegistration.addEventListener('updatefound', () => {
          this.handleServiceWorkerUpdate();
        });

        // Listen for messages from service worker
        navigator.serviceWorker.addEventListener('message', (event) => {
          this.handleServiceWorkerMessage(event);
        });

        // Check for existing service worker updates
        if (this.swRegistration.waiting) {
          this.dispatchUpdateEvent();
        }

      } catch (error) {
        console.error('ServiceWorker registration failed:', error);
      }
    }
  }

  private handleServiceWorkerUpdate() {
    const newWorker = this.swRegistration?.installing;
    if (newWorker) {
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          this.dispatchUpdateEvent();
        }
      });
    }
  }

  private handleServiceWorkerMessage(event: MessageEvent) {
    const { data } = event;
    
    switch (data.type) {
      case 'SHARE_TARGET_DATA':
        this.handleShareTarget(data.data);
        break;
      case 'BACKGROUND_SYNC_SUCCESS':
        this.handleBackgroundSyncSuccess(data.data);
        break;
      case 'CACHE_UPDATED':
        this.handleCacheUpdate(data.data);
        break;
    }
  }

  private dispatchUpdateEvent() {
    window.dispatchEvent(new CustomEvent('sw-update-available'));
  }

  // Offline Database Management
  private async initOfflineDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create object stores
        if (!db.objectStoreNames.contains('cards')) {
          const cardsStore = db.createObjectStore('cards', { keyPath: 'id' });
          cardsStore.createIndex('user_id', 'user_id', { unique: false });
          cardsStore.createIndex('updated_at', 'updated_at', { unique: false });
        }

        if (!db.objectStoreNames.contains('templates')) {
          db.createObjectStore('templates', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('offline_actions')) {
          const actionsStore = db.createObjectStore('offline_actions', { keyPath: 'id', autoIncrement: true });
          actionsStore.createIndex('timestamp', 'timestamp', { unique: false });
          actionsStore.createIndex('type', 'type', { unique: false });
        }

        if (!db.objectStoreNames.contains('user_data')) {
          db.createObjectStore('user_data', { keyPath: 'key' });
        }
      };
    });
  }

  // Offline Data Management
  async storeOfflineData(storeName: string, data: any): Promise<void> {
    if (!this.db) await this.initOfflineDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));
      
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      const request = store.put(data);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getOfflineData(storeName: string, key?: string): Promise<any> {
    if (!this.db) await this.initOfflineDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));
      
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      
      const request = key ? store.get(key) : store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteOfflineData(storeName: string, key: string): Promise<void> {
    if (!this.db) await this.initOfflineDB();
    
    return new Promise((resolve, reject) => {
      if (!this.db) return reject(new Error('Database not initialized'));
      
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      const request = store.delete(key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Background Sync
  async scheduleBackgroundSync(tag: string, data?: any): Promise<void> {
    if (this.swRegistration && 'sync' in this.swRegistration) {
      try {
        // Store the data for the sync event
        if (data) {
          await this.storeOfflineData('offline_actions', {
            tag,
            data,
            timestamp: Date.now(),
            type: 'sync'
          });
        }
        
        await this.swRegistration.sync.register(tag);
      } catch (error) {
        console.error('Background sync registration failed:', error);
      }
    }
  }

  // Offline Action Queue
  async queueOfflineAction(action: string, data: any): Promise<void> {
    const offlineAction = {
      id: Date.now(),
      action,
      data,
      timestamp: Date.now(),
      synced: false
    };

    await this.storeOfflineData('offline_actions', offlineAction);
    
    // Try to sync immediately if online
    if (navigator.onLine) {
      await this.syncOfflineActions();
    } else {
      // Schedule background sync
      await this.scheduleBackgroundSync('offline-actions');
    }
  }

  private async syncOfflineActions(): Promise<void> {
    const actions = await this.getOfflineData('offline_actions');
    const unsyncedActions = actions.filter((action: any) => !action.synced);

    for (const action of unsyncedActions) {
      try {
        await this.processOfflineAction(action);
        
        // Mark as synced
        action.synced = true;
        await this.storeOfflineData('offline_actions', action);
      } catch (error) {
        console.error('Failed to sync action:', action, error);
      }
    }

    // Clean up old synced actions (older than 7 days)
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const actionsToKeep = actions.filter((action: any) => 
      !action.synced || action.timestamp > oneWeekAgo
    );

    // Update storage with cleaned actions
    if (actionsToKeep.length < actions.length) {
      // Clear and repopulate (IndexedDB doesn't have bulk operations)
      const transaction = this.db!.transaction(['offline_actions'], 'readwrite');
      const store = transaction.objectStore('offline_actions');
      await store.clear();
      
      for (const action of actionsToKeep) {
        await store.put(action);
      }
    }
  }

  private async processOfflineAction(action: any): Promise<void> {
    const { action: actionType, data } = action;

    switch (actionType) {
      case 'CREATE_CARD':
        await fetch('/api/cards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        break;

      case 'UPDATE_CARD':
        await fetch(`/api/cards/${data.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        break;

      case 'DELETE_CARD':
        await fetch(`/api/cards/${data.id}`, {
          method: 'DELETE'
        });
        break;

      case 'TRACK_ANALYTICS':
        await fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        break;

      default:
        console.warn('Unknown offline action type:', actionType);
    }
  }

  // Share Target Handling
  private handleShareTarget(data: any) {
    // Dispatch custom event for the app to handle
    window.dispatchEvent(new CustomEvent('share-target-received', { detail: data }));
  }

  // Cache Management
  async clearCache(cacheName?: string): Promise<void> {
    if (cacheName) {
      await caches.delete(cacheName);
    } else {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
    }
  }

  async getCacheSize(): Promise<number> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return estimate.usage || 0;
    }
    return 0;
  }

  // Push Notifications
  async requestNotificationPermission(): Promise<NotificationPermission> {
    if ('Notification' in window) {
      return await Notification.requestPermission();
    }
    return 'denied';
  }

  async subscribeToPushNotifications(): Promise<PushSubscription | null> {
    if (!this.swRegistration) return null;

    try {
      const subscription = await this.swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(process.env.REACT_APP_VAPID_KEY || '')
      });

      // Send subscription to server
      await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription)
      });

      return subscription;
    } catch (error) {
      console.error('Push subscription failed:', error);
      return null;
    }
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  // Event Handlers
  private handleBackgroundSyncSuccess(data: any) {
    // Emit event for UI updates
    window.dispatchEvent(new CustomEvent('background-sync-success', { detail: data }));
  }

  private handleCacheUpdate(data: any) {
    // Emit event for UI updates
    window.dispatchEvent(new CustomEvent('cache-updated', { detail: data }));
  }

  // Public API
  isOnline(): boolean {
    return navigator.onLine;
  }

  async getInstallPrompt(): Promise<any> {
    return new Promise((resolve) => {
      const handler = (event: any) => {
        event.preventDefault();
        window.removeEventListener('beforeinstallprompt', handler);
        resolve(event);
      };
      
      window.addEventListener('beforeinstallprompt', handler);
      
      // Timeout after 5 seconds
      setTimeout(() => {
        window.removeEventListener('beforeinstallprompt', handler);
        resolve(null);
      }, 5000);
    });
  }
}

// Export singleton instance
export const pwaService = new PWAService();