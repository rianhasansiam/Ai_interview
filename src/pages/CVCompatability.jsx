import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { 
  Upload, 
  FileText, 
  Briefcase, 
  ArrowRight, 
  CheckCircle,
  Cloud,
  Shield,
  Zap,
  User,
  Lightbulb,
  FileCheck,
  Target,
  X,
  Edit,
  FileUp,
  Search,
  Check,
  Plus,
  Download,
  RotateCcw,
  HelpCircle,
  Star,
  Award,
  BarChart2,
  Clipboard,
  FileBarChart,
  FileSearch,
  FilePlus,
  FileMinus
} from 'lucide-react';
// Assuming these are in a separate components folder
// import TypewriterText from '../components/TypewriterText'; 
import { djangoApiRequest, djangoApiRequest2, API_BASE_URL } from '../config';
import { useTheme } from '../components/ThemeContext';

// Mocking dependencies for demonstration purposes

const TypewriterText = ({ text, className }) => <p className={className}>{text}</p>;


const CVCompatability = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [cvFile, setCvFile] = useState(null);
  const [jobFile, setJobFile] = useState(null);
  const [jobDescriptionMode, setJobDescriptionMode] = useState('text');
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [cvId, setCvId] = useState(null);
  const jdIdRef = useRef(null);
  const [feedback, setFeedback] = useState('');
  const [score, setScore] = useState(null);
  const wsRef = useRef(null);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [isUploadingJd, setIsUploadingJd] = useState(false);
  // Modal for insufficient credits
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [creditMessage, setCreditMessage] = useState('');
  // No need for creditChecked state
  const [isConnecting, setIsConnecting] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [jdId, setJdId] = useState(null);
  // State for job description "Done" workflow
  const [isJobDescDone, setIsJobDescDone] = useState(false);
  // Prevent double credit check/WS connect (Strict Mode)
  const hasConnectedRef = useRef(false);

  // Upload CV file
  const handleCvUpload = async (e) => {
    setIsUploadingCv(true);
    const file = e.target.files[0];
    if (file) {
      setCvFile(file);
      const formData = new FormData();
      formData.append('cv', file);
      try {
        const res = await djangoApiRequest('/setup/upload/cv/', {
          method: 'POST',
          body: formData
        });
        if (res.status === 401) {
          Swal.fire({
            icon: 'warning',
            title: 'Session Expired',
            text: 'Your session has expired. Please log in again.',
            confirmButtonColor: '#3b82f6'
          }).then(() => {
            navigate('/login');
          });
          return;
        }
        const data = await res.json();
        if (data.cv_id) {
          setCvId(data.cv_id);
          console.log('CV UPLOAD: cv_id =', data.cv_id);
          if (wsRef.current && wsRef.current.readyState === 1) {
            setWsConnected(true);
          }
        }
      } catch {
        Swal.fire({
          icon: 'error',
          title: 'Upload Failed',
          text: 'Failed to upload CV. Please try again.',
          confirmButtonColor: '#3b82f6'
        });
      } finally {
        setIsUploadingCv(false);
      }
    } else {
      setIsUploadingCv(false);
    }
  };

  // Upload JD file
  const handleJobFileUpload = async (e) => {
    setIsUploadingJd(true);
    const file = e.target.files[0];
    if (file) {
      setJobFile(file);
      const formData = new FormData();
      formData.append('jd', file);
      try {
        const res = await djangoApiRequest('/setup/upload/jd/', {
          method: 'POST',
          body: formData
        });
        if (res.status === 401) {
          Swal.fire({
            icon: 'warning',
            title: 'Session Expired',
            text: 'Your session has expired. Please log in again.',
            confirmButtonColor: '#3b82f6'
          }).then(() => {
            navigate('/login');
          });
          return;
        }
        const data = await res.json();
        if (data.jd_id) {
          jdIdRef.current = data.jd_id;
          setJdId(data.jd_id);
          setIsJobDescDone(true); // Mark job description as done when file is uploaded
          console.log('JD FILE UPLOAD: jd_id =', data.jd_id);
          if (wsRef.current && wsRef.current.readyState === 1) {
            setWsConnected(true);
          }
        }
      } catch {
        Swal.fire({
          icon: 'error',
          title: 'Upload Failed',
          text: 'Failed to upload job description. Please try again.',
          confirmButtonColor: '#3b82f6'
        });
      } finally {
        setIsUploadingJd(false);
      }
    } else {
      setIsUploadingJd(false);
    }
  };

  // Upload JD text on blur or Enter
  const handleJDTextSubmit = async () => {
    if (jobDescriptionMode === 'text' && jobDescription.trim() && !isUploadingJd) {
      setIsUploadingJd(true);
      try {
        const res = await djangoApiRequest('/setup/upload/jd/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jd_text: jobDescription })
        });
        if (res.status === 401) {
          Swal.fire({
            icon: 'warning',
            title: 'Session Expired',
            text: 'Your session has expired. Please log in again.',
            confirmButtonColor: '#3b82f6'
          }).then(() => {
            navigate('/login');
          });
          setIsUploadingJd(false);
          return;
        }
        const data = await res.json();
        if (data.jd_id) {
          jdIdRef.current = data.jd_id;
          setJdId(data.jd_id);
          console.log('JD TEXT UPLOAD: jd_id =', data.jd_id);
          if (wsRef.current && wsRef.current.readyState === 1) {
            setWsConnected(true);
          }
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: 'Failed to upload job description text. Please try again.',
            confirmButtonColor: '#3b82f6'
          });
        }
      } catch {
        Swal.fire({
          icon: 'error',
          title: 'Upload Failed',
          text: 'Failed to upload job description text. Please try again.',
          confirmButtonColor: '#3b82f6'
        });
      }
      setIsUploadingJd(false);
    }
  };

  // Handle saving job description text
  const handleJobDescSave = async () => {
    if (jobDescriptionMode === 'text' && jobDescription.trim() && !isUploadingJd && !jdId) {
      await handleJDTextSubmit();
    }
  };

  // Handle marking job description as done
  const handleJobDescDone = () => {
    if (jobDescription.trim() && jdId) {
      setIsJobDescDone(true);
    }
  };

  // Drag/drop logic
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      if (type === 'cv') {
        setCvFile(file);
        handleCvUpload({ target: { files: [file] } });
      } else {
        setJobFile(file);
        handleJobFileUpload({ target: { files: [file] } });
      }
    }
  };

  const clearCv = () => {
    setCvFile(null);
    setCvId(null);
  };

  const clearJobDescription = () => {
    setJobDescription('');
    setJobFile(null);
    jdIdRef.current = null;
    setJdId(null);
    setIsJobDescDone(false);
  };

  // When feedback is received, navigate to results
  useEffect(() => {
    if (feedback) {
      navigate('/compatibility-results', {
        state: {
          results: {
            overallScore: score || 0,
            skillsMatch: {},
            strongMatches: [],
            recommendations: [feedback],
          },
        },
      });
      setIsAnalyzing(false);
    }
  }, [feedback, score, navigate]);


  useEffect(() => {
    if (hasConnectedRef.current) return;
    hasConnectedRef.current = true;

    let ws;
    let didCancel = false;

    const connectAndCheckCredit = async () => {
        console.log('connectAndCheckCredit called');
        if (wsRef.current && (wsRef.current.readyState === 0 || wsRef.current.readyState === 1)) {
            return;
        }
        setIsConnecting(true);

        const sessionCode = sessionStorage.getItem('sessionCode');
        if (!sessionCode) {
            Swal.fire({
              icon: 'warning',
              title: 'Session Expired',
              text: 'Your session has expired. Please log in again.',
              confirmButtonColor: '#3b82f6'
            }).then(() => {
              navigate('/login');
            });
            setIsConnecting(false);
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/auth/cvcompatibility-credit-check`, {
                method: 'POST',
                headers: { 'x-session-code': sessionCode },
                credentials: 'include'
            });

            let data = {};
            try {
                data = await res.json();
            } catch (parseError) {
                console.error('Failed to parse JSON response:', parseError);
                data = {};
            }
            
            console.log('CREDIT CHECK RESPONSE:', res.status, data);
            console.log('DEBUG:', { 
                didCancel, 
                resOk: res.ok, 
                dataSuccess: data.success, 
                resStatus: res.status,
                creditBalance: data.credits || data.credit_balance || 'not provided',
                message: data.message
            });
            
            if (!res.ok || !data.success) {
                console.log('DEBUG: Credit check failed', { 
                    httpStatus: res.status,
                    responseOk: res.ok,
                    dataSuccess: data.success,
                    credits: data.credits || data.credit_balance,
                    message: data.message,
                    fullResponse: data
                });
                
                // Handle session expiration specifically
                if (res.status === 401) {
                    console.log('Session expired, redirecting to login');
                    Swal.fire({
                      icon: 'warning',
                      title: 'Session Expired',
                      text: 'Your session has expired. Please log in again.',
                      confirmButtonColor: '#3b82f6'
                    }).then(() => {
                      navigate('/login');
                    });
                    setIsConnecting(false);
                    return;
                }
                
                setCreditMessage(data.message || 'You do not have enough credits.');
                setShowCreditModal(true);
                setIsConnecting(false);
                console.log('MODAL SHOULD SHOW NOW', data.message);
                return;
            }

            // --- If response is OK, proceed with WebSocket connection ---
            console.log('Credit check successful. Creating WebSocket...');
            ws = new window.WebSocket('wss://django.yourinterview.net/ws/cv-check/result/');
            wsRef.current = ws;

            ws.onopen = () => {
                console.log('WebSocket onopen');
                if (!didCancel) {
                    setIsConnecting(false);
                    setWsConnected(true);
                }
            };
            ws.onclose = () => {
                console.log('WebSocket onclose');
                if (!didCancel) {
                    setIsConnecting(false);
                    setWsConnected(false);
                }
            };
            ws.onerror = (error) => {
                console.log('WebSocket onerror', error);
                if (!didCancel) {
                    setIsConnecting(false);
                    setWsConnected(false);
                }
            };
            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.feedback) {
                        setFeedback(data.feedback);
                    }
                    if (typeof data.score === 'number') {
                        setScore(data.score);
                    }
                } catch (e) {
                    console.error('Error parsing WebSocket message:', e);
                }
            };
        } catch (error) {
            // This block catches network errors or fetch failures
            console.error("Fetch or connection error:", error);
            if (!didCancel) {
                setCreditMessage('Network error. Please try again.');
                setShowCreditModal(true);
                setIsConnecting(false);
                console.log('MODAL SHOULD SHOW NOW (catch block)');
            }
        }
    };

    connectAndCheckCredit();

    return () => {
        didCancel = true;
        if (wsRef.current) {
            wsRef.current.close();
        }
    };
  }, [navigate]); // Added navigate to dependency array

  // Debug: log all button-related states before rendering the button
  console.log('BUTTON STATE:', {
    cvId,
    jdId,
    isUploadingCv,
    isUploadingJd,
    isAnalyzing,
    isConnecting,
    wsConnected,
    showCreditModal
  });

  // Debug: log modal state before render
  console.log('showCreditModal:', showCreditModal, 'creditMessage:', creditMessage);

  return (
    <>
      {showCreditModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className={`${theme === 'dark' ? 'bg-[#1a1a1a] text-white border-gray-700' : 'bg-white text-gray-900'} rounded-lg p-6 shadow-lg text-center max-w-xs w-full border`}>
            <h2 className="text-lg font-bold mb-2">Insufficient Credits</h2>
            <p className={`mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{creditMessage}</p>
            <button
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-colors"
              onClick={() => {
                setShowCreditModal(false);
                navigate('/pricing');
              }}
            >
              Go to Pricing
            </button>
          </div>
        </div>
      )}
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#030203]' : 'bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/50'}`}>
        {/* Header */}
        <div className={`${theme === 'dark' ? 'bg-[#1a1a1a]/80 border-gray-700' : 'bg-white/80 border-blue-100'} backdrop-blur-sm shadow-sm border-b`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
            <div className="text-center relative">
              <div className="absolute -top-4 md:-top-6 left-1/2 transform -translate-x-1/2">
                <div className="flex items-center justify-center space-x-1 md:space-x-2">
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-indigo-400 rounded-full animate-pulse delay-100"></div>
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-purple-400 rounded-full animate-pulse delay-200"></div>
                </div>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3 md:mb-4">
                CV Compatibility Analyzer
              </h1>
              <p className={`text-sm md:text-base lg:text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} max-w-2xl mx-auto leading-relaxed px-4`}>
                Get AI-powered insights on how well your CV matches job requirements and receive personalized recommendations
              </p>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
          {/* Main Upload Section */}
          <div className="grid lg:grid-cols-2 gap-6 md:gap-8 mb-12 md:mb-16">
            {/* CV Upload Section */}
            <div className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700' : 'bg-white border-blue-50'} rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 md:p-6 lg:p-8 hover:shadow-xl md:hover:shadow-2xl transition-all duration-300 border`}>
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h2 className={`text-xl md:text-2xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'} flex items-center`}>
                  <FileText className="text-blue-600 mr-2 md:mr-3 h-5 w-5 md:h-6 md:w-6" />
                  Your CV
                </h2>
                {cvFile && (
                  <button
                    onClick={clearCv}
                    className={`text-red-500 hover:text-red-700 transition-colors duration-200 p-1 rounded-full ${theme === 'dark' ? 'hover:bg-red-900/20' : 'hover:bg-red-50'}`}
                  >
                    <X className="h-4 w-4 md:h-5 md:w-5" />
                  </button>
                )}
              </div>
              {!cvFile && !isUploadingCv ? (
                <div 
                  className={`border-2 border-dashed rounded-lg md:rounded-xl p-6 md:p-8 lg:p-12 text-center transition-all duration-300 group ${
                    dragActive 
                      ? theme === 'dark' 
                        ? 'border-blue-400 bg-blue-900/20' 
                        : 'border-blue-400 bg-blue-50/50'
                      : theme === 'dark'
                        ? 'border-gray-600 hover:border-blue-400'
                        : 'border-blue-300 hover:border-blue-400'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={(e) => handleDrop(e, 'cv')}
                >
                  <div className="mb-4 md:mb-6 transform group-hover:scale-105 transition-transform duration-300">
                    <div className={`w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 ${theme === 'dark' ? 'bg-blue-900/50' : 'bg-blue-100'} rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4`}>
                      <FileUp className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 text-blue-500 group-hover:text-blue-600 transition-colors duration-300" />
                    </div>
                    <h3 className={`text-lg md:text-xl font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'} mb-1 md:mb-2`}>
                      {dragActive ? 'Drop your CV here' : 'Upload your CV'}
                    </h3>
                    <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} text-sm md:text-base mb-3 md:mb-4`}>or click to browse files</p>
                  </div>
                  <label className="inline-flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 md:px-6 md:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-colors cursor-pointer shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl text-sm md:text-base">
                    <Upload className="mr-2 h-3 w-3 md:h-4 md:w-4" />
                    Select CV File
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={handleCvUpload}
                      className="hidden"
                    />
                  </label>
                  <div className={`mt-4 md:mt-6 text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    <p>Supported formats: PDF, DOC, DOCX, TXT</p>
                    <p>Maximum file size: 10MB</p>
                  </div>
                </div>
              ) : isUploadingCv ? (
                <div className={`${theme === 'dark' ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200'} border rounded-lg md:rounded-xl p-6 md:p-8 lg:p-12 text-center`}>
                  <div className="mb-4 md:mb-6">
                    <div className={`w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 ${theme === 'dark' ? 'bg-blue-900/50' : 'bg-blue-100'} rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4`}>
                      <Cloud className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 text-blue-500 animate-pulse" />
                    </div>
                    <h3 className={`text-lg md:text-xl font-medium ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'} mb-1 md:mb-2`}>
                      Uploading CV...
                    </h3>
                    <p className={`${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} text-sm md:text-base`}>Please wait while we process your file</p>
                  </div>
                  <div className={`relative h-2 ${theme === 'dark' ? 'bg-blue-800' : 'bg-blue-200'} rounded-full overflow-hidden`}>
                    <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-indigo-500 animate-pulse" style={{ width: '60%' }}></div>
                  </div>
                </div>
              ) : (
                <div className={`${theme === 'dark' ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'} border rounded-lg md:rounded-xl p-4 md:p-6`}>
                  <div className="flex items-center">
                    <div className={`${theme === 'dark' ? 'bg-green-900/50' : 'bg-green-100'} p-1.5 md:p-2 rounded-md md:rounded-lg mr-3 md:mr-4`}>
                      <FileCheck className="text-green-600 h-4 w-4 md:h-5 md:w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-medium ${theme === 'dark' ? 'text-green-300' : 'text-green-800'} truncate`}>
                        {cvFile.name}
                      </h4>
                      <p className={`text-xs md:text-sm ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                        {(cvFile.size / 1024 / 1024).toFixed(2)} MB • Ready for analysis
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Job Description Section */}
            <div className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700' : 'bg-white border-indigo-50'} rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 md:p-6 lg:p-8 hover:shadow-xl md:hover:shadow-2xl transition-all duration-300 border`}>
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h2 className={`text-xl md:text-2xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'} flex items-center`}>
                  <Briefcase className="text-indigo-600 mr-2 md:mr-3 h-5 w-5 md:h-6 md:w-6" />
                  Job Description
                </h2>
                {(jobFile || jobDescription.trim()) && (
                  <button
                    onClick={clearJobDescription}
                    className={`text-red-500 hover:text-red-700 transition-colors duration-200 p-1 rounded-full ${theme === 'dark' ? 'hover:bg-red-900/20' : 'hover:bg-red-50'}`}
                  >
                    <X className="h-4 w-4 md:h-5 md:w-5" />
                  </button>
                )}
              </div>
              
              {/* Mode Toggle */}
              <div className={`flex ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-blue-50 border-blue-100'} rounded-md md:rounded-lg p-0.5 md:p-1 mb-4 md:mb-6 border`}>
                <button
                  onClick={() => setJobDescriptionMode("text")}
                  className={`flex-1 px-3 py-1.5 md:px-4 md:py-2 rounded-md text-xs md:text-sm font-medium transition-colors flex items-center justify-center ${
                    jobDescriptionMode === "text"
                      ? theme === 'dark'
                        ? "bg-gray-700 text-blue-400 shadow-sm border border-gray-600"
                        : "bg-white text-blue-600 shadow-sm border border-blue-100"
                      : theme === 'dark'
                        ? "text-blue-400 hover:text-blue-300"
                        : "text-blue-600 hover:text-blue-700"
                  }`}
                >
                  <Edit className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
                  Text Input
                </button>
                <button
                  onClick={() => setJobDescriptionMode("file")}
                  className={`flex-1 px-3 py-1.5 md:px-4 md:py-2 rounded-md text-xs md:text-sm font-medium transition-colors flex items-center justify-center ${
                    jobDescriptionMode === "file"
                      ? theme === 'dark'
                        ? "bg-gray-700 text-blue-400 shadow-sm border border-gray-600"
                        : "bg-white text-blue-600 shadow-sm border border-blue-100"
                      : theme === 'dark'
                        ? "text-blue-400 hover:text-blue-300"
                        : "text-blue-600 hover:text-blue-700"
                  }`}
                >
                  <FileUp className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
                  Upload File
                </button>
              </div>

              {jobDescriptionMode === "text" ? (
                <div className="space-y-3 md:space-y-4">
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder={`Paste the job description here for analysis...

Example:
• Position: Senior Frontend Developer
• Requirements: 5+ years with React, TypeScript
• Skills: Redux, GraphQL, Jest
• Qualifications: CS degree or equivalent
• Responsibilities: Lead feature development, mentor juniors
• Nice-to-have: AWS experience, UI/UX skills`}
                    className={`w-full h-40 md:h-48 p-3 md:p-4 border-2 ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-800 text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500' 
                        : 'border-blue-200 bg-white text-gray-700 placeholder-gray-400 focus:ring-blue-500 focus:border-transparent'
                    } rounded-lg md:rounded-xl resize-none focus:outline-none focus:ring-2 transition-all duration-300 text-sm md:text-base scrollbar-hide`}
                    disabled={isJobDescDone}
                  />
                  
                  {/* Save and Done Button Section */}
                  {jobDescription.trim() && !isJobDescDone && (
                    <div className="flex justify-end space-x-3">
                      {/* Save Button */}
                      {!jdId && (
                        <button
                          onClick={handleJobDescSave}
                          disabled={isUploadingJd}
                          className="inline-flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 md:px-6 md:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-colors shadow-md hover:shadow-lg text-sm md:text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isUploadingJd ? (
                            <>
                              <Cloud className="animate-pulse mr-2 h-4 w-4" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Upload className="mr-2 h-4 w-4" />
                              Save
                            </>
                          )}
                        </button>
                      )}
                      
                      {/* Done Button */}
                      {jdId && !isUploadingJd && (
                        <button
                          onClick={handleJobDescDone}
                          className="inline-flex items-center bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 md:px-6 md:py-3 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors shadow-md hover:shadow-lg text-sm md:text-base font-medium"
                        >
                          <Check className="mr-2 h-4 w-4" />
                          Done
                        </button>
                      )}
                    </div>
                  )}
                  
                  {/* Job Description Status */}
                  {isJobDescDone && (
                    <div className={`${theme === 'dark' ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'} border rounded-lg md:rounded-xl p-4`}>
                      <div className="flex items-center">
                        <div className={`${theme === 'dark' ? 'bg-green-900/50' : 'bg-green-100'} p-1.5 md:p-2 rounded-md md:rounded-lg mr-3 md:mr-4`}>
                          <CheckCircle className="text-green-600 h-4 w-4 md:h-5 md:w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className={`font-medium ${theme === 'dark' ? 'text-green-300' : 'text-green-800'}`}>
                            Job Description Ready
                          </h4>
                          <p className={`text-xs md:text-sm ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                            Your job description has been processed and is ready for compatibility analysis
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Tip: Include key requirements, skills, and qualifications for better analysis
                  </p>
                </div>
              ) : (
                <div>
                  {!jobFile && !isUploadingJd ? (
                    <div 
                      className={`border-2 border-dashed rounded-lg md:rounded-xl p-4 md:p-6 lg:p-8 text-center transition-all duration-300 ${
                        dragActive 
                          ? theme === 'dark'
                            ? 'border-indigo-400 bg-indigo-900/20'
                            : 'border-indigo-400 bg-indigo-50/50'
                          : theme === 'dark'
                            ? 'border-gray-600 hover:border-indigo-400'
                            : 'border-indigo-300 hover:border-indigo-400'
                      }`}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={(e) => handleDrop(e, 'job')}
                    >
                      <div className={`w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 ${theme === 'dark' ? 'bg-indigo-900/50' : 'bg-indigo-100'} rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4`}>
                        <FileText className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 text-indigo-500" />
                      </div>
                      <h3 className={`text-lg md:text-xl font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'} mb-1 md:mb-2`}>
                        {dragActive ? 'Drop job description here' : 'Upload job description'}
                      </h3>
                      <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} text-sm md:text-base mb-3 md:mb-4`}>PDF, DOC, DOCX, or TXT files</p>
                      <label className="inline-flex items-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 md:px-6 md:py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-colors cursor-pointer shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl text-sm md:text-base">
                        <Upload className="mr-2 h-3 w-3 md:h-4 md:w-4" />
                        Select Job Description
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.txt"
                          onChange={handleJobFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ) : isUploadingJd ? (
                    <div className={`${theme === 'dark' ? 'bg-indigo-900/20 border-indigo-800' : 'bg-indigo-50 border-indigo-200'} border rounded-lg md:rounded-xl p-4 md:p-6 lg:p-8 text-center`}>
                      <div className="mb-4 md:mb-6">
                        <div className={`w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 ${theme === 'dark' ? 'bg-indigo-900/50' : 'bg-indigo-100'} rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4`}>
                          <Cloud className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 text-indigo-500 animate-pulse" />
                        </div>
                        <h3 className={`text-lg md:text-xl font-medium ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-700'} mb-1 md:mb-2`}>
                          Uploading Job Description...
                        </h3>
                        <p className={`${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'} text-sm md:text-base`}>Please wait while we process your file</p>
                      </div>
                      <div className={`relative h-2 ${theme === 'dark' ? 'bg-indigo-800' : 'bg-indigo-200'} rounded-full overflow-hidden`}>
                        <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-pulse" style={{ width: '60%' }}></div>
                      </div>
                    </div>
                  ) : (
                    <div className={`${theme === 'dark' ? 'bg-indigo-900/20 border-indigo-800' : 'bg-indigo-50 border-indigo-200'} border rounded-lg md:rounded-xl p-4 md:p-6`}>
                      <div className="flex items-center">
                        <div className={`${theme === 'dark' ? 'bg-indigo-900/50' : 'bg-indigo-100'} p-1.5 md:p-2 rounded-md md:rounded-lg mr-3 md:mr-4`}>
                          <FileCheck className="text-indigo-600 h-4 w-4 md:h-5 md:w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className={`font-medium ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-800'} truncate`}>
                            {jobFile.name}
                          </h4>
                          <p className={`text-xs md:text-sm ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>
                            Job description ready for analysis
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {/* Action Area */}
          <div className="text-center mb-12 md:mb-16">
            {cvId && ((jobFile && jdId) || isJobDescDone) && !isUploadingCv && !isUploadingJd && (
              <button
                onClick={async () => {
                  if (isAnalyzing) return; // Prevent multiple clicks
                  if (!cvId) {
                    Swal.fire({
                      icon: 'warning',
                      title: 'CV Required',
                      text: 'Please upload your CV.',
                      confirmButtonColor: '#3b82f6'
                    });
                    return;
                  }
                  if (!jdId && !isJobDescDone) {
                    Swal.fire({
                      icon: 'warning',
                      title: 'Job Description Required',
                      text: 'Please complete your job description (upload file or click Done after writing).',
                      confirmButtonColor: '#3b82f6'
                    });
                    return;
                  }
                  // Ensure jdId exists for manual text entry
                  if (isJobDescDone && !jdId) {
                    await handleJDTextSubmit();
                  }
                  // Wait for WebSocket to be connected
                  if (!wsRef.current || wsRef.current.readyState !== 1) {
                    Swal.fire({
                      icon: 'warning',
                      title: 'Connection Issue',
                      text: 'WebSocket is not connected. Please wait and try again.',
                      confirmButtonColor: '#3b82f6'
                    });
                    return;
                  }
                  setIsAnalyzing(true);
                  try {
                    const res = await djangoApiRequest2(`/cv-check/analyze/${cvId}/${jdId || jdIdRef.current}/`, {
                      method: 'POST',
                    });
                    if (res.status === 401) {
                      Swal.fire({
                        icon: 'warning',
                        title: 'Session Expired',
                        text: 'Your session has expired. Please log in again.',
                        confirmButtonColor: '#3b82f6'
                      }).then(() => {
                        navigate('/login');
                      });
                      setIsAnalyzing(false);
                      return;
                    }
                    const data = await res.json();
                    if (data.task_id && wsRef.current && wsRef.current.readyState === 1) {
                      wsRef.current.send(JSON.stringify({ task_id: data.task_id }));
                      console.log('Sent task_id to WebSocket:', data.task_id);
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Analysis Failed',
                        text: 'Failed to start analysis. No task_id received.',
                        confirmButtonColor: '#3b82f6'
                      });
                      setIsAnalyzing(false);
                    }
                  } catch {
                    Swal.fire({
                      icon: 'error',
                      title: 'Analysis Failed',
                      text: 'Failed to start analysis. Please try again.',
                      confirmButtonColor: '#3b82f6'
                    });
                    setIsAnalyzing(false);
                  }
                }}
                disabled={
                  !cvId ||
                  (!jdId && !isJobDescDone) ||
                  !wsConnected ||
                  isUploadingCv ||
                  isUploadingJd
                }
                className={`relative px-8 py-3 md:px-10 md:py-3.5 lg:px-12 lg:py-4 rounded-lg md:rounded-xl text-base md:text-lg font-semibold transition-all duration-300 shadow-md md:shadow-lg ${
                  !cvId ||
                  (!jdId && !isJobDescDone) ||
                  !wsConnected ||
                  isUploadingCv ||
                  isUploadingJd
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl md:hover:shadow-2xl transform hover:-translate-y-0.5 md:hover:-translate-y-1"
                }`}
              >
                {isAnalyzing || isUploadingJd ? (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg md:rounded-xl overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 to-indigo-500/30 animate-pulse"></div>
                    </div>
                    <span className="relative z-10 flex items-center justify-center">
                      <div className="animate-spin mr-2 md:mr-3 h-4 w-4 md:h-5 md:w-5 border-2 border-white border-t-transparent rounded-full"></div>
                      {isUploadingJd ? 'Uploading Job Description...' : 'Analyzing Compatibility...'}
                    </span>
                  </>
                ) : (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg md:rounded-xl overflow-hidden hover:from-blue-700 hover:to-indigo-700"></div>
                    <span className="relative z-10 flex items-center justify-center">
                      <Search className="mr-2 md:mr-3 h-4 w-4 md:h-5 md:w-5" />
                      Check Compatibility
                    </span>
                  </>
                )}
              </button>
            )}
            {isAnalyzing && (
              <div className="mt-4 md:mt-6 max-w-md mx-auto px-4">
                <div className={`relative h-1.5 md:h-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-indigo-500 animate-progress"
                    style={{ width: '100%' }}
                  ></div>
                </div>
                <p className={`text-xs md:text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mt-1.5 md:mt-2`}>
                  Analyzing your documents - this usually takes about 10-30 seconds
                </p>
              </div>
            )}
          </div>
          
          {/* Features Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-12 md:mb-16">
            <div className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700 hover:border-gray-600' : 'bg-white border-blue-100 hover:border-blue-200'} rounded-lg md:rounded-xl p-4 md:p-6 shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl transition-all duration-300 border`}>
              <div className="flex items-center space-x-3 md:space-x-4 mb-3 md:mb-4">
                <div className={`w-10 h-10 md:w-12 md:h-12 ${theme === 'dark' ? 'bg-blue-900/50' : 'bg-blue-100'} rounded-lg md:rounded-xl flex items-center justify-center`}>
                  <FileSearch className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-blue-600" />
                </div>
                <h3 className={`text-base md:text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Deep Analysis</h3>
              </div>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} text-xs md:text-sm`}>
                Our AI examines every section of your CV against job requirements, identifying key matches and gaps.
              </p>
            </div>
            
            <div className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700 hover:border-gray-600' : 'bg-white border-indigo-100 hover:border-indigo-200'} rounded-lg md:rounded-xl p-4 md:p-6 shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl transition-all duration-300 border`}>
              <div className="flex items-center space-x-3 md:space-x-4 mb-3 md:mb-4">
                <div className={`w-10 h-10 md:w-12 md:h-12 ${theme === 'dark' ? 'bg-indigo-900/50' : 'bg-indigo-100'} rounded-lg md:rounded-xl flex items-center justify-center`}>
                  <BarChart2 className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-indigo-600" />
                </div>
                <h3 className={`text-base md:text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Match Scoring</h3>
              </div>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} text-xs md:text-sm`}>
                Get a percentage score showing how well your qualifications align with the job requirements.
              </p>
            </div>
            
            <div className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700 hover:border-gray-600' : 'bg-white border-purple-100 hover:border-purple-200'} rounded-lg md:rounded-xl p-4 md:p-6 shadow-md md:shadow-lg hover:shadow-lg md:hover:shadow-xl transition-all duration-300 border`}>
              <div className="flex items-center space-x-3 md:space-x-4 mb-3 md:mb-4">
                <div className={`w-10 h-10 md:w-12 md:h-12 ${theme === 'dark' ? 'bg-purple-900/50' : 'bg-purple-100'} rounded-lg md:rounded-xl flex items-center justify-center`}>
                  <Lightbulb className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-purple-600" />
                </div>
                <h3 className={`text-base md:text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Smart Tips</h3>
              </div>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} text-xs md:text-sm`}>
                Receive personalized recommendations to improve your CV and increase your chances.
              </p>
            </div>
          </div>
        </div>
        
        {/* Help Button */}
        <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 lg:bottom-8 lg:right-8 z-10 flex flex-col space-y-3">
          {/* CV Writing Guide Button */}
          <div className="relative group">
            <button 
              onClick={() => navigate('/cv-writing-guide')}
              className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-full shadow-lg md:shadow-xl hover:shadow-xl md:hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:rotate-12 flex items-center justify-center group animate-button-glow hover:animate-button-glow-hover"
              aria-label="CV Writing Guide"
            >
              <Lightbulb className="h-5 w-5 md:h-6 md:w-6 animate-glow" />
            </button>
            
            {/* Tooltip */}
            <div className={`absolute right-full mr-3 top-1/2 transform -translate-y-1/2 ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-gray-900 text-white'} text-sm rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50`}>
              CV Writing Guide
              <div className={`absolute top-1/2 left-full transform -translate-y-1/2 w-0 h-0 ${theme === 'dark' ? 'border-l-gray-800' : 'border-l-gray-900'} border-l-4 border-t-4 border-t-transparent border-b-4 border-b-transparent`}></div>
            </div>
          </div>
          
          {/* Help Button */}
          
          {/* <div className="relative group">
            <button 
              className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full shadow-lg md:shadow-xl hover:shadow-xl md:hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:rotate-12 flex items-center justify-center"
              aria-label="Get help"
            >
              <HelpCircle className="h-5 w-5 md:h-6 md:w-6" />
            </button>
   
            <div className="absolute right-full mr-3 top-1/2 transform -translate-y-1/2 bg-gray-900 text-white text-sm rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
              Get Help
              <div className="absolute top-1/2 left-full transform -translate-y-1/2 w-0 h-0 border-l-4 border-l-gray-900 border-t-4 border-t-transparent border-b-4 border-b-transparent"></div>
            </div>
          </div>
 */}




        </div>
      </div>
    </>
  );
};

export default CVCompatability;
