import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { initializeApp } from "firebase/app";
import { API_BASE_URL } from '../config';
import { User, GraduationCap, Mail, Lock, UserCheck, CheckCircle, ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import Swal from 'sweetalert2';
import { useTheme } from '../components/ThemeContext';

// Firebase config from environment variables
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

const Registration = () => {
  const { theme } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [errors, setErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [referral, setReferral] = useState('');
  const [role, setRole] = useState('applicant');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [customUserId, setCustomUserId] = useState('');
  const [generatedReferralCode, setGeneratedReferralCode] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Initialize Firebase
  useEffect(() => {
    if (!window._firebaseInitialized) {
      initializeApp(firebaseConfig);
      window._firebaseInitialized = true;
    }
  }, []);

  // Password strength checker
  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return 'bg-red-500';
    if (passwordStrength <= 3) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 2) return 'Weak';
    if (passwordStrength <= 3) return 'Medium';
    return 'Strong';
  };

  // Form validation
  const validateStep = (step) => {
    const newErrors = {};
    if (step === 1) {
      if (!email) newErrors.email = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
      if (!password) newErrors.password = 'Password is required';
      else if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
      if (!confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
      else if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    }
    if (step === 2) {
      if (!firstName) newErrors.firstName = 'First name is required';
      if (!lastName) newErrors.lastName = 'Last name is required';
    }
    if (step === 3) {
      if (!acceptedTerms) newErrors.terms = 'Please accept the terms and conditions';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Navigation handlers
  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 3) {
        setCurrentStep(currentStep + 1);
      } else {
        handleSubmit(new Event('submit'));
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Input change handler
  const handleInputChange = (field, value) => {
    switch(field) {
      case 'email': setEmail(value); break;
      case 'password': 
        setPassword(value); 
        setPasswordStrength(checkPasswordStrength(value));
        break;
      case 'confirmPassword': setConfirmPassword(value); break;
      case 'firstName': setFirstName(value); break;
      case 'lastName': setLastName(value); break;
      case 'phoneNumber': setPhoneNumber(value); break;
      case 'address': setAddress(value); break;
      case 'referral': setReferral(value); break;
      case 'role': setRole(value); break;
    }
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  // Email validation
  const validateEmail = (email) => {
    const allowedDomains = ['@gmail.com', '@yahoo.com', '@outlook.com', '@zohomail.com'];
    return allowedDomains.some(domain => email.toLowerCase().endsWith(domain));
  };

  // Password validation
  const validatePassword = (password) => {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/.test(password);
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    if (!acceptedTerms) {
      Swal.fire({
        icon: 'warning',
        title: 'Terms and Conditions Required',
        text: 'You must accept the Terms and Conditions to register.',
        confirmButtonColor: '#3b82f6'
      });
      setLoading(false);
      return;
    }
    
    if (!validateEmail(email)) {
      setError('Email must end with @gmail.com, @yahoo.com, @outlook.com, or @zohomail.com');
      setLoading(false);
      return;
    }
    
    if (!validatePassword(password)) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, number, and special character.');
      setLoading(false);
      return;
    }
    
    // Build FormData for file upload
    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);
    formData.append('first_name', firstName);
    formData.append('last_name', lastName);
    formData.append('phone_number', phoneNumber);
    formData.append('address', address);
    formData.append('referral', referral);
    formData.append('user_role', role);
    if (profilePictureFile) {
      formData.append('profile_picture', profilePictureFile);
    }
    
    const endpoint = `${API_BASE_URL}/auth/register`;
    try {
      setUploadingImage(true);
      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      
      setSuccess('Registration successful! Please verify your email.');
      if (data.customUserId) setCustomUserId(data.customUserId);
      if (data.referralCode) setGeneratedReferralCode(data.referralCode);
      setIsSuccess(true);
      
      setTimeout(() => {
        navigate('/verify-otp', { state: { userId: data.userId } });
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingImage(false);
      setLoading(false);
    }
  };

  // Google sign-in handler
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
        user_role: role,
      };
      
      let success = false;
      let lastError = null;
      
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`Attempt ${attempt} to connect to backend...`);
          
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
          
          setSuccess('Google registration successful! You can now log in.');
          if (data.customUserId) setCustomUserId(data.customUserId);
          if (data.referralCode) setGeneratedReferralCode(data.referralCode);
          
          success = true;
          break;
          
        } catch (fetchError) {
          clearTimeout(fetchError.timeoutId);
          lastError = fetchError;
          
          console.error(`Attempt ${attempt} failed:`, fetchError);
          
          if (fetchError.name === 'AbortError') {
            console.log('Request timed out, retrying...');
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

  // Profile picture handler
  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setProfilePictureFile(file);
    setProfilePicture(URL.createObjectURL(file));
  };

  // Success screen
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center max-w-2xl mx-auto">
          <div className="mb-8 animate-bounce-slow">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-white w-10 h-10 md:w-12 md:h-12" />
            </div>
          </div>
          <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 ${
            theme === 'dark' ? 'text-white' : 'text-gray-800'
          }`}>
            Welcome to <span className="gradient-text">InterView AI!</span>
          </h1>
          <p className={`text-lg md:text-xl mb-6 md:mb-8 leading-relaxed ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Your account has been successfully created. You're now ready to start your interview preparation journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center">
            <button 
              onClick={() => navigate('/verify-otp', { state: { userId: customUserId } })}
              className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 md:px-8 md:py-4 rounded-lg md:rounded-xl font-semibold text-base md:text-lg text-white hover:shadow-lg hover:shadow-blue-500/25 transition-all transform hover:scale-105"
            >
              Continue to Verification
            </button>
            <Link 
              to="/login" 
              className={`border-2 px-6 py-3 md:px-8 md:py-4 rounded-lg md:rounded-xl font-semibold text-base md:text-lg transition-all text-center ${
                theme === 'dark' 
                  ? 'border-purple-600/50 text-white hover:bg-purple-600/20 hover:border-purple-500'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${
      theme === 'dark' 
        ? 'bg-[#030203]' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      {/* Loading overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 md:w-12 md:h-12 border-4 border-t-transparent rounded-full animate-spin mb-3 md:mb-4 ${
              theme === 'dark' ? 'border-purple-500' : 'border-blue-500'
            }`}></div>
            <span className="text-white text-base md:text-lg font-semibold">Registering...</span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="fixed top-0 w-full z-40 glass-effect">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 md:space-x-3">
              <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-purple-600 to-cyan-500'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600'
              }`}>
                <User className="text-white w-4 h-4 md:w-5 md:h-5" />
              </div>
              <span className="text-xl md:text-2xl font-bold gradient-text">InterView AI</span>
            </div>
            <div className="flex items-center space-x-3 md:space-x-6">
              <Link
                to="/login"
                className={`transition-colors flex items-center space-x-1 md:space-x-2 px-3 py-1 md:px-4 md:py-2 rounded-md md:rounded-lg border text-sm md:text-base ${
                  theme === 'dark'
                    ? 'text-white hover:text-cyan-300 bg-gray-800/50 border-purple-600/30 hover:border-purple-500/50'
                    : 'text-gray-600 hover:text-gray-800 bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <UserCheck className="w-3 h-3 md:w-4 md:h-4" />
                <span>Login</span>
              </Link>
              <Link
                to="/"
                className={`hidden sm:flex transition-colors items-center space-x-1 md:space-x-2 text-sm md:text-base ${
                  theme === 'dark'
                    ? 'text-gray-300 hover:text-white'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <ArrowLeft className="w-3 h-3 md:w-4 md:h-4" />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-screen flex items-center justify-center pt-16 md:pt-20 pb-10 px-4 sm:px-6">
        <div className="w-full max-w-md md:max-w-2xl mx-auto">
          {/* Progress Bar */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-center justify-between mb-3 md:mb-4">
              <span className={`text-xs md:text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>Step {currentStep} of 3</span>
              <span className={`text-xs md:text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-500'
              }`}>{Math.round((currentStep / 3) * 100)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 md:h-3">
              <div
                className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 md:h-3 rounded-full transition-all duration-500"
                style={{ width: `${(currentStep / 3) * 100}%` }}
              />
            </div>
            <div className={`flex justify-between mt-1 md:mt-2 text-xs ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
            }`}>
              <span>Account</span>
              <span>Profile</span>
              <span>Preferences</span>
            </div>
          </div>

          {/* Form Container */}
          <div className="glass-effect rounded-xl md:rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg md:shadow-xl border border-white/50">
            {/* Header */}
            <div className="text-center mb-6 md:mb-8">
              <h1 className={`text-2xl sm:text-3xl md:text-4xl font-bold mb-3 md:mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-800'
              }`}>
                Join <span className="gradient-text">InterView AI</span>
              </h1>
              <p className={`text-sm md:text-base lg:text-lg ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Start your journey to interview success with personalized AI-powered preparation
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Step 1: Account Information */}
              {currentStep === 1 && (
                <div className="space-y-4 md:space-y-6">
                  <h2 className={`text-xl md:text-2xl font-semibold mb-4 md:mb-6 flex items-center ${
                    theme === 'dark' ? 'text-white' : 'text-gray-800'
                  }`}>
                    <Mail className={`w-5 h-5 md:w-6 md:h-6 mr-2 md:mr-3 ${
                      theme === 'dark' ? 'text-purple-400' : 'text-blue-600'
                    }`} />
                    Create Your Account
                  </h2>
                  
                  <div>
                    <label className={`block text-xs md:text-sm font-medium mb-1 md:mb-2 ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                    }`}>Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm md:text-base ${
                        theme === 'dark'
                          ? 'bg-gray-800/50 border-gray-600 text-white placeholder-gray-400'
                          : 'bg-white border-gray-200 text-gray-800'
                      }`}
                      placeholder="Enter your email address"
                      required
                    />
                    {errors.email && <p className="text-red-500 text-xs md:text-sm mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label className={`block text-xs md:text-sm font-medium mb-1 md:mb-2 ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                    }`}>Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        className={`w-full px-3 py-2 md:px-4 md:py-3 pr-10 md:pr-12 border-2 rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm md:text-base ${
                          theme === 'dark'
                            ? 'bg-gray-800/50 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-200 text-gray-800'
                        }`}
                        placeholder="Create a strong password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors ${
                          theme === 'dark' 
                            ? 'text-gray-400 hover:text-gray-300' 
                            : 'text-gray-400 hover:text-gray-600'
                        }`}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4 md:w-5 md:h-5" />
                        ) : (
                          <Eye className="w-4 h-4 md:w-5 md:h-5" />
                        )}
                      </button>
                    </div>
                    {password && (
                      <div className="mt-1 md:mt-2">
                        <div className={`flex items-center justify-between text-xs mb-1 ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          <span>Password Strength</span>
                          <span className={`${passwordStrength <= 2 ? 'text-red-500' : passwordStrength <= 3 ? 'text-yellow-500' : 'text-green-500'}`}>
                            {getPasswordStrengthText()}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1">
                          <div
                            className={`h-1 rounded-full transition-all ${getPasswordStrengthColor()}`}
                            style={{ width: `${(passwordStrength / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {errors.password && <p className="text-red-500 text-xs md:text-sm mt-1">{errors.password}</p>}
                  </div>

                  <div>
                    <label className={`block text-xs md:text-sm font-medium mb-1 md:mb-2 ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                    }`}>Confirm Password</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        className={`w-full px-3 py-2 md:px-4 md:py-3 pr-10 md:pr-12 border-2 rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm md:text-base ${
                          theme === 'dark'
                            ? 'bg-gray-800/50 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-200 text-gray-800'
                        }`}
                        placeholder="Confirm your password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className={`absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors ${
                          theme === 'dark' 
                            ? 'text-gray-400 hover:text-gray-300' 
                            : 'text-gray-400 hover:text-gray-600'
                        }`}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4 md:w-5 md:h-5" />
                        ) : (
                          <Eye className="w-4 h-4 md:w-5 md:h-5" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && <p className="text-red-500 text-xs md:text-sm mt-1">{errors.confirmPassword}</p>}
                 
                    
                  </div>
                </div>
              )}

              {/* Step 2: Personal Details */}
              {currentStep === 2 && (
                <div className="space-y-4 md:space-y-6">
                  <h2 className={`text-xl md:text-2xl font-semibold mb-4 md:mb-6 flex items-center ${
                    theme === 'dark' ? 'text-white' : 'text-gray-800'
                  }`}>
                    <User className={`w-5 h-5 md:w-6 md:h-6 mr-2 md:mr-3 ${
                      theme === 'dark' ? 'text-purple-400' : 'text-blue-600'
                    }`} />
                    Personal Information
                  </h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                    <div>
                      <label className={`block text-xs md:text-sm font-medium mb-1 md:mb-2 ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                      }`}>First Name</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm md:text-base ${
                          theme === 'dark'
                            ? 'bg-gray-800/50 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-200 text-gray-800'
                        }`}
                        placeholder="First name"
                        required
                      />
                      {errors.firstName && <p className="text-red-500 text-xs md:text-sm mt-1">{errors.firstName}</p>}
                    </div>
                    
                    <div>
                      <label className={`block text-xs md:text-sm font-medium mb-1 md:mb-2 ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                      }`}>Last Name</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm md:text-base ${
                          theme === 'dark'
                            ? 'bg-gray-800/50 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-200 text-gray-800'
                        }`}
                        placeholder="Last name"
                        required
                      />
                      {errors.lastName && <p className="text-red-500 text-xs md:text-sm mt-1">{errors.lastName}</p>}
                    </div>
                  </div>

                  <div>
                    <label className={`block text-xs md:text-sm font-medium mb-1 md:mb-2 ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                    }`}>Profile Picture</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureChange}
                      className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs md:text-sm ${
                        theme === 'dark'
                          ? 'bg-gray-800/50 border-gray-600 text-white'
                          : 'bg-white border-gray-200 text-gray-800'
                      }`}
                    />
                    {profilePicture && (
                      <div className="mt-3 md:mt-4 flex justify-center">
                        <img src={profilePicture} alt="Profile Preview" className="h-16 w-16 md:h-20 md:w-20 rounded-full object-cover border-4 border-blue-200" />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                    <div>
                      <label className={`block text-xs md:text-sm font-medium mb-1 md:mb-2 ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                      }`}>Phone Number</label>
                      <input
                        type="text"
                        value={phoneNumber}
                        onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                        className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm md:text-base ${
                          theme === 'dark'
                            ? 'bg-gray-800/50 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-200 text-gray-800'
                        }`}
                        placeholder="Phone number"
                      />
                    </div>
                    
                    <div>
                      <label className={`block text-xs md:text-sm font-medium mb-1 md:mb-2 ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                      }`}>Address</label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm md:text-base ${
                          theme === 'dark'
                            ? 'bg-gray-800/50 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-200 text-gray-800'
                        }`}
                        placeholder="Address"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-xs md:text-sm font-medium mb-1 md:mb-2 ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                    }`}>Referral Code (Optional)</label>
                    <input
                      type="text"
                      value={referral}
                      onChange={(e) => handleInputChange('referral', e.target.value)}
                      className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm md:text-base ${
                        theme === 'dark'
                          ? 'bg-gray-800/50 border-gray-600 text-white placeholder-gray-400'
                          : 'bg-white border-gray-200 text-gray-800'
                      }`}
                      placeholder="Enter referral code (if any)"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Terms & Completion */}
              {currentStep === 3 && (
                <div className="space-y-4 md:space-y-6">
                  <h2 className={`text-xl md:text-2xl font-semibold mb-4 md:mb-6 flex items-center ${
                    theme === 'dark' ? 'text-white' : 'text-gray-800'
                  }`}>
                    <CheckCircle className={`w-5 h-5 md:w-6 md:h-6 mr-2 md:mr-3 ${
                      theme === 'dark' ? 'text-purple-400' : 'text-blue-600'
                    }`} />
                    Final Steps
                  </h2>
                  
                  <div className={`border rounded-lg md:rounded-xl p-4 md:p-6 ${
                    theme === 'dark' 
                      ? 'bg-purple-900/20 border-purple-600/30'
                      : 'bg-blue-50 border-blue-200'
                  }`}>
                    <h3 className={`text-base md:text-lg font-semibold mb-2 md:mb-3 ${
                      theme === 'dark' ? 'text-white' : 'text-blue-800'
                    }`}>Almost There!</h3>
                    <p className={`text-sm md:text-base mb-3 md:mb-4 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-blue-700'
                    }`}>
                      You're just one step away from joining our AI-powered interview preparation platform. 
                      Please review and accept our terms to complete your registration.
                    </p>
                    
                    <div className="flex items-start space-x-2 md:space-x-3">
                      <input
                        type="checkbox"
                        id="accept-terms"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="mt-0.5 md:mt-1 h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        required
                      />
                      <label htmlFor="accept-terms" className={`text-xs md:text-sm ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        I accept the{' '}
                        <Link to="/user-conditions" className="text-blue-600 hover:text-blue-800 underline" target="_blank" rel="noopener noreferrer">
                          Terms and Conditions
                        </Link>{' '}
                        and{' '}
                        <Link to="/privacy-policy" className="text-blue-600 hover:text-blue-800 underline" target="_blank" rel="noopener noreferrer">
                          Privacy Policy
                        </Link>
                      </label>
                    </div>
                    {errors.terms && <p className="text-red-500 text-xs md:text-sm mt-1 md:mt-2">{errors.terms}</p>}
                  </div>

                  <div className="text-center">
                    <button
                      onClick={handleGoogleSignIn}
                      type="button"
                      className={`w-full font-semibold py-2 md:py-3 rounded-lg md:rounded-xl border-2 transition-all flex items-center justify-center gap-2 md:gap-3 mb-3 md:mb-4 text-sm md:text-base ${
                        theme === 'dark'
                          ? 'bg-gray-800/50 text-white border-gray-600 hover:bg-gray-700/50 hover:border-gray-500'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                      }`}
                    >
                      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="h-4 w-4 md:h-5 md:w-5" />
                      Sign up with Google
                    </button>
                    <p className={`text-xs md:text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>Or complete registration manually</p>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-6 md:mt-8 pt-4 md:pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className={`px-4 py-2 md:px-6 md:py-3 rounded-lg md:rounded-xl font-medium transition-all flex items-center gap-1 md:gap-2 text-sm md:text-base ${
                    currentStep === 1
                      ? `cursor-not-allowed ${
                          theme === 'dark' 
                            ? 'bg-gray-700 text-gray-500' 
                            : 'bg-gray-200 text-gray-400'
                        }`
                      : `${
                          theme === 'dark'
                            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`
                  }`}
                >
                  <ArrowLeft className="w-3 h-3 md:w-4 md:h-4" />
                  Back
                </button>
                
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2 md:px-8 md:py-3 rounded-lg md:rounded-xl font-medium text-white hover:shadow-lg hover:shadow-blue-500/25 transition-all flex items-center gap-1 md:gap-2 disabled:opacity-50 text-sm md:text-base"
                >
                  {loading ? (
                    <>
                      <div className="w-3 h-3 md:w-4 md:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Creating Account...
                    </>
                  ) : currentStep === 3 ? (
                    <>
                      Complete Registration
                      <CheckCircle className="w-3 h-3 md:w-4 md:h-4" />
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="w-3 h-3 md:w-4 md:h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Error and Success Messages */}
            {error && (
              <div className="mt-4 md:mt-6 p-3 md:p-4 bg-red-50 border border-red-200 rounded-lg md:rounded-xl">
                <p className="text-red-700 text-xs md:text-sm">{error}</p>
              </div>
            )}
            {success && (
              <div className="mt-4 md:mt-6 p-3 md:p-4 bg-green-50 border border-green-200 rounded-lg md:rounded-xl">
                <p className="text-green-700 text-xs md:text-sm">{success}</p>
              </div>
            )}
          </div>

          {/* Footer Links */}
          <div className={`text-center mt-6 md:mt-8 text-xs md:text-sm ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
          }`}>
            <p className="mb-3 md:mb-4">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-800 font-medium">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
      
      {/* Google Sign-in Terms Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
          <div className={`rounded-lg p-4 md:p-6 max-w-md w-full max-h-[80vh] overflow-y-auto ${
            theme === 'dark' 
              ? 'bg-gray-800 border border-gray-600'
              : 'bg-white'
          }`}>
            <div className="flex justify-between items-center mb-3 md:mb-4">
              <h3 className={`text-lg md:text-xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Sign in with Google</h3>
              <button
                onClick={() => setShowTermsModal(false)}
                className={`text-xl md:text-2xl font-bold ${
                  theme === 'dark' 
                    ? 'text-gray-400 hover:text-gray-300'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                ×
              </button>
            </div>
            
            <div className={`text-xs md:text-sm space-y-3 md:space-y-4 mb-4 md:mb-6 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              <p>
                By clicking this you are agreeing our <Link to="/user-conditions" className="text-blue-600 hover:underline">Terms and Conditions</Link>
              </p>
            </div>
            
            {/* Terms Checkbox */}
            <div className="flex items-center space-x-2 md:space-x-3 mb-4 md:mb-6">
              <input
                type="checkbox"
                id="accept-terms-modal-register"
                checked={acceptedTerms}
                onChange={e => setAcceptedTerms(e.target.checked)}
                className="form-checkbox h-4 w-4 md:h-5 md:w-5 text-blue-600 transition duration-150 rounded focus:ring-blue-500 border-gray-300"
              />
              <label htmlFor="accept-terms-modal-register" className={`text-xs md:text-sm select-none ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                I accept the Terms and Conditions
              </label>
            </div>
            
            <div className="flex justify-end space-x-2 md:space-x-3">
              <button
                onClick={() => setShowTermsModal(false)}
                className={`px-3 py-1 md:px-4 md:py-2 border rounded-md md:rounded-lg text-xs md:text-sm ${
                  theme === 'dark'
                    ? 'text-gray-300 border-gray-600 hover:bg-gray-700'
                    : 'text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleGoogleSignInWithTerms}
                disabled={!acceptedTerms}
                className="px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-[#003366] to-[#007BFF] text-white rounded-lg md:rounded-xl hover:from-[#002244] hover:to-[#0066CC] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 md:gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg text-xs md:text-sm"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="h-3 w-3 md:h-4 md:w-4" />
                Sign in with Google
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global styles */}
      <style jsx global>{`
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
        .animate-bounce-slow {
          animation: bounce 2s infinite;
        }
        @keyframes bounce {
          0%, 20%, 53%, 80%, 100% { transform: translateY(0); }
          40%, 43% { transform: translateY(-15px); }
          70% { transform: translateY(-7px); }
        }
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .animate-progress {
          animation: progress 3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Registration;