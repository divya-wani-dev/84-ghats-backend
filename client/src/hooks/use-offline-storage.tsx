import { useState, useEffect } from 'react';

interface StorageItem {
  id: string;
  data: any;
  timestamp: number;
  size: number;
}

interface OfflineStorageOptions {
  maxSize?: number; // Maximum storage size in bytes
  maxAge?: number;  // Maximum age of items in milliseconds
}

// IndexedDB wrapper for offline storage
class OfflineStorage {
  private dbName = 'VaranasiGhatsDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Audio storage
        if (!db.objectStoreNames.contains('audio')) {
          const audioStore = db.createObjectStore('audio', { keyPath: 'id' });
          audioStore.createIndex('ghatId', 'ghatId', { unique: false });
          audioStore.createIndex('language', 'language', { unique: false });
        }
        
        // Ghat data storage
        if (!db.objectStoreNames.contains('ghats')) {
          db.createObjectStore('ghats', { keyPath: 'id' });
        }
        
        // Cache storage for general data
        if (!db.objectStoreNames.contains('cache')) {
          const cacheStore = db.createObjectStore('cache', { keyPath: 'id' });
          cacheStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  async set(storeName: string, item: StorageItem): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(item);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async get(storeName: string, id: string): Promise<StorageItem | null> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async getAll(storeName: string): Promise<StorageItem[]> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || []);
    });
  }

  async delete(storeName: string, id: string): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async clear(storeName: string): Promise<void> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getStorageSize(): Promise<number> {
    if (!this.db) await this.init();
    
    const stores = ['audio', 'ghats', 'cache'];
    let totalSize = 0;
    
    for (const storeName of stores) {
      const items = await this.getAll(storeName);
      totalSize += items.reduce((sum, item) => sum + (item.size || 0), 0);
    }
    
    return totalSize;
  }
}

const storage = new OfflineStorage();

export function useOfflineStorage(options: OfflineStorageOptions = {}) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [storageSize, setStorageSize] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const maxSize = options.maxSize || 150 * 1024 * 1024; // 150MB default
  const maxAge = options.maxAge || 7 * 24 * 60 * 60 * 1000; // 7 days default

  useEffect(() => {
    const initStorage = async () => {
      try {
        await storage.init();
        setIsInitialized(true);
        await updateStorageSize();
        await cleanupOldData();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to initialize storage');
      }
    };

    initStorage();
  }, []);

  const updateStorageSize = async () => {
    try {
      const size = await storage.getStorageSize();
      setStorageSize(size);
    } catch (err) {
      console.error('Failed to get storage size:', err);
    }
  };

  const cleanupOldData = async () => {
    try {
      const cacheItems = await storage.getAll('cache');
      const now = Date.now();
      
      for (const item of cacheItems) {
        if (now - item.timestamp > maxAge) {
          await storage.delete('cache', item.id);
        }
      }
      
      await updateStorageSize();
    } catch (err) {
      console.error('Failed to cleanup old data:', err);
    }
  };

  const storeAudio = async (ghatId: number, language: string, audioBlob: Blob): Promise<void> => {
    try {
      const currentSize = await storage.getStorageSize();
      const audioSize = audioBlob.size;
      
      if (currentSize + audioSize > maxSize) {
        throw new Error('Storage quota exceeded');
      }
      
      const audioData = {
        id: `audio_${ghatId}_${language}`,
        ghatId,
        language,
        data: audioBlob,
        timestamp: Date.now(),
        size: audioSize
      };
      
      await storage.set('audio', audioData);
      await updateStorageSize();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to store audio');
      throw err;
    }
  };

  const getAudio = async (ghatId: number, language: string): Promise<Blob | null> => {
    try {
      const item = await storage.get('audio', `audio_${ghatId}_${language}`);
      return item?.data || null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to retrieve audio');
      return null;
    }
  };

  const storeGhats = async (ghats: any[]): Promise<void> => {
    try {
      for (const ghat of ghats) {
        const ghatData = {
          id: ghat.id,
          data: ghat,
          timestamp: Date.now(),
          size: JSON.stringify(ghat).length
        };
        await storage.set('ghats', ghatData);
      }
      await updateStorageSize();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to store ghats');
      throw err;
    }
  };

  const getGhats = async (): Promise<any[]> => {
    try {
      const items = await storage.getAll('ghats');
      return items.map(item => item.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to retrieve ghats');
      return [];
    }
  };

  const cacheData = async (key: string, data: any): Promise<void> => {
    try {
      const cacheItem = {
        id: key,
        data,
        timestamp: Date.now(),
        size: JSON.stringify(data).length
      };
      
      await storage.set('cache', cacheItem);
      await updateStorageSize();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cache data');
      throw err;
    }
  };

  const getCachedData = async (key: string): Promise<any | null> => {
    try {
      const item = await storage.get('cache', key);
      
      if (item && Date.now() - item.timestamp < maxAge) {
        return item.data;
      }
      
      if (item) {
        await storage.delete('cache', key);
      }
      
      return null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to retrieve cached data');
      return null;
    }
  };

  const clearAllData = async (): Promise<void> => {
    try {
      await Promise.all([
        storage.clear('audio'),
        storage.clear('ghats'),
        storage.clear('cache')
      ]);
      await updateStorageSize();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear data');
      throw err;
    }
  };

  const getStorageInfo = () => ({
    size: storageSize,
    maxSize,
    usagePercent: Math.round((storageSize / maxSize) * 100),
    formattedSize: formatBytes(storageSize),
    formattedMaxSize: formatBytes(maxSize)
  });

  return {
    isInitialized,
    error,
    storageInfo: getStorageInfo(),
    storeAudio,
    getAudio,
    storeGhats,
    getGhats,
    cacheData,
    getCachedData,
    clearAllData,
    updateStorageSize,
    cleanupOldData
  };
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}