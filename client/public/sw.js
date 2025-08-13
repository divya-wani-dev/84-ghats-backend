const CACHE_NAME = 'varanasi-ghats-v1';
const AUDIO_CACHE_NAME = 'varanasi-audio-v1';
const API_CACHE_NAME = 'varanasi-api-v1';

// Essential files to cache for offline functionality
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/src/main.tsx',
  '/src/index.css',
  'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap'
];

// API endpoints to cache
const API_ENDPOINTS = [
  '/api/ghats',
  '/api/feedback/recent'
];

// Audio content patterns
const AUDIO_PATTERNS = [
  /\/api\/audio\/\d+\/\w+/,
  /\.mp3$/,
  /\.wav$/,
  /\.ogg$/
];

// Install event - cache essential resources
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  
  event.waitUntil(
    Promise.all([
      // Cache static assets
      caches.open(CACHE_NAME).then((cache) => {
        console.log('Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      }),
      
      // Cache API data
      caches.open(API_CACHE_NAME).then((cache) => {
        console.log('Caching API endpoints');
        return Promise.all(
          API_ENDPOINTS.map(url => 
            fetch(url)
              .then(response => {
                if (response.ok) {
                  return cache.put(url, response);
                }
              })
              .catch(err => console.log('Failed to cache:', url, err))
          )
        );
      })
    ]).then(() => {
      console.log('Service Worker installed successfully');
      // Force activation of new service worker
      return self.skipWaiting();
    })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Delete old caches
          if (cacheName !== CACHE_NAME && 
              cacheName !== AUDIO_CACHE_NAME && 
              cacheName !== API_CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service Worker activated');
      // Take control of all pages immediately
      return self.clients.claim();
    })
  );
});

// Fetch event - handle network requests
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Handle different types of requests
  if (isAudioRequest(request)) {
    event.respondWith(handleAudioRequest(request));
  } else if (isAPIRequest(request)) {
    event.respondWith(handleAPIRequest(request));
  } else if (isStaticAsset(request)) {
    event.respondWith(handleStaticAssetRequest(request));
  } else {
    // Default handling for other requests
    event.respondWith(
      caches.match(request).then((response) => {
        return response || fetch(request);
      })
    );
  }
});

// Check if request is for audio content
function isAudioRequest(request) {
  return AUDIO_PATTERNS.some(pattern => pattern.test(request.url)) ||
         request.url.includes('/api/audio/');
}

// Check if request is for API data
function isAPIRequest(request) {
  return request.url.includes('/api/');
}

// Check if request is for static assets
function isStaticAsset(request) {
  return request.destination === 'script' ||
         request.destination === 'style' ||
         request.destination === 'document' ||
         request.destination === 'font';
}

// Handle audio requests with caching strategy
async function handleAudioRequest(request) {
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      console.log('Serving audio from cache:', request.url);
      return cachedResponse;
    }
    
    // Try to fetch from network
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful responses
      console.log('Caching audio:', request.url);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Audio request failed:', error);
    
    // Return offline fallback if available
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const fallback = await cache.match(request);
    
    if (fallback) {
      return fallback;
    }
    
    // Return error response
    return new Response('Audio content unavailable offline', {
      status: 503,
      statusText: 'Service Unavailable'
    });
  }
}

// Handle API requests with cache-first strategy for offline capability
async function handleAPIRequest(request) {
  try {
    const cache = await caches.open(API_CACHE_NAME);
    
    // For GET requests, try cache first
    if (request.method === 'GET') {
      const cachedResponse = await cache.match(request);
      
      try {
        // Try to get fresh data from network
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
          // Update cache with fresh data
          cache.put(request, networkResponse.clone());
          return networkResponse;
        }
        
        // If network fails but we have cache, use it
        if (cachedResponse) {
          console.log('Network failed, serving from cache:', request.url);
          return cachedResponse;
        }
        
        throw new Error('Network request failed');
      } catch (networkError) {
        // Network failed, return cached version if available
        if (cachedResponse) {
          console.log('Serving API from cache (offline):', request.url);
          return cachedResponse;
        }
        
        // No cache available, return error
        return new Response(JSON.stringify({
          error: 'Data unavailable offline',
          message: 'Please check your internet connection'
        }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    } else {
      // For POST/PUT/DELETE, always try network first
      const networkResponse = await fetch(request);
      
      // If successful, update relevant caches
      if (networkResponse.ok && request.method === 'POST') {
        // Invalidate related GET caches
        const cacheKeys = await cache.keys();
        const relatedKeys = cacheKeys.filter(key => 
          key.url.includes('/api/progress/') ||
          key.url.includes('/api/feedback/') ||
          key.url.includes('/api/sessions/')
        );
        
        await Promise.all(relatedKeys.map(key => cache.delete(key)));
      }
      
      return networkResponse;
    }
  } catch (error) {
    console.log('API request failed:', error);
    
    // For offline POST requests, store in IndexedDB for sync later
    if (request.method === 'POST') {
      await storeOfflineRequest(request);
      
      return new Response(JSON.stringify({
        success: true,
        message: 'Request stored for sync when online',
        offline: true
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({
      error: 'Request failed',
      message: 'Unable to complete request offline'
    }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Handle static asset requests
async function handleStaticAssetRequest(request) {
  try {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    const cache = await caches.open(CACHE_NAME);
    const fallback = await cache.match(request);
    
    if (fallback) {
      return fallback;
    }
    
    // Return offline page for navigation requests
    if (request.destination === 'document') {
      return cache.match('/');
    }
    
    return new Response('Resource unavailable offline', { status: 503 });
  }
}

// Store offline requests for background sync
async function storeOfflineRequest(request) {
  try {
    const requestData = {
      url: request.url,
      method: request.method,
      headers: Object.fromEntries(request.headers.entries()),
      body: await request.text(),
      timestamp: Date.now()
    };
    
    // Open IndexedDB to store offline requests
    const db = await openDB();
    const tx = db.transaction(['offline-requests'], 'readwrite');
    const store = tx.objectStore('offline-requests');
    await store.add(requestData);
    
    console.log('Stored offline request:', request.url);
  } catch (error) {
    console.error('Failed to store offline request:', error);
  }
}

// Open IndexedDB for offline storage
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('VaranasiGhatsDB', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      if (!db.objectStoreNames.contains('offline-requests')) {
        const store = db.createObjectStore('offline-requests', { 
          keyPath: 'id', 
          autoIncrement: true 
        });
        store.createIndex('timestamp', 'timestamp');
      }
    };
  });
}

// Background sync event
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag === 'sync-offline-requests') {
    event.waitUntil(syncOfflineRequests());
  }
});

// Sync offline requests when back online
async function syncOfflineRequests() {
  try {
    const db = await openDB();
    const tx = db.transaction(['offline-requests'], 'readonly');
    const store = tx.objectStore('offline-requests');
    const requests = await store.getAll();
    
    console.log('Syncing', requests.length, 'offline requests');
    
    for (const requestData of requests) {
      try {
        const response = await fetch(requestData.url, {
          method: requestData.method,
          headers: requestData.headers,
          body: requestData.body
        });
        
        if (response.ok) {
          // Remove successful request from storage
          const deleteTx = db.transaction(['offline-requests'], 'readwrite');
          const deleteStore = deleteTx.objectStore('offline-requests');
          await deleteStore.delete(requestData.id);
          
          console.log('Synced offline request:', requestData.url);
        }
      } catch (error) {
        console.error('Failed to sync request:', requestData.url, error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

// Message handling for cache management
self.addEventListener('message', (event) => {
  if (event.data && event.data.type) {
    switch (event.data.type) {
      case 'CACHE_AUDIO':
        handleCacheAudioMessage(event.data.audioUrls);
        break;
      case 'CLEAR_CACHE':
        handleClearCacheMessage();
        break;
      case 'GET_CACHE_STATUS':
        handleGetCacheStatusMessage(event);
        break;
    }
  }
});

// Cache specific audio files
async function handleCacheAudioMessage(audioUrls) {
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    
    await Promise.all(
      audioUrls.map(async (url) => {
        try {
          const response = await fetch(url);
          if (response.ok) {
            await cache.put(url, response);
            console.log('Cached audio:', url);
          }
        } catch (error) {
          console.error('Failed to cache audio:', url, error);
        }
      })
    );
    
    console.log('Audio caching completed');
  } catch (error) {
    console.error('Audio caching failed:', error);
  }
}

// Clear all caches
async function handleClearCacheMessage() {
  try {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));
    console.log('All caches cleared');
  } catch (error) {
    console.error('Failed to clear caches:', error);
  }
}

// Get cache status
async function handleGetCacheStatusMessage(event) {
  try {
    const audioCache = await caches.open(AUDIO_CACHE_NAME);
    const apiCache = await caches.open(API_CACHE_NAME);
    const staticCache = await caches.open(CACHE_NAME);
    
    const [audioKeys, apiKeys, staticKeys] = await Promise.all([
      audioCache.keys(),
      apiCache.keys(),
      staticCache.keys()
    ]);
    
    const status = {
      audioCached: audioKeys.length,
      apiCached: apiKeys.length,
      staticCached: staticKeys.length,
      totalCached: audioKeys.length + apiKeys.length + staticKeys.length
    };
    
    event.ports[0].postMessage({ type: 'CACHE_STATUS', status });
  } catch (error) {
    console.error('Failed to get cache status:', error);
    event.ports[0].postMessage({ type: 'CACHE_STATUS_ERROR', error: error.message });
  }
}

// Network status monitoring
self.addEventListener('online', () => {
  console.log('Network back online, triggering sync');
  self.registration.sync.register('sync-offline-requests');
});

console.log('Service Worker loaded successfully');
