// Utility for making authenticated API calls to Django backend
import { API_BASE_URL } from '../config';

// Django API base URL (update this to your Django backend URL)
const DJANGO_API_BASE_URL = 'https://your-django-backend.com/api'; // Update this URL

/**
 * Make an authenticated API call to Django backend
 * @param {string} endpoint - The API endpoint (e.g., '/users/profile')
 * @param {Object} options - Fetch options
 * @returns {Promise} - Fetch response
 */
export const djangoApiCall = async (endpoint, options = {}) => {
  // Get the token from sessionStorage
  const token = sessionStorage.getItem('djangoToken');
  
  if (!token) {
    throw new Error('No authentication token found. Please login again.');
  }

  const defaultOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    credentials: 'include', // Include cookies if needed
  };

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  const response = await fetch(`${DJANGO_API_BASE_URL}${endpoint}`, finalOptions);
  
  if (!response.ok) {
    if (response.status === 401) {
      // Token expired or invalid, redirect to login
      sessionStorage.removeItem('djangoToken');
      sessionStorage.removeItem('sessionCode');
      window.location.href = '/login';
      throw new Error('Authentication expired. Please login again.');
    }
    throw new Error(`API call failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

/**
 * GET request to Django API
 */
export const djangoGet = (endpoint) => djangoApiCall(endpoint);

/**
 * POST request to Django API
 */
export const djangoPost = (endpoint, data) => djangoApiCall(endpoint, {
  method: 'POST',
  body: JSON.stringify(data),
});

/**
 * PUT request to Django API
 */
export const djangoPut = (endpoint, data) => djangoApiCall(endpoint, {
  method: 'PUT',
  body: JSON.stringify(data),
});

/**
 * DELETE request to Django API
 */
export const djangoDelete = (endpoint) => djangoApiCall(endpoint, {
  method: 'DELETE',
});

/**
 * Check if user is authenticated for Django API calls
 */
export const isDjangoAuthenticated = () => {
  return !!sessionStorage.getItem('djangoToken');
};

/**
 * Clear Django authentication
 */
export const clearDjangoAuth = () => {
  sessionStorage.removeItem('djangoToken');
}; 


export async function submitInterviewFeedback(userId, rating, feedback) {
  const res = await fetch(`${API_BASE_URL}/auth/interview-feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, rating, feedback })
  });
  if (!res.ok) throw new Error('Failed to submit feedback');
  return res.json();
} 