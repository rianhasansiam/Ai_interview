import { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useTheme } from '../components/ThemeContext';
import { 
  Mic, 
  MicOff, 
  Phone, 
  Send,
  Brain,
  User,
  Clock,
  Star,
  TrendingUp,
  Volume2,
  VolumeX,
  Settings,
  BarChart3,
  MessageCircle,
  Target,
  Award,
  Lightbulb,
  CheckCircle,
  Eye,
  AlertCircle,
  PauseCircle,
  HelpCircle,
  PhoneOff,
  Play
} from 'lucide-react';
import { AI_BASE_URL, ensureApiToken, API_BASE_URL, DJANGO_API_BASE_URL } from '../config';
import TypewriterText from '../components/TypewriterText';
import { submitInterviewFeedback } from '../utils/djangoApi';

const InterviewRoom = () => {
  const { theme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const { interviewMethod, session_id } = location.state || { interviewMethod: 'voice' };

  useEffect(() => {
    if (!session_id) {
      navigate('/interview-setup', { replace: true });
    }
  }, [session_id, navigate]);

  const [isMicOn, setIsMicOn] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [currentSpeaker, setCurrentSpeaker] = useState('ai');
  const [interviewStarted, setInterviewStarted] = useState(() => {
    const stored = sessionStorage.getItem('interviewStarted');
    return stored === 'true';
  });
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const wsRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isWaitingForWS, setIsWaitingForWS] = useState(false);
  const [creditError, setCreditError] = useState(null);
  const [isCollectingUserResponse, setIsCollectingUserResponse] = useState(false);
  const [userData, setUserData] = useState(null);
  const [audioPlaybackRate, setAudioPlaybackRate] = useState(1.0);
  const currentSpeedRef = useRef(1.0);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(0);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportUrl, setReportUrl] = useState(null);

  // Fetch user profile data
  const fetchUserData = async () => {
    try {
      const sessionCode = sessionStorage.getItem('sessionCode');
      if (!sessionCode) return;

      const response = await fetch(`${API_BASE_URL}/auth/user?email=me`, {
        headers: { 'X-Session-Code': sessionCode },
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data && data.user) {
          setUserData(data.user);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const sampleQuestions = useMemo(() => [
    "Tell me about yourself and your background.",
    "What interests you most about this position?",
    "Describe a challenging project you've worked on recently.",
    "How do you handle working under pressure?",
    "Where do you see yourself in 5 year?"
  ], []);

  useEffect(() => {
    if (interviewStarted) {
      const timer = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [interviewStarted]);

  useEffect(() => {
    if (interviewStarted) {
      setCurrentQuestion(sampleQuestions[0]);
      setCurrentSpeaker('ai');
    }
  }, [interviewStarted, sampleQuestions]);

  useEffect(() => {
    fetchUserData();
  }, []);
  useEffect(() => {
    if (!interviewStarted) return;
    if (!session_id) return;
    // Pass session code as query param for WebSocket authentication
    const sessionCode = sessionStorage.getItem('sessionCode');
    const ws = new WebSocket(`wss://django.yourinterview.net/ws/interview/${session_id}/?session_code=${sessionCode}`);
    wsRef.current = ws;
    ws.onopen = () => {
      console.log('WebSocket connection established');
    };
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (
          data.type === 'system' &&
          (data.content === 'WebSocket connection established. AI interview session starting...' ||
           data.message === 'WebSocket connection established. AI interview session starting...')
        ) {
          return;
        }
        setMessages(prev => [...prev, data]);
        if (data.type === 'assistant' && data.audio_url) {
          setAudioUrl(`${data.audio_url}`);
        }
        if (data.type === 'assistant') {
          setIsCollectingUserResponse(false);
          setCurrentSpeaker('ai');
        }
      } catch (err) {
        setMessages(prev => [...prev, { type: 'error', content: 'Invalid JSON from server' }]);
        console.error('WebSocket message parse error:', err, event.data);
      }
    };
    ws.onerror = (err) => {
      setMessages(prev => [...prev, { type: 'error', content: 'WebSocket error' }]);
      console.error('WebSocket error:', err);
    };
    ws.onclose = () => {
      setMessages(prev => [...prev, { type: 'system', content: 'WebSocket connection closed.' }]);
      console.log('WebSocket connection closed');
    };
    return () => {
      ws.close();
    };
  }, [interviewStarted, session_id]);

  useEffect(() => {
    if (audioUrl && isSpeakerOn && audioRef.current) {
      const audioElement = audioRef.current;
      audioElement.pause();
      audioElement.currentTime = 0;
      audioElement.load();
      audioElement.playbackRate = currentSpeedRef.current;
      audioElement.play().catch(() => {});
    }
  }, [audioUrl, isSpeakerOn]);

  const handleSpeedChange = (newSpeed) => {
    setAudioPlaybackRate(newSpeed);
    currentSpeedRef.current = newSpeed;
    if (audioRef.current && audioRef.current.readyState >= 2) {
      audioRef.current.playbackRate = newSpeed;
    }
  };

  useEffect(() => {
    currentSpeedRef.current = audioPlaybackRate;
  }, [audioPlaybackRate]);

  const handleStartInterviewClick = async () => {
    setCreditError(null);
    setIsWaitingForWS(true);
    try {
      await ensureApiToken();
      const sessionCode = sessionStorage.getItem('sessionCode');
      const res = await fetch('https://api.yourinterview.net/api/auth/interview-credit-check', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Code': sessionCode || '',
        },
      });
      if (!res.ok) {
        const data = await res.json();
        let msg = data.message || '';
        if (msg.toLowerCase().includes('session code required')) {
          msg = 'Insufficient credit. You need at least 50 credits to start an interview.';
        }
        setCreditError(msg || 'Insufficient credit. You need at least 50 credits to start an interview.');
        setIsWaitingForWS(false);
        return;
      }
      setIsWaitingForWS(false);
      setInterviewStarted(true);
      sessionStorage.setItem('interviewStarted', 'true');
    } catch {
      setCreditError('Network error. Please try again.');
      setIsWaitingForWS(false);
    }
  };

  const handleMicToggle = async () => {
    if (interviewMethod === 'voice') {
      if (!isMicOn) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          let mimeType = '';
          if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
            mimeType = 'audio/webm;codecs=opus';
          } else if (MediaRecorder.isTypeSupported('audio/webm')) {
            mimeType = 'audio/webm';
          } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
            mimeType = 'audio/ogg';
          } else if (MediaRecorder.isTypeSupported('audio/wav')) {
            mimeType = 'audio/wav';
          } else {
            mimeType = '';
          }
          const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
          audioChunksRef.current = [];
          recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              audioChunksRef.current.push(event.data);
            }
          };
          mediaRecorderRef.current = recorder;
          recorder.start();
        } catch (err) {
          console.error('Could not start audio recording:', err);
        }
        setIsMicOn(true);
        setCurrentSpeaker('user');
      } else {
        setIsMicOn(false);
        setCurrentSpeaker('waiting');
        setIsCollectingUserResponse(true);
        const mediaRecorder = mediaRecorderRef.current;
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp4' });
            const reader = new FileReader();
            reader.onloadend = () => {
              const base64Audio = reader.result.split(',')[1];
              if (wsRef.current && wsRef.current.readyState === 1) {
                wsRef.current.send(JSON.stringify({
                  type: 'audio',
                  audio_base64: base64Audio
                }));
              }
            };
            reader.readAsDataURL(audioBlob);
          };
          mediaRecorder.stop();
        }
      }
    }
  };

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current) {
        try {
          mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        } catch { /* ignore errors during cleanup */ }
      }
    };
  }, []);

  const endInterview = () => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, end interview!'
    }).then((result) => {
      if (result.isConfirmed) {
        setShowFeedbackModal(true);
      }
    });
  };

  const submitFeedback = async () => {
    setIsSubmittingFeedback(true);
    try {
      if (userData && userData._id) {
        await submitInterviewFeedback(userData._id, rating, feedback.trim());
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
    if (wsRef.current) {
      wsRef.current.close();
    }
    setInterviewStarted(false);
    sessionStorage.removeItem('interviewStarted');
    setIsSubmittingFeedback(false);
    navigate('/');
  };

  const skipFeedback = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    setInterviewStarted(false);
    sessionStorage.removeItem('interviewStarted');
    navigate('/');
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    const sessionCode = sessionStorage.getItem('sessionCode');
    const djangoToken = sessionStorage.getItem('djangoToken');

    if (!sessionCode) {
      Swal.fire({
        title: 'Authentication Error',
        text: 'Session expired or not found. Please log in again.',
        icon: 'warning',
        confirmButtonText: 'Login',
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/login');
        }
      });
      setIsGeneratingReport(false);
      return;
    }

    try {
      const response = await fetch(`${DJANGO_API_BASE_URL}/report/${session_id}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Code': sessionCode,
          'Authorization': `Bearer ${djangoToken}`,
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 401 || errorData?.detail?.includes('Authentication credentials')) {
          Swal.fire({
            title: 'Unauthorized',
            text: 'Your session is invalid or has expired. Please log in again.',
            icon: 'error',
            confirmButtonText: 'Go to Login',
          }).then((result) => {
            if (result.isConfirmed) {
              navigate('/login');
            }
          });
          return;
        }
        throw new Error(errorData?.message || 'Report generation failed.');
      }

      // Parse JSON and get the report URL
      const data = await response.json();
      if (data.report) {
        // Open the PDF in a new tab
        window.open(data.report, '_blank');
        setReportUrl(data.report);
        Swal.fire({
          title: 'Success!',
          text: 'Report generated and opened in a new tab.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
          background: '#1f2937',
          color: '#ffffff'
        });
      } else {
        throw new Error('No report URL found in response.');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      Swal.fire({
        title: 'Error',
        text: error.message || 'An unexpected error occurred while generating the report.',
        icon: 'error',
        background: '#1f2937',
        color: '#ffffff'
      });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  if (!interviewStarted && !isWaitingForWS) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300 ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-blue-900' 
          : 'bg-white'
      }`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-48 h-48 bg-purple-500 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-32 h-32 bg-indigo-500 rounded-full filter blur-2xl animate-pulse delay-500"></div>
        </div>
        
        <div className={`backdrop-blur-xl rounded-3xl p-6 sm:p-8 md:p-12 max-w-lg w-full text-center shadow-2xl border relative z-10 transform hover:scale-105 transition-all duration-300 ${
          theme === 'dark'
            ? 'bg-gray-800/95 border-gray-700'
            : 'bg-white/95 border-gray-200'
        }`}>
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 sm:mb-8 shadow-2xl animate-bounce-slow">
            <img src='https://i.ibb.co/bMTGnrnq/new.png' className="h-12 w-14 sm:h-14 sm:w-16" />
          </div>
          
          <div className="mb-4 sm:mb-6">
            <h2 className={`text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-4 ${
              theme === 'dark' 
                ? 'bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent'
                : 'bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent'
            }`}>Ready to Begin?</h2>
            <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-purple-600 mx-auto rounded-full mb-2 sm:mb-4"></div>
            <p className={`text-sm sm:text-base md:text-lg leading-relaxed ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Your AI interviewer is ready to conduct your personalized interview session.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6">
            <div className="text-center">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center mx-auto mb-1 sm:mb-2 ${
                theme === 'dark' ? 'bg-blue-900 bg-opacity-30' : 'bg-blue-100'
              }`}>
                <Brain className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
              </div>
              <span className={`text-xs font-medium ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>AI Powered</span>
            </div>
            <div className="text-center">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center mx-auto mb-1 sm:mb-2 ${
                theme === 'dark' ? 'bg-green-900 bg-opacity-30' : 'bg-green-100'
              }`}>
                <Mic className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
              </div>
              <span className={`text-xs font-medium ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>Voice Ready</span>
            </div>
            <div className="text-center">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center mx-auto mb-1 sm:mb-2 ${
                theme === 'dark' ? 'bg-purple-900 bg-opacity-30' : 'bg-purple-100'
              }`}>
                <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
              </div>
              <span className={`text-xs font-medium ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>Real-time Feedback</span>
            </div>
          </div>

          {creditError && (
            <div className={`rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6 border shadow-sm ${
              theme === 'dark'
                ? 'bg-red-900 bg-opacity-20 text-red-400 border-red-800'
                : 'bg-red-50 text-red-700 border-red-200'
            }`}>
              <div className="flex items-center space-x-2">
                <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center ${
                  theme === 'dark' ? 'bg-red-800 bg-opacity-50' : 'bg-red-100'
                }`}>
                  <span className="text-red-600 font-bold text-xs sm:text-sm">!</span>
                </div>
                <div className="font-semibold text-xs sm:text-sm">{creditError}</div>
              </div>
            </div>
          )}
          
          <button
            onClick={handleStartInterviewClick}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 sm:py-4 rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-bold text-base sm:text-lg shadow-xl hover:shadow-2xl transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            disabled={isWaitingForWS}
          >
            {isWaitingForWS ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Connecting...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <Play className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>Start Interview</span>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-2 sm:p-4 relative flex flex-col transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-blue-900' 
        : 'bg-white'
    }`}>
      <div className="max-w-7xl mx-auto flex flex-col flex-1 w-full">
        


        {/* Main Interview Layout - Mobile First Design */}
        <div className="flex-1 flex flex-col space-y-2 sm:space-y-3 md:space-y-4 min-h-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:space-y-0 pb-20 sm:pb-24 md:pb-28">
          
          {/* Mobile Layout - Stacked Vertically */}
          <div className="lg:hidden flex flex-col space-y-2 sm:space-y-3 md:space-y-4">
            
            {/* 1. Audio Speed Controls - Top of the page with reduced height */}
            <div className={`backdrop-blur-xl rounded-lg sm:rounded-xl p-2 sm:p-3 border shadow-md transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gray-800/80 from-gray-800 to-gray-700 border-gray-600'
                : 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200'
            }`}>
              <h4 className={`font-bold text-xs sm:text-sm mb-1 sm:mb-2 flex items-center space-x-1 ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}>
                <Settings className="h-3 w-3 sm:h-4 sm:w-4" />
                <span>Audio Speed</span>
              </h4>
              <div className="flex flex-wrap gap-1 sm:gap-2">
                {[1.0, 1.25, 1.5, 1.8, 2.0].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => handleSpeedChange(speed)}
                    className={`px-2 py-1 rounded-md text-xs font-medium transition-all duration-200 transform hover:scale-105 ${
                      audioPlaybackRate === speed
                        ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-300 border border-gray-600 hover:border-purple-400 hover:text-purple-400 shadow-sm'
                          : 'bg-white text-gray-700 border border-gray-300 hover:border-purple-400 hover:text-purple-600 shadow-sm'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>

            {/* 2. AI Interviewer Part - Increased height */}
            <div className={`backdrop-blur-xl rounded-xl sm:rounded-2xl md:rounded-3xl p-3 sm:p-4 md:p-6 border shadow-lg sm:shadow-xl flex-shrink-0 min-h-[100px] sm:min-h-[120px] transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gray-800/90 border-gray-600'
                : 'bg-gray-50/90 border-gray-200'
            }`}>
              <div className="flex items-center justify-between mb-2 sm:mb-3 md:mb-4">
                {/* AI Interviewer */}
                <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg sm:shadow-xl relative ${currentSpeaker === 'ai' ? 'animate-bounce-custom' : ''}`}>
                    {currentSpeaker === 'ai' && (
                      <>
                        <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-75"></div>
                        <div className="absolute inset-1 rounded-full bg-purple-400 animate-ping opacity-50 delay-75"></div>
                      </>
                    )}
                    <img src='https://i.ibb.co/bMTGnrnq/new.png' className="h-6 w-6 sm:h-8 sm:w-8 md:h-12 md:w-12 mt-0.5 sm:mt-1 relative z-10" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-sm sm:text-base md:text-lg ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>AI Interviewer</h3>
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${currentSpeaker === 'ai' ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
                      <span className={`text-xs sm:text-sm ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        {currentSpeaker === 'ai' ? 'Speaking...' : 'Listening'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* User Profile */}
                <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3">
                  <div className="text-center sm:text-right">
                    <h3 className={`font-bold text-sm sm:text-base md:text-lg ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>
                      {userData ? `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || 'You' : 'You'}
                    </h3>
                    <div className="flex items-center justify-center sm:justify-end space-x-1 sm:space-x-2">
                      <span className={`text-xs sm:text-sm ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        {currentSpeaker === 'user' ? 'Speaking...' : 'Listening'}
                      </span>
                      <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${currentSpeaker === 'user' ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
                    </div>
                  </div>
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 rounded-full overflow-hidden border-2 sm:border-3 border-green-400 shadow-lg sm:shadow-xl bg-gradient-to-br from-green-400/20 to-green-600/20 backdrop-blur-md flex items-center justify-center relative ${currentSpeaker === 'user' ? 'animate-bounce-custom' : ''}`}>
                    {currentSpeaker === 'user' && (
                      <>
                        <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-75"></div>
                        <div className="absolute inset-1 rounded-full bg-green-600 animate-ping opacity-50 delay-75"></div>
                      </>
                    )}
                    {userData && userData.profile_picture ? (
                      <img 
                        src={userData.profile_picture} 
                        alt="User Profile" 
                        className="w-full h-full object-cover relative z-10"
                      />
                    ) : userData && (userData.first_name || userData.last_name) ? (
                      <img 
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent((userData.first_name || '') + ' ' + (userData.last_name || ''))}&background=10b981&color=fff&size=64`}
                        alt="User Avatar" 
                        className="w-full h-full object-cover relative z-10"
                      />
                    ) : (
                      <User className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-green-600 relative z-10" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Instructions Part */}
            <div className={`rounded-lg sm:rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4 border-2 relative overflow-hidden shadow-lg sm:shadow-xl transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-blue-900 via-purple-900 to-blue-900 border-blue-600'
                : 'bg-gradient-to-r from-blue-100 via-purple-100 to-blue-100 border-blue-400'
            }`}>
              <div className={`absolute inset-0 rounded-lg sm:rounded-xl md:rounded-2xl opacity-20 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600'
                  : 'bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500'
              }`}></div>
              <div className="absolute inset-0 rounded-lg sm:rounded-xl md:rounded-2xl shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
              <div className={`absolute inset-0.5 rounded-lg sm:rounded-xl md:rounded-2xl ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-blue-900 via-purple-900 to-blue-900'
                  : 'bg-gradient-to-r from-blue-100 via-purple-100 to-blue-100'
              }`}></div>
              
              <div className="relative z-10 flex items-start space-x-1 sm:space-x-2 md:space-x-3">
                <div className={`p-1 sm:p-1.5 md:p-2 rounded-full shadow-md sm:shadow-lg animate-bounce ${
                  theme === 'dark' ? 'bg-blue-600' : 'bg-blue-200'
                }`}>
                  <Lightbulb className={`h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 ${
                    theme === 'dark' ? 'text-blue-200' : 'text-blue-700'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className={`font-bold text-xs sm:text-sm mb-1 sm:mb-2 flex items-center space-x-1 sm:space-x-2 ${
                    theme === 'dark' ? 'text-blue-200' : 'text-blue-800'
                  }`}>
                    <span className="relative">
                      Instructions:
                      <div className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full animate-ping"></div>
                    </span>
                  </h5>
                  <div className={`text-xs sm:text-sm leading-relaxed font-semibold rounded-md sm:rounded-lg p-1 sm:p-2 shadow-inner ${
                    theme === 'dark' 
                      ? 'bg-gray-800/50 text-gray-200' 
                      : 'bg-white/50 text-gray-900'
                  }`}>
                    <TypewriterText 
                      text={currentSpeaker === 'ai' 
                        ? "🔇 Keep your microphone muted while AI is speaking. Listen carefully to the question."
                        : currentSpeaker === 'user'
                          ? "🎤 You're speaking now. Share your thoughts clearly. Turn off mic when done."
                          : isCollectingUserResponse
                            ? "⏳ Processing your response... Please wait."
                            : "🎤 Turn on your microphone and start speaking to answer the question."
                      }
                      speed={15}
                      className={`text-xs sm:text-sm leading-relaxed font-semibold ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Latest Question Part */}
            {currentQuestion && (
              <div className={`rounded-lg sm:rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4 border transition-colors duration-300 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-blue-900 to-purple-900 border-blue-600'
                  : 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200'
              }`}>
                <div className="flex items-start space-x-1 sm:space-x-2 md:space-x-3">
                  <MessageCircle className={`h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 mt-0.5 flex-shrink-0 ${
                    theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-semibold text-xs sm:text-sm mb-1 sm:mb-2 ${
                      theme === 'dark' ? 'text-blue-300' : 'text-blue-700'
                    }`}>Latest Question:</h4>
                    <div className={`text-xs sm:text-sm leading-relaxed ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>
                      {(() => {
                        const latestAssistant = [...messages].reverse().find(m => m.type === 'assistant' && m.conversation);
                        const questionText = latestAssistant && latestAssistant.conversation
                          ? latestAssistant.conversation
                          : 'Waiting for first question...';
                        
                        return (
                          <TypewriterText 
                            text={questionText}
                            speed={20}
                            className={`text-xs sm:text-sm leading-relaxed ${
                              theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                            }`}
                          />
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 5. Live Session Part */}
            <div className={`backdrop-blur-xl rounded-xl sm:rounded-2xl md:rounded-3xl p-2 sm:p-3 md:p-4 border shadow-lg sm:shadow-xl transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-600'
                : 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200'
            }`}>
              <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3 mb-2 sm:mb-3">
                <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-400 rounded-full animate-pulse"></div>
                <h4 className={`font-bold text-xs sm:text-sm md:text-base ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}>Live Session</h4>
              </div>
              <div className="space-y-1 sm:space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-xs sm:text-sm ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Duration</span>
                  <span className={`font-mono font-bold text-xs sm:text-sm ${
                    theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                  }`}>{formatTime(timeElapsed)}</span>
                </div>

{/* 
                <div className="flex items-center justify-between">


                  <span className="text-gray-600 text-xs sm:text-sm">Questions</span>
                  <span className="text-gray-800 font-bold text-xs sm:text-sm">
                    {messages.filter(m => m.type === 'assistant' && m.conversation).length}
                  </span>


                </div> */}


              </div>
            </div>

            {/* 6. Performance Part */}
            <div className={`backdrop-blur-xl rounded-xl sm:rounded-2xl md:rounded-3xl p-2 sm:p-3 md:p-4 border shadow-lg sm:shadow-xl transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-600'
                : 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200'
            }`}>
              <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3 mb-2 sm:mb-3">
                <Star className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-500" />
                <h4 className={`font-bold text-xs sm:text-sm md:text-base ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}>Performance</h4>
                <div className="mt-3 mb-2">
                {!reportUrl ? (
                  <button
                    onClick={handleGenerateReport}
                    disabled={isGeneratingReport}
                    className={`w-full py-2 px-2 rounded-xl transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 ${
                      theme === 'dark'
                        ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white hover:from-green-700 hover:to-teal-700'
                        : 'bg-gradient-to-r from-green-500 to-teal-500 text-white hover:from-green-600 hover:to-teal-600'
                    }`}
                  >
                    {isGeneratingReport ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Generating Report...</span>
                      </>
                    ) : (
                      <>
                        <BarChart3 className="h-5 w-5" />
                        <span>Generate Report</span>
                      </>
                    )}
                  </button>
                ) : (
                  <a
                    href={reportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex w-full items-center justify-center py-2 rounded-xl transition-all font-medium space-x-2 ${
                      theme === 'dark'
                        ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white hover:from-green-700 hover:to-teal-700'
                        : 'bg-gradient-to-r from-green-500 to-teal-500 text-white hover:from-green-600 hover:to-teal-600'
                    }`}
                  >
                    <CheckCircle className="h-5 w-5" />
                    <span>View Your Report</span>
                  </a>
                )}
              </div>
              </div>
              
              {(() => {
                const latestAssistant = [...messages].reverse().find(m => m.type === 'assistant' && typeof m.score === 'number');
                return latestAssistant && typeof latestAssistant.score === 'number' && (
                  <div className="flex items-center space-x-1 sm:space-x-2 mt-1 sm:mt-2">
                    <span className={`font-bold text-xs sm:text-sm ${
                      theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                    }`}>Current Score:</span>
                    <span className={`text-sm sm:text-base md:text-lg font-mono font-bold ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>{latestAssistant.score}</span>
                  </div>
                );
              })()}

              {/* Generate Report Button */}
              
              {/* AI Feedback */}
              <div className={`rounded-lg p-2 sm:p-3 border mt-2 sm:mt-3 transition-colors duration-300 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-green-900 to-blue-900 border-green-600'
                  : 'bg-gradient-to-r from-green-50 to-blue-50 border-green-200'
              }`}>
                <div className="flex items-start space-x-1 sm:space-x-2 md:space-x-3">
                  <Award className={`h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 mt-0.5 flex-shrink-0 ${
                    theme === 'dark' ? 'text-green-400' : 'text-green-600'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <h5 className={`font-semibold text-xs sm:text-sm mb-1 sm:mb-2 ${
                      theme === 'dark' ? 'text-green-300' : 'text-green-700'
                    }`}>AI Feedback:</h5>
                    <div className={`text-xs sm:text-sm leading-relaxed ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>
                      {(() => {
                        const latestAssistant = [...messages].reverse().find(m => m.type === 'assistant' && m.feedback && m.feedback.trim() !== '');
                        const feedbackText = latestAssistant && latestAssistant.feedback
                          ? latestAssistant.feedback
                          : 'Keep speaking clearly and maintain good posture for best results.';
                        
                        return (
                          <TypewriterText 
                            text={feedbackText}
                            speed={30}
                            className={`text-xs sm:text-sm leading-relaxed ${
                              theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                            }`}
                          />
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Layout - Original Grid Layout */}
          <div className="hidden lg:flex lg:col-span-1 lg:flex-col lg:space-y-4 lg:overflow-y-auto">
            {/* Audio Speed Controls - Desktop */}
            <div className={`backdrop-blur-xl rounded-xl sm:rounded-2xl md:rounded-3xl p-2 sm:p-3 md:p-4 border shadow-lg sm:shadow-xl transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-600'
                : 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200'
            }`}>
              <h4 className={`font-bold text-xs sm:text-sm md:text-base mb-2 sm:mb-3 flex items-center space-x-1 sm:space-x-2 ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}>
                <Settings className="h-3 w-3 sm:h-4 sm:w-4" />
                <span>Audio Speed</span>
              </h4>
              <div className="flex flex-col space-y-1">
                <span className={`font-medium text-xs sm:text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>Playback Speed:</span>
                <div className="flex flex-wrap gap-1 sm:gap-2">
                  {[1.0, 1.25, 1.5, 1.8, 2.0].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => handleSpeedChange(speed)}
                      className={`px-2 py-1 sm:px-3 sm:py-2 rounded-md sm:rounded-lg md:rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 transform hover:scale-105 ${
                        audioPlaybackRate === speed
                          ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                          : theme === 'dark'
                            ? 'bg-gray-700 text-gray-200 border border-gray-600 hover:border-purple-400 hover:text-purple-400 shadow-sm'
                            : 'bg-white text-gray-700 border border-gray-300 hover:border-purple-400 hover:text-purple-600 shadow-sm'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Session Info */}
            <div className={`backdrop-blur-xl rounded-xl sm:rounded-2xl md:rounded-3xl p-2 sm:p-3 md:p-4 border shadow-lg sm:shadow-xl transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-600'
                : 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200'
            }`}>
              <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3 mb-2 sm:mb-3">
                <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-400 rounded-full animate-pulse"></div>
                <h4 className={`font-bold text-xs sm:text-sm md:text-base ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}>Live Session</h4>
              </div>
              <div className="space-y-1 sm:space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-xs sm:text-sm ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Duration</span>
                  <span className={`font-mono font-bold text-xs sm:text-sm ${
                    theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                  }`}>{formatTime(timeElapsed)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-xs sm:text-sm ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Questions</span>
                  <span className={`font-bold text-xs sm:text-sm ${
                    theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                  }`}>
                    {messages.filter(m => m.type === 'assistant' && m.conversation).length}
                  </span>
                </div>
              </div>
            </div>

            {/* Performance Analytics */}
            <div className={`backdrop-blur-xl rounded-xl sm:rounded-2xl md:rounded-3xl p-2 sm:p-3 md:p-4 border shadow-lg sm:shadow-xl transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-600'
                : 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200'
            }`}>
              <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3 mb-2 sm:mb-3">
                <Star className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-500" />
                <h4 className={`font-bold text-xs sm:text-sm md:text-base ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}>Performance</h4>
              </div>
              
              {(() => {
                const latestAssistant = [...messages].reverse().find(m => m.type === 'assistant' && typeof m.score === 'number');
                return latestAssistant && typeof latestAssistant.score === 'number' && (
                  <div className="flex items-center space-x-1 sm:space-x-2 mt-1 sm:mt-2">
                    <span className={`font-bold text-xs sm:text-sm ${
                      theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                    }`}>Current Score:</span>
                    <span className={`text-sm sm:text-base md:text-lg font-mono font-bold ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>{latestAssistant.score}</span>
                  </div>
                );
              })()}
              {/* Generate Report Button */}
              <div className="mt-3 mb-2">
                {!reportUrl ? (
                  <button
                    onClick={handleGenerateReport}
                    disabled={isGeneratingReport}
                    className={`w-full py-2 px-2 rounded-xl transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 ${
                      theme === 'dark'
                        ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white hover:from-green-700 hover:to-teal-700'
                        : 'bg-gradient-to-r from-green-500 to-teal-500 text-white hover:from-green-600 hover:to-teal-600'
                    }`}
                  >
                    {isGeneratingReport ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Generating Report...</span>
                      </>
                    ) : (
                      <>
                        <BarChart3 className="h-5 w-5" />
                        <span>Generate Report</span>
                      </>
                    )}
                  </button>
                ) : (
                  <a
                    href={reportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex w-full items-center justify-center py-2 rounded-xl transition-all font-medium space-x-2 ${
                      theme === 'dark'
                        ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white hover:from-green-700 hover:to-teal-700'
                        : 'bg-gradient-to-r from-green-500 to-teal-500 text-white hover:from-green-600 hover:to-teal-600'
                    }`}
                  >
                    <CheckCircle className="h-5 w-5" />
                    <span>Download Your Report</span>
                  </a>
                )}
              </div>
              {/* AI Feedback */}
              <div className={`rounded-lg sm:rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4 border flex-shrink-0 transition-colors duration-300 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-green-900 to-blue-900 border-green-600'
                  : 'bg-gradient-to-r from-green-50 to-blue-50 border-green-200'
              }`}>
                <div className="flex items-start space-x-1 sm:space-x-2 md:space-x-3">
                  <Award className={`h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 mt-0.5 flex-shrink-0 ${
                    theme === 'dark' ? 'text-green-400' : 'text-green-600'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <h5 className={`font-semibold text-xs sm:text-sm mb-1 sm:mb-2 ${
                      theme === 'dark' ? 'text-green-300' : 'text-green-700'
                    }`}>AI Feedback:</h5>
                    <div className={`text-xs sm:text-sm leading-relaxed ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>
                      {(() => {
                        const latestAssistant = [...messages].reverse().find(m => m.type === 'assistant' && m.feedback && m.feedback.trim() !== '');
                        const feedbackText = latestAssistant && latestAssistant.feedback
                          ? latestAssistant.feedback
                          : 'Keep speaking clearly and maintain good posture for best results.';
                      
                        return (
                          <TypewriterText 
                            text={feedbackText}
                            speed={30}
                            className={`text-xs sm:text-sm leading-relaxed ${
                              theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                            }`}
                          />
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Center: AI Interview Section */}
          <div className="hidden lg:flex lg:col-span-2 lg:flex-col lg:space-y-4 lg:min-h-0">
            
            {/* AI and User Avatars */}
            <div className={`backdrop-blur-xl rounded-xl sm:rounded-2xl md:rounded-3xl p-3 sm:p-4 md:p-6 border shadow-lg sm:shadow-xl flex-shrink-0 transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gray-800/90 border-gray-600'
                : 'bg-gray-50/90 border-gray-200'
            }`}>
              <div className="flex items-center justify-between mb-2 sm:mb-3 md:mb-4">
                {/* AI Interviewer */}
                <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg sm:shadow-xl relative ${currentSpeaker === 'ai' ? 'animate-bounce-custom' : ''}`}>
                    {currentSpeaker === 'ai' && (
                      <>
                        <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-75"></div>
                        <div className="absolute inset-1 rounded-full bg-purple-400 animate-ping opacity-50 delay-75"></div>
                      </>
                    )}
                    <img src='https://i.ibb.co/bMTGnrnq/new.png' className="h-6 w-6 sm:h-8 sm:w-8 md:h-12 md:w-12 mt-0.5 sm:mt-1 relative z-10" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-sm sm:text-base md:text-lg ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>AI Interviewer</h3>
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${currentSpeaker === 'ai' ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
                      <span className={`text-xs sm:text-sm ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {currentSpeaker === 'ai' ? 'Speaking...' : 'Listening'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* User Profile */}
                <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3">
                  <div className="text-right">
                    <h3 className={`font-bold text-sm sm:text-base md:text-lg ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>
                      {userData ? `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || 'You' : 'You'}
                    </h3>
                    <div className="flex items-center justify-end space-x-1 sm:space-x-2">
                      <span className={`text-xs sm:text-sm ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {currentSpeaker === 'user' ? 'Speaking...' : 'Listening'}
                      </span>
                      <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${currentSpeaker === 'user' ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
                    </div>
                  </div>
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 rounded-full overflow-hidden border-2 sm:border-3 border-green-400 shadow-lg sm:shadow-xl bg-gradient-to-br from-green-400/20 to-green-600/20 backdrop-blur-md flex items-center justify-center relative ${currentSpeaker === 'user' ? 'animate-bounce-custom' : ''}`}>
                    {currentSpeaker === 'user' && (
                      <>
                        <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-75"></div>
                        <div className="absolute inset-1 rounded-full bg-green-600 animate-ping opacity-50 delay-75"></div>
                      </>
                    )}
                    {userData && userData.profile_picture ? (
                      <img 
                        src={userData.profile_picture} 
                        alt="User Profile" 
                        className="w-full h-full object-cover relative z-10"
                      />
                    ) : userData && (userData.first_name || userData.last_name) ? (
                      <img 
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent((userData.first_name || '') + ' ' + (userData.last_name || ''))}&background=10b981&color=fff&size=64`}
                        alt="User Avatar" 
                        className="w-full h-full object-cover relative z-10"
                      />
                    ) : (
                      <User className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-green-600 relative z-10" />
                    )}
                  </div>
                </div>
              </div>

              {/* User Instructions */}
              <div className={`rounded-lg sm:rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4 border-2 mb-2 sm:mb-3 md:mb-4 relative overflow-hidden shadow-lg sm:shadow-xl transition-colors duration-300 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-blue-900 via-purple-900 to-blue-900 border-blue-600'
                  : 'bg-gradient-to-r from-blue-100 via-purple-100 to-blue-100 border-blue-400'
              }`}>
                <div className={`absolute inset-0 rounded-lg sm:rounded-xl md:rounded-2xl opacity-20 ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600'
                    : 'bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500'
                }`}></div>
                <div className="absolute inset-0 rounded-lg sm:rounded-xl md:rounded-2xl shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
                <div className={`absolute inset-0.5 rounded-lg sm:rounded-xl md:rounded-2xl ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-blue-900 via-purple-900 to-blue-900'
                    : 'bg-gradient-to-r from-blue-100 via-purple-100 to-blue-100'
                }`}></div>
                
                <div className="relative z-10 flex items-start space-x-1 sm:space-x-2 md:space-x-3">
                  <div className={`p-1 sm:p-1.5 md:p-2 rounded-full shadow-md sm:shadow-lg animate-bounce ${
                    theme === 'dark' ? 'bg-blue-600' : 'bg-blue-200'
                  }`}>
                    <Lightbulb className={`h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 ${
                      theme === 'dark' ? 'text-blue-200' : 'text-blue-700'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className={`font-bold text-xs sm:text-sm mb-1 sm:mb-2 flex items-center space-x-1 sm:space-x-2 ${
                      theme === 'dark' ? 'text-blue-200' : 'text-blue-800'
                    }`}>
                      <span className="relative">
                        Instructions:
                        <div className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full animate-ping"></div>
                      </span>
                    </h5>
                    <div className={`text-xs sm:text-sm leading-relaxed font-semibold rounded-md sm:rounded-lg p-1 sm:p-2 shadow-inner ${
                      theme === 'dark' 
                        ? 'bg-gray-800/50 text-gray-200' 
                        : 'bg-white/50 text-gray-900'
                    }`}>
                      <TypewriterText 
                        text={currentSpeaker === 'ai' 
                          ? "🔇 Keep your microphone muted while AI is speaking. Listen carefully to the question."
                          : currentSpeaker === 'user'
                            ? "🎤 You're speaking now. Share your thoughts clearly. Turn off mic when done."
                            : isCollectingUserResponse
                              ? "⏳ Processing your response... Please wait."
                              : "🎤 Turn on your microphone and start speaking to answer the question."
                        }
                        speed={15}
                        className={`text-xs sm:text-sm leading-relaxed font-semibold ${
                          theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Latest Question Display */}
            {currentQuestion && (
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg sm:rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4 border border-blue-200 flex-1 min-h-0">
                <div className="flex items-start space-x-1 sm:space-x-2 md:space-x-3 h-full">
                  <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-h-0">
                    <h4 className="text-blue-700 font-semibold text-xs sm:text-sm mb-1 sm:mb-2">Subtitles:</h4>
                    <div className="text-gray-800 text-xs sm:text-sm leading-relaxed overflow-y-auto">
                      {(() => {
                        const latestAssistant = [...messages].reverse().find(m => m.type === 'assistant' && m.conversation);
                        const questionText = latestAssistant && latestAssistant.conversation
                          ? latestAssistant.conversation
                          : 'Waiting for first question...';
                        
                        return (
                          <TypewriterText 
                            text={questionText}
                            speed={60}
                            className="text-gray-800 text-xs sm:text-sm leading-relaxed"
                          />
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Sticky Enhanced Control Buttons - Bottom Center */}
      <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">


        <div className="flex items-center space-x-4 sm:space-x-10  rounded-full p-4 sm:p-6 ">
          {/* End Interview Button - Now First */}
          <div className="relative group">
            <button
              onClick={endInterview}
              className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-red-400 via-red-500 to-red-600 hover:from-red-500 hover:via-red-600 hover:to-red-700 text-white flex items-center justify-center transition-all duration-500 shadow-xl transform hover:scale-110 active:scale-95 ring-2 ring-red-400/30 ring-offset-2 ring-offset-white/20 shadow-red-500/30"
              title="End interview"
            >
              {/* Animated Background */}
              <div className="absolute inset-0 rounded-full bg-red-300 opacity-30 animate-pulse"></div>
              
              {/* Icon */}
              <div className="relative z-10">
                <Phone className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 drop-shadow-lg" />
              </div>
              
              {/* Danger Warning Ring */}
              <div className="absolute inset-0 rounded-full bg-red-400 opacity-20 animate-ping"></div>
            </button>
            
            {/* Tooltip */}
            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-3 py-1 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
              End Interview
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
            </div>
          </div>

          {/* Microphone Button - Now Second */}
          {interviewMethod === 'voice' && (
            <div className="relative group">
              <button
                onClick={handleMicToggle}
                className={`relative w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center transition-all duration-500 shadow-xl transform hover:scale-110 active:scale-95 ring-2 ring-offset-2 ring-offset-white/20 ${
                  isMicOn 
                    ? 'bg-gradient-to-br from-green-400 via-green-500 to-green-600 hover:from-green-500 hover:via-green-600 hover:to-green-700 text-white ring-green-400/30 shadow-green-500/30' 
                    : 'bg-gradient-to-br from-red-400 via-red-500 to-red-600 hover:from-red-500 hover:via-red-600 hover:to-red-700 text-white ring-red-400/30 shadow-red-500/30'
                }`}
                title={isMicOn ? 'Turn off microphone' : 'Turn on microphone'}
              >
                {/* Animated Background */}
                <div className={`absolute inset-0 rounded-full opacity-30 animate-pulse ${
                  isMicOn ? 'bg-green-300' : 'bg-red-300'
                }`}></div>
                
                {/* Icon */}
                <div className="relative z-10">
                  {isMicOn ? 
                    <Mic className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 drop-shadow-lg" /> : 
                    <MicOff className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 drop-shadow-lg" />
                  }
                </div>
                
                {/* Ripple Effect */}
                {isMicOn && (
                  <div className="absolute inset-0 rounded-full bg-green-400 opacity-20 animate-ping"></div>
                )}
              </button>
              
              {/* Tooltip */}
              <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-3 py-1 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
                {isMicOn ? 'Mic On' : 'Mic Off'}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
              </div>
            </div>
          )}
          
          {/* Speaker Button - Remains Third */}
          <div className="relative group">
            <button
              onClick={() => setIsSpeakerOn(!isSpeakerOn)}
              className={`relative w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center transition-all duration-500 shadow-xl transform hover:scale-110 active:scale-95 ring-2 ring-offset-2 ring-offset-white/20 ${
                isSpeakerOn 
                  ? 'bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 hover:from-blue-500 hover:via-blue-600 hover:to-blue-700 text-white ring-blue-400/30 shadow-blue-500/30' 
                  : 'bg-gradient-to-br from-gray-400 via-gray-500 to-gray-600 hover:from-gray-500 hover:via-gray-600 hover:to-gray-700 text-white ring-gray-400/30 shadow-gray-500/30'
              }`}
              title={isSpeakerOn ? 'Turn off audio' : 'Turn on audio'}
            >
              {/* Animated Background */}
              <div className={`absolute inset-0 rounded-full opacity-30 animate-pulse ${
                isSpeakerOn ? 'bg-blue-300' : 'bg-gray-300'
              }`}></div>
              
              {/* Icon */}
              <div className="relative z-10">
                {isSpeakerOn ? 
                  <Volume2 className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 drop-shadow-lg" /> : 
                  <VolumeX className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 drop-shadow-lg" />
                }
              </div>
              
              {/* Sound Wave Animation */}
              {isSpeakerOn && (
                <div className="absolute inset-0 rounded-full bg-blue-400 opacity-20 animate-ping"></div>
              )}
            </button>
            
            {/* Tooltip */}
            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-3 py-1 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
              {isSpeakerOn ? 'Audio On' : 'Audio Off'}
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
            </div>
          </div>
        </div>
        
        {/* Floating Audio Speed Control - Above Main Controls */}
        {/* <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-white/95 via-white/98 to-white/95 backdrop-blur-2xl rounded-full px-4 py-2 shadow-xl border border-white/20 ring-1 ring-black/5">
          <div className="flex items-center space-x-2">
            <span className="text-gray-700 font-medium text-xs">Speed:</span>
            <div className="flex space-x-1">
              {[1.0, 1.25, 1.5, 1.8, 2.0].map((speed) => (
                <button
                  key={speed}
                  onClick={() => handleSpeedChange(speed)}
                  className={`px-2 py-1 rounded-full text-xs font-medium transition-all duration-300 transform hover:scale-105 ${
                    audioPlaybackRate === speed
                      ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30'
                      : 'bg-white/80 text-gray-700 border border-gray-200 hover:border-purple-400 hover:text-purple-600 shadow-sm'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div> */}
      </div>
      
      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        muted={!isSpeakerOn}
        style={{ display: 'none' }}
      />

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 max-w-md w-full shadow-xl transform transition-all">
            <div className="text-center mb-4 sm:mb-6">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-4">
                <Star className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">Interview Complete!</h3>
              <p className="text-gray-600 text-sm sm:text-base">How was your experience?</p>
            </div>

            {/* Rating Stars */}
            <div className="mb-4 sm:mb-6">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-3">Rate your experience:</label>
              <div className="flex justify-center space-x-1 sm:space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`p-1 sm:p-2 transition-all duration-200 transform hover:scale-110 ${
                      star <= rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                  >
                    <Star className={`h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 ${star <= rating ? 'fill-current' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Feedback Textarea */}
            <div className="mb-4 sm:mb-6">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                Additional feedback (optional):
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share your thoughts about the interview experience..."
                className="w-full p-2 sm:p-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-xs sm:text-sm"
                rows="3"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-2 sm:space-x-3">
              <button
                onClick={skipFeedback}
                className="flex-1 px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 text-gray-700 rounded-lg sm:rounded-xl hover:bg-gray-50 transition-colors font-medium text-xs sm:text-sm"
                disabled={isSubmittingFeedback}
              >
                Skip
              </button>
              <button
                onClick={submitFeedback}
                disabled={isSubmittingFeedback || rating === 0}
                className="flex-1 px-3 py-2 sm:px-4 sm:py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg sm:rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1 sm:space-x-2 text-xs sm:text-sm"
              >
                {isSubmittingFeedback ? (
                  <>
                    <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>Submit Feedback</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewRoom;