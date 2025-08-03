import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useTheme } from '../components/ThemeContext';
import { 
  Upload, 
  FileText, 
  Briefcase, 
  Mic, 
  ArrowRight, 
  CheckCircle,
  Cloud,
  Shield,
  Zap,
  User,
  Bot,
  Edit,
  FileUp,
  X,
  Clock,
  Play,
  FileInput,
  File,
  Loader2,
  Lightbulb
} from 'lucide-react';

import { djangoApiRequest } from '../config';

const InterviewSetup = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [cvFile, setCvFile] = useState(null);
  const [jobFile, setJobFile] = useState(null);
  const [interviewMethod] = useState('voice');
  const [isUploading, setIsUploading] = useState(false);
  const [interviewDuration, setInterviewDuration] = useState('');
  const [durationError, setDurationError] = useState('');
  const [customQuestionInput, setCustomQuestionInput] = useState('');
  
  // Multi-step states
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedDuration, setSelectedDuration] = useState('');
  const [cvUploaded, setCvUploaded] = useState(false);
  const [jobMode, setJobMode] = useState('text');
  const [noDocumentFile, setNoDocumentFile] = useState(false);
  const [cvText, setCvText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const cvIdRef = useRef(null);
  const jdIdRef = useRef(null);

  // Duration options
  const durations = [
    { value: 90, label: 'Short', subtitle: 'Quick Practice', icon: <Clock size={24} /> },
    { value: 150, label: 'Medium', subtitle: 'Standard Session', icon: <Clock size={24} /> },
    { value: 210, label: 'Long', subtitle: 'In-depth Review', icon: <Clock size={24} /> },
    { value: 280, label: 'Extra Long', subtitle: 'Comprehensive Prep', icon: <Clock size={24} /> }
  ];

  const clearJobDescription = () => {
    setJobFile(null);
    setCustomQuestionInput('');
    jdIdRef.current = null;
  };

  const handleDurationSelect = (duration) => {
    setSelectedDuration(duration);
    setInterviewDuration(duration);
    setDurationError('');
  };

  const handleStep1Complete = () => {
    if (!selectedDuration) {
      setDurationError('Please select a duration to continue');
      return;
    }
    setCurrentStep(2);
  };

  const handleBackStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCvUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.doc,.docx,.txt';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        handleFileUpload(file, 'cv');
        // Remove the immediate step change as it's now handled in handleFileUpload
      }
    };
    input.click();
  };

  const handleCvTextUpload = async () => {
    if (!cvText.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing CV Details',
        text: 'Please enter your CV details',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }
    

    
    setIsProcessing(true);
    try {
      const res = await djangoApiRequest('/setup/upload/cv/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cv_text: cvText })
      });
      const data = await res.json();
      console.log('CV text upload response:', data);
      
      if (data.cv_id) {
        cvIdRef.current = data.cv_id;
        setCvUploaded(true);
        console.log('CV ID set to:', data.cv_id);
        
        // Add delay to show success state, then auto-move to next step
        setTimeout(() => {
          setCurrentStep(3);
        }, 1500);
      } else {
        console.error('No cv_id in response:', data);
        Swal.fire({
          icon: 'error',
          title: 'Upload Failed',
          text: 'Failed to upload CV text. Server response missing CV ID. Please try again.',
          confirmButtonColor: '#3b82f6'
        });
      }
    } catch (err) {
      console.error('CV text upload error:', err);
      if (err.message.includes('Session expired') || err.message.includes('No session code found')) {
        Swal.fire({
          icon: 'warning',
          title: 'Authentication Error',
          text: 'Please log in again.',
          confirmButtonColor: '#3b82f6'
        }).then(() => {
          navigate('/login');
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Upload Failed',
          text: `Failed to upload CV text: ${err.message}. Please try again.`,
          confirmButtonColor: '#3b82f6'
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (file, type) => {
    setIsProcessing(true);
    if (type === 'cv') {
      setCvFile(file);
      const formData = new FormData();
      formData.append('cv', file);
      try {
        const res = await djangoApiRequest('/setup/upload/cv/', {
          method: 'POST',
          body: formData
        });
        const data = await res.json();
        if (data.cv_id) {
          cvIdRef.current = data.cv_id;
          setCvUploaded(true);
          
          // Add delay to show success state, then auto-move to next step
          setTimeout(() => {
            setCurrentStep(3);
          }, 1500);
        }
      } catch (err) {
        console.error('CV upload error:', err);
        if (err.message.includes('Session expired') || err.message.includes('No session code found')) {
          Swal.fire({
            icon: 'warning',
            title: 'Authentication Error',
            text: 'Please log in again.',
            confirmButtonColor: '#3b82f6'
          }).then(() => {
            navigate('/login');
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: 'Failed to upload CV. Please try again.',
            confirmButtonColor: '#3b82f6'
          });
        }
      }
    } else if (type === 'job') {
      setJobFile(file);
      const formData = new FormData();
      formData.append('jd', file);
      try {
        const res = await djangoApiRequest('/setup/upload/jd/', {
          method: 'POST',
          body: formData
        });
        const data = await res.json();
        if (data.jd_id) {
          jdIdRef.current = data.jd_id;
        }
      } catch (err) {
        console.error('JD file upload error:', err);
        if (err.message.includes('Session expired') || err.message.includes('No session code found')) {
          Swal.fire({
            icon: 'warning',
            title: 'Authentication Error',
            text: 'Please log in again.',
            confirmButtonColor: '#3b82f6'
          }).then(() => {
            navigate('/login');
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: 'Failed to upload job description. Please try again.',
            confirmButtonColor: '#3b82f6'
          });
        }
      }
    }
    setIsProcessing(false);
  };

  const handleStartInterview = async () => {
    // Clear previous errors
    setDurationError('');
    
    // Validate interview duration
    if (!interviewDuration || interviewDuration === '') {
      setDurationError('Please select an interview duration');
      return;
    }
    
    // Validate CV is uploaded
    if (!cvIdRef.current) {
      Swal.fire({
        icon: 'warning',
        title: 'CV Required',
        text: 'Please upload your CV or enter CV details first',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }
    
    // Handle job description upload if needed
    if (!jdIdRef.current && !customQuestionInput.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Job Description Required',
        text: 'Please provide job description (either upload a file or type in the textarea)',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }
    
    // If we have custom text but no jd_id, upload the text first
    if (customQuestionInput.trim() && !jdIdRef.current) {
      setIsUploading(true);
      try {
        const res = await djangoApiRequest('/setup/upload/jd/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ jd_text: customQuestionInput })
        });
        const data = await res.json();
        if (data.jd_id) {
          jdIdRef.current = data.jd_id;
        } else {
          setIsUploading(false);
          Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: 'Failed to upload job description text. Please try again.',
            confirmButtonColor: '#3b82f6'
          });
          return;
        }
      } catch (err) {
        setIsUploading(false);
        console.error('JD text upload error:', err);
        if (err.message.includes('Session expired') || err.message.includes('No session code found')) {
          Swal.fire({
            icon: 'warning',
            title: 'Authentication Error',
            text: 'Please log in again.',
            confirmButtonColor: '#3b82f6'
          }).then(() => {
            navigate('/login');
          });
          return;
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: 'Failed to upload job description text. Please try again.',
            confirmButtonColor: '#3b82f6'
          });
          return;
        }
      }
    }

    // Final validation
    if (!cvIdRef.current || !jdIdRef.current) {
      setIsUploading(false);
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please make sure both CV and Job Description are uploaded and processed.',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }

    // Start the interview
    if (!isUploading) {
      setIsUploading(true);
    }
    
    const interview_length = `${interviewDuration} min`;
    try {
      const res = await djangoApiRequest('/start/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cv_id: cvIdRef.current,
          jd_id: jdIdRef.current,
          interview_length
        })
      });
      const data = await res.json();
      console.log('Start interview response:', data);
      
      if (data.session_id) {
        setIsUploading(false);
        navigate('/interview-room', {
          state: {
            interviewMethod,
            cvFile: cvFile?.name || 'Text CV',
            jobFile: jobFile?.name || 'Text Job Description',
            interviewDuration,
            session_id: data.session_id
          }
        });
      } else {
        setIsUploading(false);
        console.error('No session_id in response:', data);
        Swal.fire({
          icon: 'error',
          title: 'Interview Start Failed',
          text: 'Failed to start interview. Server response missing session ID. Please try again.',
          confirmButtonColor: '#3b82f6'
        });
      }
    } catch (err) {
      setIsUploading(false);
      console.error('Start interview error:', err);
      if (err.message.includes('Session expired') || err.message.includes('No session code found')) {
        Swal.fire({
          icon: 'warning',
          title: 'Authentication Error',
          text: 'Please log in again.',
          confirmButtonColor: '#3b82f6'
        }).then(() => {
          navigate('/login');
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Interview Start Failed',
          text: `Failed to start interview: ${err.message}. Please try again.`,
          confirmButtonColor: '#3b82f6'
        });
      }
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 to-blue-900' 
        : 'bg-gradient-to-br from-gray-50 to-blue-50'
    }`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-8 md:mb-16">
          <div className="flex items-center space-x-2 sm:space-x-4 md:space-x-8">
            {[1, 2, 3].map((step) => (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 md:w-14 md:h-14 rounded-full flex items-center justify-center text-white font-bold text-sm md:text-lg shadow-lg transition-all ${
                      currentStep >= step
                        ? "bg-gradient-to-r from-blue-600 to-purple-600"
                        : "bg-gray-300"
                    }`}
                  >
                    {step}
                  </div>
                  <span
                    className={`mt-2 text-xs md:text-sm font-medium ${
                      currentStep >= step 
                        ? "text-blue-600" 
                        : theme === 'dark' ? "text-gray-300" : "text-gray-400"
                    }`}
                  >
                    {step === 1 && "Config"}
                    {step === 2 && "CV"}
                    {step === 3 && "Job"}
                  </span>
                </div>
                {step < 3 && (
                  <div
                    className={`w-8 sm:w-12 md:w-16 h-1 ${
                      currentStep > step
                        ? "bg-gradient-to-r from-blue-500 to-purple-500"
                        : "bg-gray-200"
                    }`}
                  ></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Step 1: Interview Configuration */}
        {currentStep === 1 && (
          <div className="text-center">
            <div className="flex items-center justify-center mb-4 md:mb-6">
              <Zap className="text-purple-600 text-2xl md:text-3xl mr-2 md:mr-3" />
              <h1 className={`text-2xl md:text-4xl font-bold ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Interview Configuration
              </h1>
            </div>
            <p className={`mb-8 md:mb-12 text-base md:text-xl max-w-2xl mx-auto px-4 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Select your preferred interview duration to get started with your personalized practice session
            </p>

            <div className={`rounded-xl md:rounded-3xl p-4 md:p-8 mb-6 md:mb-8 shadow-lg md:shadow-xl border max-w-4xl mx-auto ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white border-gray-100'
            }`}>
              <h3 className={`text-xl md:text-2xl font-semibold mb-4 md:mb-8 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Choose Duration
              </h3>
              <div className="grid grid-cols-2 gap-3 md:gap-6">
                {durations.map((duration) => (
                  <button
                    key={duration.value}
                    onClick={() => handleDurationSelect(duration.value)}
                    className={`p-3 md:p-6 rounded-xl md:rounded-2xl border-2 transition-all duration-300 hover:scale-105 shadow-sm md:shadow-md flex flex-col items-center ${
                      selectedDuration === duration.value
                        ? "border-purple-500 bg-purple-50 text-purple-700 shadow-md md:shadow-lg"
                        : theme === 'dark'
                          ? "border-gray-600 bg-gray-700 text-gray-300 hover:border-purple-400 hover:bg-gray-600 hover:shadow-md md:hover:shadow-lg"
                          : "border-gray-200 bg-white text-gray-700 hover:border-purple-300 hover:shadow-md md:hover:shadow-lg"
                    }`}
                  >
                    <div className="text-purple-600 mb-1 md:mb-3">{duration.icon}</div>
                    <div className="text-base md:text-2xl font-bold">{duration.label}</div>
                    <div className={`text-xs md:text-sm mt-1 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>{duration.subtitle}</div>
                  </button>
                ))}
              </div>
              {durationError && (
                <p className="text-red-600 text-xs md:text-sm mt-2 md:mt-4 font-medium">
                  {durationError}
                </p>
              )}
            </div>

            <button
              onClick={handleStep1Complete}
              disabled={!selectedDuration}
              className={`px-6 py-3 md:px-10 md:py-4 rounded-xl md:rounded-2xl font-semibold text-base md:text-lg text-white transition-all duration-300 shadow-lg md:shadow-xl ${
                selectedDuration
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:shadow-xl md:hover:shadow-2xl transform hover:-translate-y-1"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              Continue to Upload
              <ArrowRight className="inline ml-2 h-4 w-4 md:h-5 md:w-5" />
            </button>
          </div>
        )}

        {/* Step 2: CV Upload */}
        {currentStep === 2 && (
          <div className="max-w-4xl mx-auto px-4 sm:px-0">
            <div className="mb-6 md:mb-8">
              <button
                onClick={handleBackStep}
                className={`flex items-center px-4 py-2 transition-colors duration-200 rounded-lg shadow-sm border text-sm md:text-base ${
                  theme === 'dark'
                    ? 'text-gray-300 hover:text-white bg-gray-800 border-gray-600 hover:border-gray-500'
                    : 'text-gray-600 hover:text-gray-900 bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <ArrowRight className="h-4 w-4 md:h-5 md:w-5 mr-2 transform rotate-180" />
                Back
              </button>
            </div>

            <div className="text-center mb-8 md:mb-12">
              <div className="flex items-center justify-center mb-2 md:mb-4">
                <FileText className="text-blue-600 text-2xl md:text-3xl mr-2 md:mr-3" />
                <h1 className={`text-2xl md:text-4xl font-bold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Upload Your CV
                </h1>
              </div>
              <p className={`text-base md:text-xl max-w-2xl mx-auto ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Upload your resume or enter details manually to personalize your interview experience
              </p>
            </div>

            <div className="flex items-center justify-center mb-6 md:mb-8">
              <label className={`flex items-center cursor-pointer px-4 py-2 md:px-6 md:py-3 rounded-lg md:rounded-xl shadow-sm border text-sm md:text-base ${
                theme === 'dark'
                  ? 'bg-gray-800 border-gray-600 hover:border-gray-500'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}>
                <input
                  type="checkbox"
                  checked={noDocumentFile}
                  onChange={(e) => setNoDocumentFile(e.target.checked)}
                  className="mr-2 md:mr-3 h-4 w-4 md:h-5 md:w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className={`font-medium ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  I prefer to type my CV details
                </span>
              </label>
            </div>

            <div className={`rounded-xl md:rounded-3xl p-4 md:p-8 shadow-lg md:shadow-xl border ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-100'
            }`}>
              <div className={`text-center transition-all duration-300 ${cvUploaded ? "opacity-75" : ""}`}>
                <div
                  className={`w-16 h-16 md:w-24 md:h-24 rounded-full mx-auto mb-4 md:mb-6 flex items-center justify-center shadow-md md:shadow-lg ${
                    cvUploaded 
                      ? "bg-green-500 animate-bounce" 
                      : noDocumentFile 
                        ? "bg-blue-100" 
                        : "bg-blue-500"
                  }`}
                >
                  {cvUploaded ? (
                    <CheckCircle className="text-white text-2xl md:text-3xl" />
                  ) : noDocumentFile ? (
                    <Edit className="text-blue-600 text-2xl md:text-3xl" />
                  ) : (
                    <FileUp className="text-white text-2xl md:text-3xl" />
                  )}
                </div>

                {cvUploaded ? (
                  <div className="space-y-3 md:space-y-4">
                    <h3 className="text-xl md:text-2xl font-semibold text-green-600 mb-1 md:mb-2">
                      CV Successfully Uploaded!
                    </h3>
                    <p className={`mb-4 md:mb-6 text-sm md:text-base ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      {cvFile?.name || "Your CV details have been saved"}
                    </p>
                    <div className="flex items-center justify-center space-x-2">
                      <Loader2 className="h-5 w-5 text-green-600 animate-spin" />
                      <span className="text-green-600 font-medium">
                        Proceeding to next step...
                      </span>
                    </div>
                  </div>
                ) : !noDocumentFile ? (
                  <div className="space-y-4 md:space-y-6">
                    <h3 className={`text-xl md:text-2xl font-semibold mb-1 md:mb-2 ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      Upload Your CV
                    </h3>
                    <p className={`mb-4 md:mb-6 text-sm md:text-lg ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      Supported formats: PDF, DOC, DOCX, TXT
                    </p>
                    <button
                      onClick={handleCvUpload}
                      disabled={isProcessing}
                      className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2.5 md:px-8 md:py-3.5 rounded-lg md:rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm md:text-base"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="inline mr-2 h-4 w-4 md:h-5 md:w-5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Upload className="inline mr-2 h-4 w-4 md:h-5 md:w-5" />
                          Select File
                        </>
                      )}
                    </button>
                    <p className={`text-xs md:text-sm mt-2 md:mt-4 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      Don't have a file?{' '}
                      <button 
                        onClick={() => setNoDocumentFile(true)}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        Enter details manually
                      </button>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 md:space-y-6">
                    {isProcessing ? (
                      // Processing state for CV text upload
                      <div className="text-center py-8">
                        <Loader2 className="text-blue-600 text-3xl md:text-4xl mb-4 animate-spin mx-auto" />
                        <h3 className={`text-xl md:text-2xl font-semibold mb-2 ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          Processing Your CV...
                        </h3>
                        <p className={`text-sm md:text-base ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                        }`}>
                          Please wait while we save your CV details
                        </p>
                      </div>
                    ) : (
                      <>
                        <h3 className={`text-xl md:text-2xl font-semibold mb-1 md:mb-2 ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          Enter Your CV Details
                        </h3>
                        <p className={`mb-2 md:mb-4 text-sm md:text-lg ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                        }`}>
                          Provide your professional information below
                        </p>
                        <textarea
                          value={cvText}
                          onChange={(e) => setCvText(e.target.value)}
                          placeholder={`Example: 
• Name: Rian Hasan Siam
• Email: rianh@example.com
• Phone: (123) 456-7890
• Current Position: Software Developer
• Experience: 3+ years in web development
• Education: B.S. Computer Science
• Skills: JavaScript, React, Node.js
• Projects: Built a full-stack application...`}
                          className={`scrollbar-hide w-full h-48 p-4 md:p-5 border-2 rounded-lg md:rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-left text-sm md:text-base ${
                            theme === 'dark'
                              ? 'bg-gray-700 border-gray-600 text-gray-200 placeholder-gray-400'
                              : 'bg-white border-gray-200 text-gray-700 placeholder-gray-400'
                          }`}
                          disabled={isProcessing}
                        />
                        <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4">
                          <button
                            onClick={() => setNoDocumentFile(false)}
                            className={`px-4 py-2 md:px-6 md:py-3 rounded-lg md:rounded-xl font-medium transition-colors duration-200 text-sm md:text-base ${
                              theme === 'dark'
                                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                            disabled={isProcessing}
                          >
                            Back to File Upload
                          </button>
                          <button
                            onClick={handleCvTextUpload}
                            disabled={!cvText.trim() || isProcessing}
                            className={`px-6 py-2 md:px-8 md:py-3 rounded-lg md:rounded-xl font-medium transition-all duration-200 shadow-md md:shadow-lg ${
                              cvText.trim() && !isProcessing
                                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 hover:shadow-lg md:hover:shadow-xl transform hover:-translate-y-1"
                                : "bg-gray-300 text-gray-500 cursor-not-allowed"
                            } text-sm md:text-base`}
                          >
                            {isProcessing ? (
                              <>
                                <Loader2 className="inline mr-2 h-4 w-4 md:h-5 md:w-5 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              <>
                                <FileText className="inline mr-2 h-4 w-4 md:h-5 md:w-5" />
                                Save CV Details
                              </>
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Job Description */}
        {currentStep === 3 && (
          <div className="max-w-4xl mx-auto px-4 sm:px-0">
            <div className="mb-6 md:mb-8">
              <button
                onClick={handleBackStep}
                className={`flex items-center px-4 py-2 transition-colors duration-200 rounded-lg shadow-sm border text-sm md:text-base ${
                  theme === 'dark'
                    ? 'text-gray-300 hover:text-white bg-gray-800 border-gray-600 hover:border-gray-500'
                    : 'text-gray-600 hover:text-gray-900 bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <ArrowRight className="h-4 w-4 md:h-5 md:w-5 mr-2 transform rotate-180" />
                Back
              </button>
            </div>

            <div className="text-center mb-8 md:mb-12">
              <div className="flex items-center justify-center mb-2 md:mb-4">
                <Briefcase className="text-green-600 text-2xl md:text-3xl mr-2 md:mr-3" />
                <h1 className={`text-2xl md:text-4xl font-bold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Job Description
                </h1>
              </div>
              <p className={`text-base md:text-xl max-w-2xl mx-auto ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Provide the job description to get targeted interview questions
              </p>
            </div>

            <div className={`rounded-xl md:rounded-3xl p-4 md:p-8 shadow-lg md:shadow-xl border mb-8 md:mb-10 ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-100'
            }`}>
              {/* Toggle Buttons */}
              <div className="flex justify-center mb-6 md:mb-8">
                <div className={`inline-flex p-1 rounded-lg md:rounded-xl shadow-inner ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                }`}>
                  <button
                    onClick={() => setJobMode("text")}
                    className={`px-4 py-2 md:px-8 md:py-3 rounded-md md:rounded-lg font-medium text-sm md:text-lg transition-all duration-200 flex items-center gap-1 md:gap-2 ${
                      jobMode === "text"
                        ? theme === 'dark'
                          ? "bg-gray-600 text-white shadow-sm"
                          : "bg-white text-gray-900 shadow-sm"
                        : theme === 'dark'
                          ? "text-gray-400 hover:text-gray-200"
                          : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    <FileText size={16} className="md:size-5" />
                    <span className="hidden sm:inline">Paste Text</span>
                  </button>
                  <h1 className={`font-bold mt-1 md:mt-3 mx-1 md:mx-3 text-xs md:text-base ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>OR</h1>
                  <button
                    onClick={() => setJobMode("file")}
                    className={`px-4 py-2 md:px-8 md:py-3 rounded-md md:rounded-lg font-medium text-sm md:text-lg transition-all duration-200 flex items-center gap-1 md:gap-2 ${
                      jobMode === "file"
                        ? theme === 'dark'
                          ? "bg-gray-600 text-white shadow-sm"
                          : "bg-white text-gray-900 shadow-sm"
                        : theme === 'dark'
                          ? "text-gray-400 hover:text-gray-200"
                          : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    <FileInput size={16} className="md:size-5" />
                    <span className="hidden sm:inline">Upload File</span>
                  </button>
                </div>
              </div>

              {/* Content Area */}
              {jobMode === "text" ? (
                <div className="relative">
                  <label className={`block text-sm md:text-base font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Job Description Text
                  </label>
                  <textarea
                    value={customQuestionInput}
                    onChange={(e) => setCustomQuestionInput(e.target.value)}
                    placeholder={`Paste the full job description here, including:
                    
• Job Title: Senior Software Engineer
• Company: Tech Innovations Inc.
• Responsibilities: Develop web applications, collaborate with team...
• Requirements: 5+ years experience, JavaScript, React...
• Qualifications: Bachelor's degree in CS or related field...
• Skills: Problem-solving, communication...
• Benefits: Health insurance, remote work...`}
                    className={`scrollbar-hide w-full h-48 md:h-64 p-4 md:p-5 border-2 rounded-lg md:rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 text-left text-sm md:text-base ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-gray-200 placeholder-gray-400'
                        : 'bg-white border-gray-200 text-gray-700 placeholder-gray-400'
                    }`}
                  />
                  {customQuestionInput && (
                    <button
                      onClick={clearJobDescription}
                      className={`absolute top-8 md:top-10 right-2 md:right-4 text-red-500 hover:text-red-700 transition-colors duration-200 rounded-full p-1 md:p-2 shadow-md ${
                        theme === 'dark' ? 'bg-gray-700' : 'bg-white'
                      }`}
                    >
                      <X className="h-4 w-4 md:h-5 md:w-5" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-center">
                  <label className="cursor-pointer">
                    <div className={`border-2 border-dashed rounded-xl md:rounded-2xl p-6 md:p-12 transition-colors duration-200 ${
                      theme === 'dark'
                        ? 'border-green-600 hover:border-green-500'
                        : 'border-green-300 hover:border-green-400'
                    }`}>
                      <div className="flex flex-col items-center justify-center">
                        {isProcessing ? (
                          <>
                            <Loader2 className="text-green-500 text-3xl md:text-4xl mb-3 md:mb-4 animate-spin" />
                            <h3 className={`text-lg md:text-xl font-semibold mb-1 md:mb-2 ${
                              theme === 'dark' ? 'text-white' : 'text-gray-900'
                            }`}>
                              Processing File...
                            </h3>
                          </>
                        ) : (
                          <>
                            <Upload className="text-green-500 text-3xl md:text-4xl mb-3 md:mb-4" />
                            <h3 className={`text-lg md:text-xl font-semibold mb-1 md:mb-2 ${
                              theme === 'dark' ? 'text-white' : 'text-gray-900'
                            }`}>
                              Upload Job Description
                            </h3>
                            <p className={`mb-4 md:mb-6 text-sm md:text-base max-w-md mx-auto ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                            }`}>
                              Drag and drop your file here, or click to browse. Supported formats: PDF, DOC, DOCX, TXT
                            </p>
                            <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-2 md:px-8 md:py-3 rounded-lg md:rounded-xl font-medium hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl inline-flex items-center gap-1 md:gap-2 text-sm md:text-base">
                              <File className="h-4 w-4 md:h-5 md:w-5" />
                              Choose File
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={e => handleFileUpload(e.target.files[0], 'job')}
                      className="hidden"
                      disabled={isProcessing}
                    />
                  </label>
                  {jobFile && (
                    <div className={`mt-4 md:mt-6 rounded-lg p-3 md:p-4 inline-flex items-center gap-2 md:gap-3 text-sm md:text-base ${
                      theme === 'dark' ? 'bg-green-900 bg-opacity-30' : 'bg-green-50'
                    }`}>
                      <FileText className="text-green-600" />
                      <span className={`font-medium truncate max-w-xs ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                      }`}>{jobFile.name}</span>
                      <button 
                        onClick={clearJobDescription}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4 md:h-5 md:w-5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Start Interview Button */}
            <div className="text-center">
              <button 
                onClick={handleStartInterview}
                disabled={isUploading || !cvIdRef.current || (!jdIdRef.current && !customQuestionInput.trim())}
                className={`inline-flex items-center justify-center space-x-2 md:space-x-3 px-6 py-3 md:px-12 md:py-4 rounded-xl md:rounded-2xl text-white font-bold text-sm md:text-lg transition-all duration-300 shadow-lg md:shadow-xl min-w-[180px] md:min-w-[250px] ${
                  isUploading || !cvIdRef.current || (!jdIdRef.current && !customQuestionInput.trim())
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transform hover:scale-105 hover:shadow-lg md:hover:shadow-2xl'
                }`}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-5 w-5 md:h-6 md:w-6 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5 md:h-6 md:w-6" />
                    <span>Start Interview</span>
                  </>
                )}
              </button>
              {(!cvIdRef.current || (!jdIdRef.current && !customQuestionInput.trim())) && (
                <p className="text-red-500 text-xs md:text-sm mt-2 md:mt-3">
                  Please complete all required fields to start the interview
                </p>
              )}
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 my-6 md:my-10 px-4 sm:px-0">
          <div className={`rounded-xl md:rounded-2xl p-4 md:p-6 text-center shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl transition-all duration-300 border ${
            theme === 'dark'
              ? 'bg-gray-800 border-blue-800 hover:border-blue-700'
              : 'bg-white border-blue-100 hover:border-blue-200'
          }`}>
            <div className={`w-12 h-12 md:w-14 md:h-14 rounded-lg md:rounded-xl mx-auto mb-3 md:mb-4 flex items-center justify-center shadow-inner ${
              theme === 'dark' ? 'bg-blue-900 bg-opacity-30' : 'bg-blue-100'
            }`}>
              <Bot className="text-blue-600 text-xl md:text-2xl" />
            </div>
            <h3 className={`font-semibold mb-1 md:mb-2 text-base md:text-lg ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>AI-Powered Questions</h3>
            <p className={`text-xs md:text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Our advanced AI analyzes your CV and job description to generate personalized interview questions
            </p>
          </div>

          <div className={`rounded-xl md:rounded-2xl p-4 md:p-6 text-center shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl transition-all duration-300 border ${
            theme === 'dark'
              ? 'bg-gray-800 border-purple-800 hover:border-purple-700'
              : 'bg-white border-purple-100 hover:border-purple-200'
          }`}>
            <div className={`w-12 h-12 md:w-14 md:h-14 rounded-lg md:rounded-xl mx-auto mb-3 md:mb-4 flex items-center justify-center shadow-inner ${
              theme === 'dark' ? 'bg-purple-900 bg-opacity-30' : 'bg-purple-100'
            }`}>
              <Shield className="text-purple-600 text-xl md:text-2xl" />
            </div>
            <h3 className={`font-semibold mb-1 md:mb-2 text-base md:text-lg ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Secure & Private</h3>
            <p className={`text-xs md:text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Your documents and data are encrypted and never shared with third parties
            </p>
          </div>

          <div className={`rounded-xl md:rounded-2xl p-4 md:p-6 text-center shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl transition-all duration-300 border ${
            theme === 'dark'
              ? 'bg-gray-800 border-green-800 hover:border-green-700'
              : 'bg-white border-green-100 hover:border-green-200'
          }`}>
            <div className={`w-12 h-12 md:w-14 md:h-14 rounded-lg md:rounded-xl mx-auto mb-3 md:mb-4 flex items-center justify-center shadow-inner ${
              theme === 'dark' ? 'bg-green-900 bg-opacity-30' : 'bg-green-100'
            }`}>
              <Mic className="text-green-600 text-xl md:text-2xl" />
            </div>
            <h3 className={`font-semibold mb-1 md:mb-2 text-base md:text-lg ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>Voice Simulation</h3>
            <p className={`text-xs md:text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Practice with realistic voice-based interview simulation and get instant feedback
            </p>
          </div>
        </div>
      </div>

      {/* Floating Interview Guide Button */}
      <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-50">
        <button
          onClick={() => navigate('/interview-guide')}
          className="group relative flex items-center justify-center w-14 h-14 md:w-16 md:h-16 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full shadow-lg hover:shadow-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 hover:scale-110 animate-pulse"
          title="Interview Preparation Guide"
        >
          <Lightbulb className="h-6 w-6 md:h-7 md:w-7 animate-bounce" />
          
          {/* Tooltip */}
          <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            Interview Preparation Guide
            <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
          </div>
        </button>
      </div>
    </div>
  );
};

export default InterviewSetup;