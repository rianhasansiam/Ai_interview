// Centralized configuration for API endpoints

// export const API_BASE_URL = 'https://node.byteblooper.com/api';
export const API_BASE_URL = 'https://api.yourinterview.net/api';
// export const API_BASE_URL = 'http://localhost:5000/api';


export const DJANGO_API_BASE_URL = 'https://django.yourinterview.net/api/v2';
export const DJANGO_API_BASE_URL2 = 'https://django.yourinterview.net/api';

export const AI_BASE_URL = 'https://django.yourinterview.net';

// Enterprise-level session management with extreme network resilience
class EnterpriseSessionManager {
  constructor() {
    // Aggressive retry settings for 2G networks
    this.maxRetryAttempts = 10; // Increased from 3 to 10
    this.baseDelay = 500; // Reduced to 500ms for faster retries
    this.maxDelay = 30000; // Increased to 30 seconds max
    this.timeout = 120000; // 2 minutes timeout for very slow networks
    this.offlineTimeout = 5000; // 5 seconds for offline detection
    
    // Network quality detection
    this.networkQuality = 'unknown';
    this.connectionType = 'unknown';
    this.isOnline = navigator.onLine;
    
    // Initialize network monitoring
    this.initializeNetworkMonitoring();
    
    // Request queue for offline scenarios
    this.requestQueue = [];
    this.isProcessingQueue = false;
  }

  // Initialize network quality monitoring
  initializeNetworkMonitoring() {
    // Monitor online/offline status
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.networkQuality = 'online';
      console.log('🌐 Network: Online');
      this.processQueuedRequests();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.networkQuality = 'offline';
      console.log('📴 Network: Offline');
    });

    // Detect connection type if available
    if ('connection' in navigator) {
      const connection = navigator.connection;
      this.connectionType = connection.effectiveType || 'unknown';
      this.networkQuality = this.getNetworkQuality(connection);
      
      connection.addEventListener('change', () => {
        this.connectionType = connection.effectiveType || 'unknown';
        this.networkQuality = this.getNetworkQuality(connection);
        console.log(`📶 Network: ${this.connectionType} (${this.networkQuality})`);
      });
    }

    // Periodic network quality check
    setInterval(() => {
      this.checkNetworkQuality();
    }, 30000); // Check every 30 seconds
  }

  // Determine network quality based on connection
  getNetworkQuality(connection) {
    if (!connection) return 'unknown';
    
    const { effectiveType, downlink, rtt } = connection;
    
    if (effectiveType === 'slow-2g' || effectiveType === '2g') {
      return 'very-slow';
    } else if (effectiveType === '3g' || downlink < 1) {
      return 'slow';
    } else if (effectiveType === '4g' && downlink < 10) {
      return 'moderate';
    } else {
      return 'fast';
    }
  }

  // Check network quality using performance API
  async checkNetworkQuality() {
    try {
      if ('performance' in window && 'getEntriesByType' in performance) {
        const navigationEntries = performance.getEntriesByType('navigation');
        if (navigationEntries.length > 0) {
          const navEntry = navigationEntries[0];
          const loadTime = navEntry.loadEventEnd - navEntry.loadEventStart;
          
          if (loadTime > 10000) {
            this.networkQuality = 'very-slow';
          } else if (loadTime > 5000) {
            this.networkQuality = 'slow';
          } else if (loadTime > 2000) {
            this.networkQuality = 'moderate';
          } else {
            this.networkQuality = 'fast';
          }
        }
      }
    } catch (error) {
      console.log('Network quality check failed:', error);
    }
  }

  // Adaptive delay based on network quality
  async adaptiveDelay(attempt) {
    let delay;
    
    switch (this.networkQuality) {
      case 'very-slow':
        delay = Math.min(this.baseDelay * Math.pow(1.5, attempt), this.maxDelay);
        break;
      case 'slow':
        delay = Math.min(this.baseDelay * Math.pow(1.3, attempt), this.maxDelay);
        break;
      case 'moderate':
        delay = Math.min(this.baseDelay * Math.pow(1.2, attempt), this.maxDelay);
        break;
      default:
        delay = Math.min(this.baseDelay * Math.pow(2, attempt), this.maxDelay);
    }
    
    // Add jitter to prevent thundering herd
    const jitter = Math.random() * 0.2 * delay;
    await new Promise(resolve => setTimeout(resolve, delay + jitter));
  }

  // Enterprise-level fetch with extreme resilience
  async fetchWithExtremeResilience(url, options = {}, retryCount = 0) {
    // Check if we're offline
    if (!this.isOnline) {
      console.log('📴 Offline detected, queuing request');
      return this.queueRequest(url, options);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      // Use only headers provided in options.headers
      let customHeaders = { ...options.headers };
      const enhancedOptions = {
        ...options,
        signal: controller.signal,
        headers: customHeaders,
      };

      const response = await fetch(url, enhancedOptions);
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      
      // Handle different error types
      if (error.name === 'AbortError') {
        console.log(`⏰ Request timeout (attempt ${retryCount + 1}/${this.maxRetryAttempts})`);
      } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
        console.log(`🌐 Network error (attempt ${retryCount + 1}/${this.maxRetryAttempts})`);
      } else {
        console.log(`❌ Request error: ${error.message} (attempt ${retryCount + 1}/${this.maxRetryAttempts})`);
      }
      
      // Retry logic with exponential backoff
      if (retryCount < this.maxRetryAttempts) {
        await this.adaptiveDelay(retryCount);
        return this.fetchWithExtremeResilience(url, options, retryCount + 1);
      }
      
      // If all retries failed, queue the request for later
      console.log('🔄 All retries failed, queuing request for later');
      return this.queueRequest(url, options);
    }
  }

  // Queue requests for offline scenarios
  queueRequest(url, options) {
    const queuedRequest = {
      url,
      options,
      timestamp: Date.now(),
      retries: 0
    };
    
    this.requestQueue.push(queuedRequest);
    this.saveQueueToStorage();
    
    // Return a promise that resolves when the request is processed
    return new Promise((resolve, reject) => {
      queuedRequest.resolve = resolve;
      queuedRequest.reject = reject;
    });
  }

  // Process queued requests when back online
  async processQueuedRequests() {
    if (this.isProcessingQueue || this.requestQueue.length === 0) return;
    
    this.isProcessingQueue = true;
    console.log(`🔄 Processing ${this.requestQueue.length} queued requests`);
    
    const queue = [...this.requestQueue];
    this.requestQueue = [];
    
    for (const request of queue) {
      try {
        const response = await this.fetchWithExtremeResilience(request.url, request.options);
        if (request.resolve) request.resolve(response);
      } catch (error) {
        console.error('Failed to process queued request:', error);
        if (request.reject) request.reject(error);
      }
      
      // Small delay between requests to prevent overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    this.isProcessingQueue = false;
    this.saveQueueToStorage();
  }

  // Save queue to localStorage for persistence
  saveQueueToStorage() {
    try {
      const queueData = this.requestQueue.map(req => ({
        url: req.url,
        options: req.options,
        timestamp: req.timestamp
      }));
      localStorage.setItem('authRequestQueue', JSON.stringify(queueData));
    } catch (error) {
      console.error('Failed to save queue to storage:', error);
    }
  }

  // Load queue from localStorage
  loadQueueFromStorage() {
    try {
      const queueData = localStorage.getItem('authRequestQueue');
      if (queueData) {
        this.requestQueue = JSON.parse(queueData);
        console.log(`📦 Loaded ${this.requestQueue.length} queued requests from storage`);
      }
    } catch (error) {
      console.error('Failed to load queue from storage:', error);
    }
  }

  // Enhanced session validation with offline support
  async validateSession(sessionCode) {
    if (!sessionCode) return false;

    try {
      const response = await this.fetchWithExtremeResilience(`${API_BASE_URL}/auth/validate-session`, {
        method: 'POST',
        headers: {
          'X-Session-Code': sessionCode,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      return response.ok;
    } catch (error) {
      console.error('Session validation error:', error);
      return false;
    }
  }

  // Initialize the manager
  async initialize() {
    this.loadQueueFromStorage();
    await this.checkNetworkQuality();
    console.log(`🚀 Enterprise Session Manager initialized - Network: ${this.networkQuality} (${this.connectionType})`);
  }
}

const enterpriseSessionManager = new EnterpriseSessionManager();

// Initialize the manager
enterpriseSessionManager.initialize();

// Enhanced session refresh with enterprise-level resilience
export const refreshSessionCode = async (retryCount = 0) => {
  const currentSessionCode = sessionStorage.getItem('sessionCode');
  if (!currentSessionCode) {
    throw new Error('No session code found. Please log in again.');
  }

  try {
    // First validate current session
    const isValid = await enterpriseSessionManager.validateSession(currentSessionCode);
    if (isValid) {
      return currentSessionCode; // Session is still valid
    }

    const response = await enterpriseSessionManager.fetchWithExtremeResilience(`${API_BASE_URL}/auth/refresh-session`, {
      method: 'POST',
      headers: {
        'X-Session-Code': currentSessionCode,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Session expired or invalid
        sessionStorage.removeItem('sessionCode');
        sessionStorage.removeItem('djangoToken');
        throw new Error('Session expired. Please log in again.');
      }
      
      if (response.status === 408 && retryCount < 5) {
        // Timeout - retry with exponential backoff
        console.log(`Session refresh timeout, retrying... (${retryCount + 1}/5)`);
        await enterpriseSessionManager.adaptiveDelay(retryCount);
        return refreshSessionCode(retryCount + 1);
      }
      
      throw new Error('Failed to refresh session');
    }

    const data = await response.json();
    
    // Update the session code in sessionStorage
    if (data.sessionCode) {
      sessionStorage.setItem('sessionCode', data.sessionCode);
      console.log('✅ Session refreshed successfully');
    }
    
    return data.sessionCode;
  } catch (error) {
    if (error.name === 'AbortError' && retryCount < 5) {
      // Network timeout - retry with exponential backoff
      console.log(`Session refresh aborted, retrying... (${retryCount + 1}/5)`);
      await enterpriseSessionManager.adaptiveDelay(retryCount);
      return refreshSessionCode(retryCount + 1);
    }
    console.error('Error refreshing session code:', error);
    throw error;
  }
};

// Enhanced API token management with extreme resilience
export const ensureApiToken = async () => {
  const sessionCode = sessionStorage.getItem('sessionCode');
  if (!sessionCode) {
    throw new Error('No session code found. Please log in again.');
  }

  try {
    // First validate session
    const isValid = await enterpriseSessionManager.validateSession(sessionCode);
    if (!isValid) {
      // Try to refresh session first
      await refreshSessionCode();
    }

    const response = await enterpriseSessionManager.fetchWithExtremeResilience(`${API_BASE_URL}/auth/access-token`, {
      method: 'GET',
      headers: {
        'X-Session-Code': sessionStorage.getItem('sessionCode'),
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Try to refresh the session code first
        try {
          await refreshSessionCode();
          // Retry the access token request
          const newSessionCode = sessionStorage.getItem('sessionCode');
          const retryResponse = await enterpriseSessionManager.fetchWithExtremeResilience(`${API_BASE_URL}/auth/access-token`, {
            method: 'GET',
            headers: {
              'X-Session-Code': newSessionCode,
              'Content-Type': 'application/json',
            },
            credentials: 'include',
          });
          
          if (!retryResponse.ok) {
            sessionStorage.removeItem('sessionCode');
            sessionStorage.removeItem('djangoToken');
            throw new Error('Session expired. Please log in again.');
          }
        } catch {
          sessionStorage.removeItem('sessionCode');
          sessionStorage.removeItem('djangoToken');
          throw new Error('Session expired. Please log in again.');
        }
      } else {
        throw new Error('Failed to set API access token');
      }
    }

    return true; // Token is now set as HTTP-only cookie
  } catch (error) {
    console.error('Error setting API access token:', error);
    throw error;
  }
};

// Enhanced Django token management with extreme resilience
export const getDjangoAuthToken = async () => {
  const sessionCode = sessionStorage.getItem('sessionCode');
  if (!sessionCode) {
    throw new Error('No session code found. Please log in again.');
  }

  try {
    // First ensure we have a valid session
    await ensureApiToken();
    
    // Get the token from Node.js server for Django API calls
    const response = await enterpriseSessionManager.fetchWithExtremeResilience(`${API_BASE_URL}/auth/django-token`, {
      method: 'GET',
      headers: {
        'X-Session-Code': sessionCode,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Try to refresh the session code first
        try {
          await refreshSessionCode();
          const newSessionCode = sessionStorage.getItem('sessionCode');
          
          // Retry the Django token request
          const retryResponse = await enterpriseSessionManager.fetchWithExtremeResilience(`${API_BASE_URL}/auth/django-token`, {
            method: 'GET',
            headers: {
              'X-Session-Code': newSessionCode,
              'Content-Type': 'application/json',
            },
            credentials: 'include',
          });
          
          if (!retryResponse.ok) {
            sessionStorage.removeItem('sessionCode');
            sessionStorage.removeItem('djangoToken');
            throw new Error('Session expired. Please log in again.');
          }
          
          const retryData = await retryResponse.json();
          if (retryData.token) {
            sessionStorage.setItem('djangoToken', retryData.token);
          }
          return retryData.token;
        } catch {
          sessionStorage.removeItem('sessionCode');
          sessionStorage.removeItem('djangoToken');
          throw new Error('Session expired. Please log in again.');
        }
      }
      throw new Error('Failed to get Django auth token');
    }

    const data = await response.json();
    
    // Store the token in sessionStorage for future use
    if (data.token) {
      sessionStorage.setItem('djangoToken', data.token);
    }
    
    return data.token;
  } catch (error) {
    console.error('Error getting Django auth token:', error);
    throw error;
  }
};

// Enhanced Django API request with extreme resilience
import Swal from 'sweetalert2';
export const djangoApiRequest = async (url, options = {}) => {
  try {
    // First try to get token from sessionStorage
    let token = sessionStorage.getItem('djangoToken');
    
    // If no token in sessionStorage, get a fresh one
    if (!token) {
      token = await getDjangoAuthToken();
    }
    
    // Validate token format
    if (!token || typeof token !== 'string') {
      throw new Error('Invalid token format');
    }
    
    const defaultOptions = {
      headers: {
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    // Don't set Content-Type for FormData (let browser set it automatically)
    if (!(options.body instanceof FormData)) {
      defaultOptions.headers['Content-Type'] = 'application/json';
    }

    console.log(`🌐 Making request to: ${DJANGO_API_BASE_URL}${url}`);
    console.log(`🔑 Authorization header: Bearer ${token.substring(0, 20)}...`);
    
    const response = await enterpriseSessionManager.fetchWithExtremeResilience(`${DJANGO_API_BASE_URL}${url}`, defaultOptions);
    
    // If we get a 401, try to refresh the token
    if (response.status === 401) {
      sessionStorage.removeItem('djangoToken');
      const newToken = await getDjangoAuthToken();
      
      // Retry the request with the new token
      const retryOptions = {
        ...defaultOptions,
        headers: {
          ...defaultOptions.headers,
          'Authorization': `Bearer ${newToken}`,
        },
      };
      
      const retryResponse = await enterpriseSessionManager.fetchWithExtremeResilience(`${DJANGO_API_BASE_URL}${url}`, retryOptions);
      if (retryResponse.status === 401) {
        // Show SweetAlert2 modal and redirect to login
        Swal.fire({
          icon: 'error',
          title: 'Unauthorized',
          text: 'Your session is invalid or has expired. Please log in again.',
          confirmButtonText: 'Go to Login'
        }).then(() => {
          window.location.href = '/login';
        });
        throw new Error('Unauthorized');
      }
      return retryResponse;
    }
    
    return response;
  } catch (error) {
    console.error('Django API request error:', error);
    throw error;
  }
};
export const djangoApiRequest2 = async (url, options = {}) => {
  try {
    // First try to get token from sessionStorage
    let token = sessionStorage.getItem('djangoToken');
    
    // If no token in sessionStorage, get a fresh one
    if (!token) {
      token = await getDjangoAuthToken();
    }
    
    // Validate token format
    if (!token || typeof token !== 'string') {
      throw new Error('Invalid token format');
    }
    
    const defaultOptions = {
      headers: {
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    // Don't set Content-Type for FormData (let browser set it automatically)
    if (!(options.body instanceof FormData)) {
      defaultOptions.headers['Content-Type'] = 'application/json';
    }

    console.log(`🌐 Making request to: ${DJANGO_API_BASE_URL2}${url}`);
    console.log(`🔑 Authorization header: Bearer ${token.substring(0, 20)}...`);
    
    const response = await enterpriseSessionManager.fetchWithExtremeResilience(`${DJANGO_API_BASE_URL2}${url}`, defaultOptions);
    
    // If we get a 401, try to refresh the token
    if (response.status === 401) {
      sessionStorage.removeItem('djangoToken');
      const newToken = await getDjangoAuthToken();
      
      // Retry the request with the new token
      const retryOptions = {
        ...defaultOptions,
        headers: {
          ...defaultOptions.headers,
          'Authorization': `Bearer ${newToken}`,
        },
      };
      
      const retryResponse = await enterpriseSessionManager.fetchWithExtremeResilience(`${DJANGO_API_BASE_URL2}${url}`, retryOptions);
      if (retryResponse.status === 401) {
        // Show SweetAlert2 modal and redirect to login
        Swal.fire({
          icon: 'error',
          title: 'Unauthorized',
          text: 'Your session is invalid or has expired. Please log in again.',
          confirmButtonText: 'Go to Login'
        }).then(() => {
          window.location.href = '/login';
        });
        throw new Error('Unauthorized');
      }
      return retryResponse;
    }
    
    return response;
  } catch (error) {
    console.error('Django API request error:', error);
    throw error;
  }
};

// Enhanced authentication utilities with crash prevention
export const clearAuth = () => {
  try {
    sessionStorage.removeItem('sessionCode');
    sessionStorage.removeItem('djangoToken');
    localStorage.removeItem('sessionCode');
    localStorage.removeItem('djangoToken');
    localStorage.removeItem('authRequestQueue');
    console.log('🧹 Auth data cleared successfully');
  } catch (error) {
    console.error('Error clearing auth data:', error);
  }
};

export const isAuthenticated = () => {
  try {
    return !!sessionStorage.getItem('sessionCode');
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
};

// Enhanced session refresh with automatic retry and crash prevention
let sessionRefreshInterval = null;

export const startSessionRefresh = () => {
  try {
    if (sessionRefreshInterval) {
      clearInterval(sessionRefreshInterval);
    }
    
    // Refresh session every 4 hours (more frequent for better reliability)
    sessionRefreshInterval = setInterval(async () => {
      try {
        const sessionCode = sessionStorage.getItem('sessionCode');
        if (sessionCode) {
          await refreshSessionCode();
          console.log('✅ Session refreshed automatically');
        }
      } catch (error) {
        console.error('Automatic session refresh failed:', error);
        // Don't redirect immediately, let the user continue
        // Only redirect if multiple failures occur
      }
    }, 4 * 60 * 60 * 1000); // 4 hours
    
    console.log('🔄 Automatic session refresh started');
  } catch (error) {
    console.error('Error starting session refresh:', error);
  }
};

export const stopSessionRefresh = () => {
  try {
    if (sessionRefreshInterval) {
      clearInterval(sessionRefreshInterval);
      sessionRefreshInterval = null;
      console.log('🛑 Automatic session refresh stopped');
    }
  } catch (error) {
    console.error('Error stopping session refresh:', error);
  }
};

// Enhanced user profile update with extreme resilience
export const updateUserProfile = async (userData) => {
  const sessionCode = sessionStorage.getItem('sessionCode');
  if (!sessionCode) {
    throw new Error('No session code found. Please log in again.');
  }

  try {
    // First ensure session is valid
    const isValid = await enterpriseSessionManager.validateSession(sessionCode);
    if (!isValid) {
      await refreshSessionCode();
    }

    const response = await enterpriseSessionManager.fetchWithExtremeResilience(`${API_BASE_URL}/auth/user`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Session-Code': sessionStorage.getItem('sessionCode'),
      },
      credentials: 'include',
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Try to refresh session and retry
        await refreshSessionCode();
        const retryResponse = await enterpriseSessionManager.fetchWithExtremeResilience(`${API_BASE_URL}/auth/user`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-Code': sessionStorage.getItem('sessionCode'),
          },
          credentials: 'include',
          body: JSON.stringify(userData),
        });

        if (!retryResponse.ok) {
          const data = await retryResponse.json();
          throw new Error(data.message || 'Failed to update profile.');
        }

        return await retryResponse.json();
      }

      const data = await response.json();
      throw new Error(data.message || 'Failed to update profile.');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// Network status monitoring
export const getNetworkStatus = () => {
  return {
    isOnline: enterpriseSessionManager.isOnline,
    networkQuality: enterpriseSessionManager.networkQuality,
    connectionType: enterpriseSessionManager.connectionType,
    queuedRequests: enterpriseSessionManager.requestQueue.length
  };
};

// Force process queued requests
export const processQueuedRequests = () => {
  return enterpriseSessionManager.processQueuedRequests();
};


