import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { initializeApp } from "firebase/app";
import { API_BASE_URL, startSessionRefresh } from '../config';
import { Mail, Lock, User, ArrowRight, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../components/AuthContext';
import { useTheme } from '../components/ThemeContext';

// Firebase config from environment variables (set these in your .env as VITE_FIREBASE_API_KEY, etc.)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

if (!window._firebaseInitialized) {
  initializeApp(firebaseConfig);
  window._firebaseInitialized = true;
}

const Login = () => {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      if (data.sessionCode) {
        sessionStorage.setItem('sessionCode', data.sessionCode);
      }
      if (data.token) {
        sessionStorage.setItem('djangoToken', data.token);
      }
      startSessionRefresh();
      window.dispatchEvent(new Event('auth-update'));
      await refreshUser();
      setSuccess('Login successful! Redirecting...');
      setTimeout(() => navigate('/'), 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccess('');
    setShowTermsModal(true);
  };
  
  const handleGoogleSignInWithTerms = async () => {
    if (!acceptedTerms) {
      setError('You must accept the Terms and Conditions to continue.');
      return;
    }
    
    setShowTermsModal(false);
    setLoading(true);
    setError('');
    
    try {
      const auth = getAuth();
      const provider = new GoogleAuthProvider();
      
      let result;
      try {
        const authPromise = signInWithPopup(auth, provider);
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Google sign-in timeout')), 30000)
        );
        result = await Promise.race([authPromise, timeoutPromise]);
      } catch (firebaseError) {
        console.error('Firebase auth error:', firebaseError);
        throw new Error('Google authentication failed. Please try again.');
      }
      
      const user = result.user;
      
      let token;
      try {
        const tokenPromise = user.getIdToken(true);
        const tokenTimeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Token retrieval timeout')), 15000)
        );
        token = await Promise.race([tokenPromise, tokenTimeoutPromise]);
      } catch (tokenError) {
        console.error('Token retrieval error:', tokenError);
        throw new Error('Failed to get authentication token. Please try again.');
      }
      
      const dataToSend = {
        google_id_token: token,
        email: user.email || '',
        first_name: user.displayName ? user.displayName.split(' ')[0] : '',
        last_name: user.displayName ? user.displayName.split(' ').slice(1).join(' ') : '',
        profile_picture: user.photoURL || '',
        phone_number: '',
        address: '',
        referral: '',
        user_role: 'applicant', 
      };
      
      let success = false;
      let lastError = null;
      
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 60000);
          
          const res = await fetch(`${API_BASE_URL}/auth/google-register`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache'
            },
            credentials: 'include',
            body: JSON.stringify(dataToSend),
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          if (!res.ok) {
            const errorData = await res.json().catch(() => ({ message: 'Server error' }));
            throw new Error(errorData.message || `Server error: ${res.status}`);
          }
          
          const data = await res.json();
          
          if (data.sessionCode) {
            sessionStorage.setItem('sessionCode', data.sessionCode);
          }
          if (data.token) {
            sessionStorage.setItem('djangoToken', data.token);
          }
          
          startSessionRefresh();
          window.dispatchEvent(new Event('auth-update'));
          await refreshUser();
          setSuccess('Google login successful! Redirecting...');
          setTimeout(() => navigate('/'), 1000);
          
          success = true;
          break;
          
        } catch (fetchError) {
          clearTimeout(fetchError.timeoutId);
          lastError = fetchError;
          
          if (fetchError.name === 'AbortError') {
            if (attempt < 3) {
              await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
              continue;
            }
          }
          
          if (attempt === 3) {
            throw new Error(`Connection failed after ${attempt} attempts. Please check your internet connection and try again.`);
          }
        }
      }
      
      if (!success) {
        throw lastError || new Error('Failed to connect to server');
      }
      
    } catch (err) {
      console.error('Google sign-in error:', err);
      setError('Google sign-in failed: ' + (err.message || 'Unknown error. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${
      theme === 'dark' 
        ? 'bg-[#030203]' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      <style>{`
        .gradient-text {
          background: ${theme === 'dark' 
            ? 'linear-gradient(135deg, #7042F8, #00D4FF)' 
            : 'linear-gradient(135deg, #003366, #007BFF)'};
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .glass-effect {
          background: ${theme === 'dark'
            ? 'rgba(12, 12, 20, 0.8)'
            : 'rgba(255, 255, 255, 0.8)'};
          backdrop-filter: blur(10px);
          border: 1px solid ${theme === 'dark'
            ? 'rgba(112, 66, 248, 0.2)'
            : 'rgba(255, 255, 255, 0.2)'};
        }
        @media (max-width: 640px) {
          .glass-effect {
            backdrop-filter: none;
            background: ${theme === 'dark'
              ? 'rgba(12, 12, 20, 0.95)'
              : 'rgba(255, 255, 255, 0.95)'};
          }
        }
      `}</style>
      
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3 sm:mb-4"></div>
            <span className="text-white text-base sm:text-lg font-semibold">Signing in...</span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="fixed top-0 w-full z-40 glass-effect">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center">
                <User className="text-white w-3.5 h-3.5 sm:w-5 sm:h-5" />
              </div>
              <span className="text-xl sm:text-2xl font-bold gradient-text">InterView AI</span>
            </div>
            <div className="flex items-center space-x-3 sm:space-x-6">
              <Link
                to="/register"
                className={`transition-colors flex items-center space-x-1 sm:space-x-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-md sm:rounded-lg border text-xs sm:text-base ${
                  theme === 'dark'
                    ? 'text-white hover:text-cyan-300 bg-gray-800/50 border-purple-600/30 hover:border-purple-500/50'
                    : 'text-gray-600 hover:text-gray-800 bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <User className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Register</span>
                <span className="sm:hidden">Sign Up</span>
              </Link>
              <Link
                to="/"
                className={`transition-colors flex items-center space-x-1 sm:space-x-2 text-xs sm:text-base ${
                  theme === 'dark'
                    ? 'text-white hover:text-cyan-300'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Back to Home</span>
                <span className="sm:hidden">Home</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-screen flex items-center justify-center pt-16 sm:pt-20 pb-8 sm:pb-10 px-4">
        <div className="w-full max-w-md mx-auto">
          {/* Form Container */}
          <div className="glass-effect rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xl sm:shadow-2xl border border-white/50">
            {/* Header */}
            <div className="text-center mb-6 sm:mb-8">
              <h1 className={`text-2xl sm:text-4xl font-bold mb-3 sm:mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-800'
              }`}>
                Welcome to <span className="gradient-text">InterView AI</span>
              </h1>
              <p className={`text-sm sm:text-lg ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Sign in to continue your interview preparation journey
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              <div>
                <label className={`flex text-xs sm:text-sm font-medium mb-1 sm:mb-2 items-center ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  <Mail className={`w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 ${
                    theme === 'dark' ? 'text-purple-400' : 'text-blue-600'
                  }`} />
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-3 py-2 sm:px-4 sm:py-3 border-2 rounded-lg sm:rounded-xl focus:ring-2 outline-none transition-all text-sm sm:text-base ${
                    theme === 'dark'
                      ? 'bg-gray-900/50 border-purple-600/30 text-white placeholder-gray-400 focus:ring-purple-500 focus:border-purple-400'
                      : 'bg-white border-gray-200 text-gray-800 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                  placeholder="Enter your email"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className={`flex text-xs sm:text-sm font-medium mb-1 sm:mb-2 items-center ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  <Lock className={`w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 ${
                    theme === 'dark' ? 'text-purple-400' : 'text-blue-600'
                  }`} />
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full px-3 py-2 sm:px-4 sm:py-3 pr-10 sm:pr-12 border-2 rounded-lg sm:rounded-xl focus:ring-2 outline-none transition-all text-sm sm:text-base ${
                      theme === 'dark'
                        ? 'bg-gray-900/50 border-purple-600/30 text-white placeholder-gray-400 focus:ring-purple-500 focus:border-purple-400'
                        : 'bg-white border-gray-200 text-gray-800 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors ${
                      theme === 'dark'
                        ? 'text-gray-400 hover:text-gray-200'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : (
                      <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </button>
                </div>
                <div className="text-right mt-1 sm:mt-2">
                  <Link 
                    to="/forget-password" 
                    className={`text-xs sm:text-sm hover:underline ${
                      theme === 'dark'
                        ? 'text-cyan-400 hover:text-cyan-300'
                        : 'text-blue-600 hover:text-blue-800'
                    }`}
                  >
                    Forgot Password?
                  </Link>
                </div>
              </div>

              <button
                type="submit"
                className={`w-full px-6 py-2.5 sm:px-8 sm:py-3 rounded-lg sm:rounded-xl font-bold text-white transition-all transform hover:scale-[1.02] sm:hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-1 sm:gap-2 text-sm sm:text-base relative overflow-hidden ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-800 hover:from-purple-500 hover:via-purple-600 hover:to-indigo-700 hover:shadow-2xl hover:shadow-purple-500/30 border border-purple-500/30 hover:border-purple-400/50'
                    : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-600 hover:shadow-2xl hover:shadow-blue-500/30'
                }`}
                disabled={loading}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative z-10 flex items-center gap-1 sm:gap-2">
                  {loading ? (
                    <>
                      <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Signing In...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                    </>
                  )}
                </span>
              </button>
            </form>

            <div className="flex items-center my-4 sm:my-6">
              <div className={`flex-1 border-t ${
                theme === 'dark' ? 'border-gray-600' : 'border-gray-300'
              }`}></div>
              <span className={`px-3 sm:px-4 text-xs sm:text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>OR</span>
              <div className={`flex-1 border-t ${
                theme === 'dark' ? 'border-gray-600' : 'border-gray-300'
              }`}></div>
            </div>

            <button
              onClick={handleGoogleSignIn}
              className={`w-full font-semibold py-2 sm:py-3 rounded-lg sm:rounded-xl border-2 transition-all flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4 text-sm sm:text-base relative overflow-hidden transform hover:scale-105 hover:-translate-y-1 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-gray-800 via-gray-900 to-black text-white border-purple-600/40 hover:from-gray-700 hover:via-gray-800 hover:to-gray-900 hover:border-purple-500/60 hover:shadow-xl hover:shadow-purple-500/20'
                  : 'bg-gradient-to-r from-white via-gray-50 to-gray-100 text-gray-700 border-gray-300 hover:from-gray-50 hover:via-white hover:to-gray-50 hover:border-gray-400 hover:shadow-xl hover:shadow-gray-500/20'
              }`}
              disabled={loading}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10 flex items-center gap-2 sm:gap-3">
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="h-4 w-4 sm:h-5 sm:w-5" />
                Sign in with Google
              </span>
            </button>

            {error && (
              <div className={`mt-3 sm:mt-4 p-2 sm:p-3 border rounded-md sm:rounded-lg ${
                theme === 'dark'
                  ? 'bg-red-900/20 border-red-600/30'
                  : 'bg-red-50 border-red-200'
              }`}>
                <p className={`text-xs sm:text-sm text-center ${
                  theme === 'dark' ? 'text-red-300' : 'text-red-700'
                }`}>{error}</p>
              </div>
            )}
            {success && (
              <div className={`mt-3 sm:mt-4 p-2 sm:p-3 border rounded-md sm:rounded-lg ${
                theme === 'dark'
                  ? 'bg-green-900/20 border-green-600/30'
                  : 'bg-green-50 border-green-200'
              }`}>
                <p className={`text-xs sm:text-sm text-center ${
                  theme === 'dark' ? 'text-green-300' : 'text-green-700'
                }`}>{success}</p>
              </div>
            )}

            <div className={`text-center mt-4 sm:mt-6 text-xs sm:text-sm ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <p>
                Don't have an account?{' '}
                <Link to="/register" className={`font-medium ${
                  theme === 'dark'
                    ? 'text-cyan-400 hover:text-cyan-300'
                    : 'text-blue-600 hover:text-blue-800'
                }`}>
                  Register here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Google Sign-in Terms Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-3 sm:mb-4">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Sign in with Google</h3>
              <button
                onClick={() => setShowTermsModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            <div className="text-gray-700 text-xs sm:text-sm space-y-3 sm:space-y-4 mb-4 sm:mb-6">
              <p>
                By clicking this you are agreeing our <Link to="/terms" className="text-blue-600 hover:underline">Terms and Conditions</Link>
              </p>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-3 mb-4 sm:mb-6">
              <input
                type="checkbox"
                id="accept-terms-modal"
                checked={acceptedTerms}
                onChange={e => setAcceptedTerms(e.target.checked)}
                className="form-checkbox h-4 w-4 sm:h-5 sm:w-5 text-blue-600 transition duration-150 rounded focus:ring-blue-500 border-gray-300"
              />
              <label htmlFor="accept-terms-modal" className="text-xs sm:text-sm text-gray-700 select-none">
                I accept the Terms and Conditions
              </label>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
              <button
                onClick={() => setShowTermsModal(false)}
                className="px-3 py-1.5 sm:px-4 sm:py-2 text-gray-600 border border-gray-300 rounded-md sm:rounded-lg hover:bg-gray-50 text-sm sm:text-base"
              >
                Cancel
              </button>
              <button
                onClick={handleGoogleSignInWithTerms}
                disabled={!acceptedTerms}
                className="px-4 py-2 sm:px-6 sm:py-3 bg-gradient-to-r from-[#003366] to-[#007BFF] text-white rounded-lg sm:rounded-xl hover:from-[#002244] hover:to-[#0066CC] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1 sm:gap-2 transition-all duration-300 transform hover:scale-[1.02] sm:hover:scale-105 shadow-md sm:shadow-lg text-sm sm:text-base"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="h-3 w-3 sm:h-4 sm:w-4" />
                Sign in with Google
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;