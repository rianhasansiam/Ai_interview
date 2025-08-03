import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  Phone,
  Send,
  Clock,
  Star,
  Lightbulb,
  BarChart3,
  CheckCircle,
  MessageSquare,
  TrendingUp,
  HelpCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { API_BASE_URL } from '../config';
import { submitInterviewFeedback } from '../utils/djangoApi';
import {DJANGO_API_BASE_URL} from '../config';
import { useTheme } from '../components/ThemeContext';

const TaskInterviewRoom = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { session_id } = location.state || {};
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);
  const feedbackPanelRef = useRef(null);
  const didRunRef = useRef(false);

  const [interviewStarted, setInterviewStarted] = useState(false);
  const [textResponse, setTextResponse] = useState('');
  const [messages, setMessages] = useState([]);
  const [currentScore, setCurrentScore] = useState(0);
  const [latestFeedback, setLatestFeedback] = useState("Your real-time feedback will appear here.");
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [waitingForAI, setWaitingForAI] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showFeedbackPanel, setShowFeedbackPanel] = useState(!isMobile);
  
  // State for feedback modal
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(0);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [userData, setUserData] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportUrl, setReportUrl] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [lastSentMessage, setLastSentMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  // Modal for insufficient credits
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [creditMessage, setCreditMessage] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  // Check screen size and adjust layout
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setShowFeedbackPanel(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Fetch user profile data to associate with feedback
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

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    let timer;
    if (interviewStarted) {
      timer = setInterval(() => setTimeElapsed((prev) => prev + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [interviewStarted]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (didRunRef.current) return;
    didRunRef.current = true;
    let ws;
    if (!session_id || isConnecting) return;
    setIsConnecting(true);
    
    const checkCreditAndConnect = async () => {
        const sessionCode = sessionStorage.getItem('sessionCode');
        if (!sessionCode) {
            Swal.fire({
                title: 'Session Expired',
                text: 'Please log in again.',
                icon: 'error',
                confirmButtonColor: '#3b82f6',
                confirmButtonText: 'Go to Login'
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate('/login');
                }
            });
            setIsConnecting(false);
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/auth/taskinterview-credit-check`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'x-session-code': sessionCode 
                },
                credentials: 'include'
            });

            if (!res.ok) {
                if (res.status === 401) {
                    Swal.fire({
                        title: 'Session Expired',
                        text: 'Your session has expired. Please log in again.',
                        icon: 'warning',
                        confirmButtonColor: '#3b82f6',
                        confirmButtonText: 'Go to Login'
                    }).then((result) => {
                        if (result.isConfirmed) {
                            navigate('/login');
                        }
                    });
                    setIsConnecting(false);
                    return;
                }
                throw new Error('Credit check failed');
            }

            const data = await res.json();
            if (!data.success) {
                setCreditMessage(data.message || 'You do not have enough credits to start this interview.');
                setShowCreditModal(true);
                setIsConnecting(false);
                return;
            }
        } catch (error) {
            console.error('Credit check error:', error);
            Swal.fire({
                title: 'Error',
                text: 'Unable to verify credits. Please try again.',
                icon: 'error',
                confirmButtonColor: '#3b82f6'
            });
            setIsConnecting(false);
            return;
        }

        // Now connect to WebSocket
        ws = new WebSocket(`wss://django.yourinterview.net/ws/task-interview/${session_id}/`);
        wsRef.current = ws;

        ws.onopen = () => {
            setConnectionStatus('connected');
            setInterviewStarted(true);
            setIsConnecting(false);
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                console.log('WebSocket received:', data); // Debug log

                let messageText = null;
                let isAIResponse = false;

                if (data.conversation && data.type !== 'echo') {
                    messageText = data.conversation.trim();
                    isAIResponse = true;
                } else if (data.question && data.type !== 'echo') {
                    messageText = data.question.trim();
                    isAIResponse = true;
                } else if (data.message && data.sender === 'ai') {
                    messageText = data.message.trim();
                    isAIResponse = true;
                } else if (data.text && data.sender === 'ai') {
                    messageText = data.text.trim();
                    isAIResponse = true;
                } else if (data.response) {
                    messageText = data.response.trim();
                    isAIResponse = true;
                }

                if (messageText && messageText.length > 0 && isAIResponse) {
                    const newMessage = {
                        sender: 'ai',
                        text: messageText,
                        timestamp: Date.now(),
                        id: `ai-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
                    };

                    setMessages((prevMessages) => {
                        const isDuplicate = prevMessages.some(msg => {
                            if (msg.sender !== 'ai') return false;
                            const oldText = msg.text.trim().toLowerCase();
                            const newText = messageText.toLowerCase();
                            if (oldText.includes(newText) && Math.abs(oldText.length - newText.length) < 50) return true;
                            if (newText.includes(oldText) && Math.abs(oldText.length - newText.length) < 50) return true;
                            return false;
                        });
                        if (!isDuplicate) {
                            return [...prevMessages, newMessage];
                        }
                        return prevMessages;
                    });
                }

                if (typeof data.score === 'number') {
                    setCurrentScore(data.score);
                }

                if (data.feedback) {
                    setLatestFeedback(data.feedback);
                    setMessages((prevMessages) => {
                        const updated = [...prevMessages];
                        for (let i = updated.length - 1; i >= 0; i--) {
                            if (updated[i].sender === 'user' && !updated[i].feedback) {
                                updated[i].feedback = data.feedback;
                                break;
                            }
                        }
                        return updated;
                    });
                }

                if (data.type === 'end' || data.status === 'complete') {
                    Swal.fire({
                        title: 'Interview Complete',
                        text: 'Your task interview is finished! Please provide your feedback.',
                        icon: 'success',
                        confirmButtonText: 'OK',
                        confirmButtonColor: '#3b82f6',
                        background: '#1f2937',
                        color: '#ffffff'
                    }).then(() => {
                        setShowFeedbackModal(true);
                    });
                }

                setWaitingForAI(false);
            } catch (error) {
                console.error("Error parsing WebSocket message:", error);
                const rawMessage = event.data?.trim();
                if (rawMessage && rawMessage.length > 0 && !rawMessage.includes('"type":"echo"')) {
                    const newMessage = {
                        sender: 'ai',
                        text: rawMessage,
                        timestamp: Date.now(),
                        id: `raw-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
                    };

                    setMessages((prevMessages) => {
                        const isDuplicate = prevMessages.some(msg => {
                            if (msg.sender !== 'ai') return false;
                            const oldText = msg.text.trim().toLowerCase();
                            const newText = rawMessage.toLowerCase();
                            if (oldText === newText) return true;
                            if (oldText.includes(newText) && Math.abs(oldText.length - newText.length) < 50) return true;
                            if (newText.includes(oldText) && Math.abs(oldText.length - newText.length) < 50) return true;
                            return false;
                        });
                        if (!isDuplicate) {
                            return [...prevMessages, newMessage];
                        }
                        return prevMessages;
                    });
                }
                setWaitingForAI(false);
            }
        };
        
        ws.onerror = () => {
            setConnectionStatus('error');
            setIsConnecting(false);
            Swal.fire({
                title: 'Connection Error',
                text: 'Could not connect to the interview server. Please check your internet connection and try again.',
                icon: 'error',
                confirmButtonColor: '#3b82f6'
            });
        };
        
        ws.onclose = () => {
            setConnectionStatus('disconnected');
            setWaitingForAI(false);
            setIsConnecting(false);
        };
    };

    checkCreditAndConnect();

    return () => {
        // Use the ref in the cleanup function, as it's guaranteed to be the latest instance.
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.close();
        }
    };
  }, [session_id, navigate, isConnecting]);

  const handleTextSubmit = () => {
    if (!textResponse.trim() || !wsRef.current || wsRef.current.readyState !== 1 || waitingForAI || isSending) return;
    
    const messageText = textResponse.trim();
    
    // Prevent sending duplicate messages
    if (messageText === lastSentMessage) {
      return;
    }
    
    setIsSending(true);
    
    const userMessage = {
      sender: 'user',
      text: messageText,
      timestamp: Date.now(),
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    
    // Add user message immediately
    setMessages((prev) => [...prev, userMessage]);
    
    // Send message to WebSocket only once
    const messagePayload = {
      type: 'text',
      message: messageText
    };
    
    console.log('Sending message:', messagePayload); // Debug log
    wsRef.current.send(JSON.stringify(messagePayload));
    
    // Track the last sent message to prevent duplicates
    setLastSentMessage(messageText);
    
    // Clear input and show AI thinking
    setTextResponse('');
    setWaitingForAI(true);
    setIsSending(false);
    
    // Clear the last sent message after a delay to allow new messages
    setTimeout(() => {
      setLastSentMessage('');
    }, 2000);
    
    // Optional: Add timeout to reset waiting state if no response
    setTimeout(() => {
      setWaitingForAI(false);
    }, 30000); // 30 second timeout
  };

  const endInterview = () => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to end the interview? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, end interview!',
      cancelButtonText: 'Continue interview',
      background: '#1f2937',
      color: '#ffffff'
    }).then((result) => {
      if (result.isConfirmed) {
        setReportUrl(null);
        setShowFeedbackModal(true);
      }
    });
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
        // Download the PDF instead of opening in a new tab
        const link = document.createElement('a');
        link.href = data.report;
        link.download = `Interview_Report_${session_id}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setReportUrl(data.report);
        Swal.fire({
          title: 'Success!',
          text: 'Report generated and downloaded successfully.',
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
  
  const submitFeedback = async () => {
    setIsSubmittingFeedback(true);
    try {
      if (userData && userData._id) {
        await submitInterviewFeedback(userData._id, rating, feedback.trim());
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
    if (wsRef.current) wsRef.current.close();
    setInterviewStarted(false);
    sessionStorage.removeItem('interviewStarted');
    setIsSubmittingFeedback(false);
    navigate('/');
  };

  const skipFeedback = () => {
    if (wsRef.current) wsRef.current.close();
    setInterviewStarted(false);
    sessionStorage.removeItem('interviewStarted');
    navigate('/');
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const toggleFeedbackPanel = () => {
    setShowFeedbackPanel(!showFeedbackPanel);
  };

  if (!session_id) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}>
        {showCreditModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className={`${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black'} rounded-lg p-6 shadow-lg text-center max-w-xs w-full`}>
              <h2 className="text-lg font-bold mb-2">Insufficient Credits</h2>
              <p className="mb-4">{creditMessage}</p>
              <button
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-semibold"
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
        <div className={`${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black'} p-8 rounded-xl shadow-xl text-center`}>
          <h2 className="text-2xl font-bold mb-4">Session Not Found</h2>
          <p className="mb-4">Please start your interview from the setup page.</p>
          <button
            onClick={() => navigate('/interview-task')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
          >
            Go to Task Interview Setup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900'} p-2 md:p-4 relative min-h-screen`}>
      {showCreditModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className={`${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black'} rounded-lg p-6 shadow-lg text-center max-w-xs w-full`}>
            <h2 className="text-lg font-bold mb-2">Insufficient Credits</h2>
            <p className="mb-4">{creditMessage}</p>
            <button
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-semibold"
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
      {/* CSS for mobile animations */}
      <style jsx>{`
        @keyframes slideUpIn {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes slideUpOut {
          from {
            transform: translateY(0);
            opacity: 1;
          }
          to {
            transform: translateY(100%);
            opacity: 0;
          }
        }
      `}</style>
      
      <div className="max-w-7xl md:max-w-[90vw] mx-auto flex flex-col h-[calc(100vh-1rem)] md:h-[calc(100vh-2rem)]">
        {/* Compact Header - Responsive */}
        <div
          className={`${theme === 'dark' ? 'bg-gray-800/90' : 'bg-white/10'} backdrop-blur-2xl border ${theme === 'dark' ? 'border-gray-700' : 'border-white/20'} transition-all duration-500 w-full mx-auto shadow-2xl ${
            isScrolled
              ? 'fixed top-2 left-1/2 -translate-x-1/2 z-20 shadow-2xl p-2 rounded-xl'
              : 'relative p-3 md:p-4 rounded-xl md:rounded-2xl'
          }`}
          style={{
            maxWidth: isScrolled ? (window.innerWidth <= 640 ? 'calc(100% - 1rem)' : '700px') : '100%',
          }}
        >
          <div className="flex items-center justify-between w-full space-x-2">
            {/* Compact Timer Section */}
            <div className="flex items-center space-x-2 flex-shrink-0">
              <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg">
                <Clock className="h-3 w-3 md:h-4 md:w-4 text-white" />
              </div>
              <div className="flex flex-col">
                <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-300'} text-xs font-medium leading-none`}>Time</span>
                <span className={`${theme === 'dark' ? 'text-white' : 'text-white'} font-bold text-sm md:text-base leading-none mt-0.5`}>{formatTime(timeElapsed)}</span>
              </div>
            </div>

            {/* Compact Buttons Row */}
            <div className="flex items-center space-x-2 flex-shrink-0">
              {!reportUrl ? (
                <button
                  onClick={handleGenerateReport}
                  disabled={isGeneratingReport}
                  className="px-2.5 py-1.5 md:px-3 md:py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1.5 shadow-lg text-xs md:text-sm"
                >
                  {isGeneratingReport ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span className="hidden sm:inline">Generating...</span>
                    </>
                  ) : (
                    <>
                      <BarChart3 className="h-3 w-3" />
                      <span className="hidden sm:inline">Report</span>
                    </>
                  )}
                </button>
              ) : (
                <a
                  href={reportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-2.5 py-1.5 md:px-3 md:py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 font-medium space-x-1.5 shadow-lg text-xs md:text-sm"
                >
                  <CheckCircle className="h-3 w-3" />
                  <span className="hidden sm:inline">View</span>
                </a>
              )}

              <button
                onClick={endInterview}
                className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg transition-all duration-300 flex items-center justify-center space-x-1.5 shadow-lg font-medium text-xs md:text-sm"
              >
                <Phone className="h-3 w-3" />
                <span className="hidden sm:inline">End</span>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Main Chat Interface - Responsive Layout */}
        <div className="flex-1 mt-4 md:mt-6 grid grid-cols-1 xl:grid-cols-5 gap-4 md:gap-6 min-h-0">
          {/* Chat Panel - Full width on mobile, 3 cols on desktop */}
          <div className={`${showFeedbackPanel ? 'xl:col-span-3' : 'xl:col-span-5'} ${theme === 'dark' ? 'bg-gray-800/90 border-gray-700' : 'bg-white/10 border-white/20'} backdrop-blur-2xl rounded-3xl border flex flex-col h-full min-h-0 shadow-2xl overflow-hidden`}>
            {/* Chat Header */}

            
            <div className={`p-4 md:p-6 border-b ${theme === 'dark' ? 'border-gray-700 bg-gray-700/50' : 'border-white/20 bg-gradient-to-r from-blue-500/20 to-purple-500/20'} backdrop-blur-sm`}>
              <div className="flex items-center space-x-3 md:space-x-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white/20">
                  <img alt="AI Assistant" src='https://i.ibb.co/bMTGnrnq/new.png' className="w-6 h-6 md:w-7 md:h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className={`${theme === 'dark' ? 'text-white' : 'text-white'} font-bold text-base md:text-lg`}>Task Provider AI</h3>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full shadow-sm ${
                      connectionStatus === 'connected' ? 'bg-emerald-400 animate-pulse' :
                      connectionStatus === 'connecting' ? 'bg-yellow-400 animate-pulse' :
                      connectionStatus === 'error' ? 'bg-red-400' :
                      'bg-gray-400'
                    }`}></div>
                    <span className={`text-xs md:text-sm font-medium ${
                      connectionStatus === 'connected' ? 'text-emerald-300' :
                      connectionStatus === 'connecting' ? 'text-yellow-300' :
                      connectionStatus === 'error' ? 'text-red-300' :
                      'text-gray-300'
                    }`}>
                      {connectionStatus === 'connected' ? 'Online & Ready' :
                       connectionStatus === 'connecting' ? 'Connecting...' :
                       connectionStatus === 'error' ? 'Connection Error' :
                       'Offline'}
                    </span>
                  </div>
                </div>
                {isMobile && (
                  <button 
                    onClick={toggleFeedbackPanel}
                    className={`p-2 ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 border-gray-600' : 'bg-white/10 hover:bg-white/20 border-white/20'} rounded-full border transition-colors flex items-center space-x-1`}
                  >
                    <BarChart3 className="h-4 w-4 text-white" />
                    {!showFeedbackPanel && (
                      <span className="text-xs text-white font-medium">Feedback</span>
                    )}
                  </button>
                )}
                <div className={`hidden md:flex items-center space-x-2 ${theme === 'dark' ? 'bg-gray-700/50' : 'bg-white/10'} rounded-full px-3 py-1`}>
                  <Star className="h-3 w-3 md:h-4 md:w-4 text-yellow-400" />
                  <span className="text-white text-xs md:text-sm font-medium">AI Interview</span>
                </div>
              </div>
            </div>

            {/* Enhanced Chat Messages */}
            <div className={`flex-1 min-h-0 overflow-y-auto p-3 md:p-6 space-y-3 md:space-y-4 ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gradient-to-b from-transparent via-blue-900/5 to-purple-900/5'}`}>
              {messages.map((msg, idx) => {
                const isAI = msg.sender === 'ai';
                const showAvatar = idx === 0 || messages[idx - 1]?.sender !== msg.sender;
                
                return (
                  <div key={msg.id || idx} className={`flex ${isAI ? 'justify-start' : 'justify-end'} mb-2`}>
                    <div className={`flex items-end space-x-2 md:space-x-3 max-w-[90%] md:max-w-[75%] ${!isAI ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      {/* Enhanced Avatar */}
                      {isAI && showAvatar && (
                        <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0 mb-1 border-2 border-white/20">
                          <img alt="AI Avatar" src='https://i.ibb.co/bMTGnrnq/new.png' className="w-4 h-4 md:w-5 md:h-5 text-white" />
                        </div>
                      )}
                      {!isAI && showAvatar && (
                        <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0 mb-1 border-2 border-white/20 overflow-hidden">
                          <img 
                            src={userData?.profile_picture || `https://ui-avatars.com/api/?name=${encodeURIComponent((userData?.first_name || '') + ' ' + (userData?.last_name || '') || userData?.name || userData?.username || 'User')}&background=10b981&color=fff&size=40`}
                            alt="Your profile" 
                            className="w-full h-full object-cover rounded-full"
                            onError={(e) => {
                              // Fallback to generic user icon if image fails to load
                              e.target.outerHTML = `
                                <svg class="w-4 h-4 md:w-5 md:h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
                                </svg>
                              `;
                            }}
                          />
                        </div>
                      )}
                      
                      {/* Enhanced Message bubble */}
                      <div className="flex flex-col">
                        {/* Sender name with better styling */}
                        {showAvatar && (
                          <span className={`text-xs ${theme === 'dark' ? 'text-gray-300' : 'text-gray-400'} mb-1 md:mb-2 font-medium ${isAI ? 'ml-2' : 'mr-2 text-right'}`}>
                            {isAI ? 'Task Provider AI' : 'You'}
                          </span>
                        )}
                        
                        {/* Enhanced Message content */}
                        <div className={`relative p-3 md:p-4 rounded-2xl md:rounded-3xl shadow-xl max-w-full break-words backdrop-blur-sm transition-all duration-200 hover:shadow-2xl ${
                          isAI 
                            ? theme === 'dark' 
                              ? 'bg-gray-700/80 text-white border border-gray-600 rounded-tl-lg'
                              : 'bg-white/15 text-white border border-white/30 rounded-tl-lg'
                            : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-tr-lg shadow-blue-500/25'
                        }`}>
                          <p className="text-xs md:text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          
                          {/* Enhanced Message timestamp */}
                          <div className={`text-[10px] md:text-xs mt-2 opacity-60 flex items-center space-x-1 ${
                            isAI 
                              ? theme === 'dark' ? 'text-gray-400' : 'text-gray-300'
                              : 'text-white/70'
                          }`}>
                            <Clock className="h-2 w-2 md:h-3 md:w-3" />
                            <span>{new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Spacer for alignment when no avatar */}
                      {!showAvatar && (
                        <div className="w-8 md:w-10 flex-shrink-0"></div>
                      )}
                    </div>
                  </div>
                );
              })}
              
              {/* Enhanced Typing indicator */}
              {waitingForAI && (
                <div className="flex justify-start mb-2">
                  <div className="flex items-end space-x-2 md:space-x-3 max-w-[90%] md:max-w-[75%]">
                    <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0 mb-1 border-2 border-white/20">
                      <img alt="AI Avatar" src='https://i.ibb.co/NgqZL5Rz/interviwai-removebg-preview.png' className="w-4 h-4 md:w-5 md:h-5 text-white" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400 mb-1 md:mb-2 ml-2 font-medium">Task Provider AI</span>
                      <div className="relative p-3 md:p-4 rounded-2xl bg-white/15 border border-white/30 backdrop-blur-sm rounded-tl-lg shadow-xl">
                        <div className="flex items-center space-x-2">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '300ms' }}></div>
                          </div>
                          <span className="text-xs md:text-sm text-gray-300 font-medium">AI is thinking...</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Enhanced Input Section */}
            <div className={`p-3 md:p-6 border-t ${theme === 'dark' ? 'border-gray-700 bg-gray-800/80' : 'border-white/20 bg-gradient-to-r from-slate-800/50 to-blue-900/30'} backdrop-blur-sm rounded-b-3xl`}>
              <div className="flex items-end space-x-2 md:space-x-3">
                <div className="flex-1">
                  <textarea
                    value={textResponse}
                    onChange={(e) => setTextResponse(e.target.value)}
                    placeholder="Type your response... (Press Enter to send)"
                    className={`w-full ${theme === 'dark' ? 'bg-gray-700/80 border-gray-600 text-white placeholder-gray-400 hover:bg-gray-700/90 focus:bg-gray-700' : 'bg-white/10 border-white/30 text-white placeholder-gray-300 hover:bg-white/15 focus:bg-white/15'} backdrop-blur-sm rounded-xl px-3 py-2 md:px-4 md:py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border transition-all duration-200 resize-none min-h-[50px] max-h-[120px] text-xs md:text-sm shadow-inner`}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleTextSubmit();
                      }
                    }}
                    disabled={waitingForAI || isSending || connectionStatus !== 'connected'}
                    style={{ 
                      height: 'auto',
                      minHeight: '50px'
                    }}
                    onInput={(e) => {
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                    }}
                  />
                  <div className="flex items-center justify-between mt-1">
                    <div className={`text-[10px] md:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'}`}>
                      {textResponse.length}/2000 characters
                    </div>
                    <div className={`flex items-center space-x-1 text-[10px] md:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'}`}>
                      <kbd className={`px-1.5 py-0.5 ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white/10 border-white/20'} rounded border`}>Enter</kbd>
                      <span>to send</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleTextSubmit}
                  disabled={!textResponse.trim() || waitingForAI || isSending || connectionStatus !== 'connected'}
                  className={`p-2 md:p-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none self-end group min-w-[50px] ${
                    textResponse.trim() && !waitingForAI && !isSending && connectionStatus === 'connected'
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border border-blue-500/30'
                      : 'bg-gray-600/50 text-gray-400 cursor-not-allowed border border-gray-500/30'
                  }`}
                >
                  {waitingForAI || isSending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Send className="h-3 w-3 md:h-4 md:w-4 group-hover:translate-x-0.5 transition-transform duration-200" />
                  )}
                </button>
              </div>
              
              {/* Enhanced Quick Action Buttons */}
              {!waitingForAI && messages.length > 2 && (
                <div className="mt-3 flex flex-wrap gap-1 md:gap-2">
                  <button 
                    onClick={() => setTextResponse("Could you please clarify the requirements?")}
                    className={`px-2 py-1.5 ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600 hover:border-gray-500' : 'bg-white/10 hover:bg-white/20 text-white border-white/20 hover:border-white/30'} text-xs rounded-lg transition-all duration-200 border shadow-sm hover:shadow-md flex items-center space-x-1`}
                  >
                    <HelpCircle className="h-2 w-2 md:h-3 md:w-3" />
                    <span>Ask for clarification</span>
                  </button>
                  <button 
                    onClick={() => setTextResponse("I need a moment to think about this approach.")}
                    className={`px-2 py-1.5 ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600 hover:border-gray-500' : 'bg-white/10 hover:bg-white/20 text-white border-white/20 hover:border-white/30'} text-xs rounded-lg transition-all duration-200 border shadow-sm hover:shadow-md flex items-center space-x-1`}
                  >
                    <Clock className="h-2 w-2 md:h-3 md:w-3" />
                    <span>Need time to think</span>
                  </button>
                  <button 
                    onClick={() => setTextResponse("Can you provide a practical example?")}
                    className={`px-2 py-1.5 ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600 hover:border-gray-500' : 'bg-white/10 hover:bg-white/20 text-white border-white/20 hover:border-white/30'} text-xs rounded-lg transition-all duration-200 border shadow-sm hover:shadow-md flex items-center space-x-1`}
                  >
                    <Lightbulb className="h-2 w-2 md:h-3 md:w-3" />
                    <span>Request example</span>
                  </button>
                </div>
              )}
              
              {/* Enhanced AI Status Indicator */}
              {waitingForAI && (
                <div className={`flex items-center justify-center space-x-2 mt-3 p-2 ${theme === 'dark' ? 'bg-gray-700/50 border-gray-600' : 'bg-white/5 border-white/10'} rounded-lg border`}>
                  <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className={`text-xs ${theme === 'dark' ? 'text-gray-200' : 'text-gray-300'} font-medium`}>AI is analyzing your response...</span>
                </div>
              )}
            </div>
          </div>

          {/* Enhanced Feedback Panel - Hidden on mobile by default */}
          {showFeedbackPanel && (
            <>
              {/* Mobile backdrop */}
              {isMobile && (
                <div 
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
                  onClick={toggleFeedbackPanel}
                />
              )}
              
              <div 
                ref={feedbackPanelRef}
                className={`xl:col-span-2 ${theme === 'dark' ? 'bg-gray-800/90 border-gray-700' : 'bg-white/10 border-white/20'} backdrop-blur-2xl rounded-3xl p-3 md:p-6 border flex flex-col h-full min-h-0 mt-3 xl:mt-0 shadow-2xl overflow-hidden transition-all duration-300 ${
                  isMobile 
                    ? 'fixed inset-x-2 bottom-2 z-50 max-h-[70vh] transform translate-y-0 rounded-t-3xl rounded-b-xl' 
                    : ''
                }`}
                style={{
                  animation: isMobile ? 'slideUpIn 0.3s ease-out' : 'none'
                }}
              >
              {/* Panel Header with close button for mobile */}
              <div className={`flex items-center justify-between mb-3 md:mb-4 p-2 md:p-3 ${theme === 'dark' ? 'bg-yellow-500/10 border-yellow-400/20' : 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-400/30'} rounded-xl md:rounded-2xl border`}>
                {/* Mobile handle indicator */}
                {isMobile && (
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-white/40 rounded-full"></div>
                )}
                
                <div className="flex items-center space-x-2 md:space-x-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg border border-white/20">
                    <BarChart3 className="h-4 w-4 md:h-5 md:w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-sm md:text-lg">{isMobile ? 'Analytics' : 'Live Analytics'}</h3>
                    <p className="text-yellow-300 text-xs md:text-sm font-medium">{isMobile ? 'Performance data' : 'Real-time insights'}</p>
                  </div>
                </div>
                
                {isMobile && (
                  <button 
                    onClick={toggleFeedbackPanel}
                    className={`p-2 ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 border-gray-600' : 'bg-white/20 hover:bg-white/30 border-white/30'} rounded-full border transition-colors shadow-lg`}
                  >
                    <ChevronDown className="h-4 w-4 text-white" />
                  </button>
                )}
              </div>

              <div className={`space-y-3 md:space-y-4 flex-grow min-h-0 overflow-y-auto ${theme === 'dark' ? 'bg-gray-800/30' : 'bg-gradient-to-b from-transparent via-yellow-900/5 to-orange-900/5'} rounded-xl p-1 md:p-2`}>
                {/* Enhanced Overall Score Card */}
                <div className={`${theme === 'dark' ? 'bg-emerald-500/10 border-emerald-400/20' : 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border-emerald-400/30'} rounded-xl md:rounded-2xl p-3 md:p-4 border shadow-xl backdrop-blur-sm`}>
                  <div className="flex items-center justify-between mb-3 md:mb-4">
                    <div>
                      <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-300'} text-xs font-semibold`}>Performance</span>
                      <div className="flex items-center space-x-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-3 w-3 transition-colors duration-300 ${i < Math.round(currentScore / 2) ? 'text-yellow-400 fill-current drop-shadow-sm' : 'text-gray-400'}`} />
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xl md:text-2xl font-bold text-emerald-400 drop-shadow-lg">{currentScore.toFixed(1)}</span>
                      <span className="text-emerald-300 text-sm md:text-base font-medium">/10</span>
                    </div>
                  </div>
                  <div className={`w-full ${theme === 'dark' ? 'bg-gray-700/50' : 'bg-white/10'} rounded-full h-2 md:h-3 shadow-inner overflow-hidden`}>
                    <div className="bg-gradient-to-r from-emerald-400 to-cyan-400 h-full rounded-full transition-all duration-700 shadow-lg" style={{width: `${(currentScore / 10) * 100}%`}}></div>
                  </div>
                  <div className="flex justify-between text-[10px] md:text-xs text-emerald-300 mt-1">
                    <span>Needs Work</span>
                    <span>Excellent</span>
                  </div>
                </div>

                {/* Enhanced Communication Analysis */}
                {/* <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl md:rounded-2xl p-3 md:p-4 border border-blue-400/30 shadow-xl backdrop-blur-sm">
                  <div className="flex items-start space-x-2 md:space-x-3">
                    <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                      <MessageSquare className="h-3 w-3 md:h-4 md:w-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-bold text-xs md:text-sm mb-2">Communication</h4>
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-blue-200 text-[10px] md:text-xs">Clarity</span>
                          <div className="flex space-x-0.5">
                            {[...Array(5)].map((_, i) => (
                              <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < 4 ? 'bg-blue-400' : 'bg-gray-500'} shadow-sm`}></div>
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-purple-200 text-[10px] md:text-xs">Engagement</span>
                          <div className="flex space-x-0.5">
                            {[...Array(5)].map((_, i) => (
                              <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < 3 ? 'bg-purple-400' : 'bg-gray-500'} shadow-sm`}></div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div> */}

                {/* Enhanced AI Feedback Section */}
                <div className="bg-gradient-to-r from-indigo-500/20 to-violet-500/20 rounded-xl md:rounded-2xl p-3 md:p-4 border border-indigo-400/30 shadow-xl backdrop-blur-sm">
                  <div className="flex items-start space-x-2">
                    <div className="w-7 h-7 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                      <Lightbulb className="h-3 w-3 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-bold text-xs md:text-sm mb-1 md:mb-2">Latest Feedback</h4>
                      <div className="bg-indigo-500/10 border border-indigo-400/20 rounded-xl p-2 md:p-3">
                        <p className="text-indigo-200 text-[10px] md:text-xs leading-relaxed">{latestFeedback || "Continue the conversation to receive personalized feedback from our AI system."}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Enhanced Performance Tips */}
                <div className="bg-gradient-to-r from-rose-500/15 to-pink-500/15 rounded-xl md:rounded-2xl p-3 md:p-4 border border-rose-400/30 shadow-xl backdrop-blur-sm">
                  <h4 className="text-white font-bold text-xs md:text-sm mb-2 md:mb-3 flex items-center space-x-2">
                    <TrendingUp className="h-3 w-3 md:h-4 md:w-4 text-rose-400" />
                    <span>Progress</span>
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-1.5 bg-white/5 rounded-lg">
                      <span className="text-rose-200 text-[10px] md:text-xs">Messages</span>
                      <span className="text-rose-400 font-bold text-xs">{messages.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-1.5 bg-white/5 rounded-lg">
                      <span className="text-pink-200 text-[10px] md:text-xs">Engagement</span>
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 rounded-full bg-pink-400 animate-pulse shadow-sm"></div>
                        <span className="text-pink-400 font-bold text-[10px] md:text-xs">Active</span>
                      </div>
                    </div>


                    {/* <div className="flex justify-between items-center p-1.5 bg-white/5 rounded-lg">
                      <span className="text-rose-200 text-[10px] md:text-xs">Quality</span>
                      <div className="flex space-x-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-2.5 w-2.5 ${i < Math.floor(currentScore / 2) ? 'text-yellow-400 fill-current' : 'text-gray-400'} transition-colors duration-300`} />
                        ))}
                      </div>
                    </div> */}


                  </div>
                </div>
              </div>
            </div>
            </>
          )}
        </div>
      </div>

      {/* Feedback Modal - Responsive */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-800 border-gray-700'} border rounded-xl md:rounded-2xl p-4 md:p-6 max-w-md w-full shadow-2xl transform transition-all max-h-[90vh] overflow-y-auto`}>
            <div className="text-center mb-4 md:mb-6">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4 shadow-lg">
                <Star className="h-5 w-5 md:h-6 md:w-6 text-white" />
              </div>
              <h3 className={`text-xl md:text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-white'} mb-1 md:mb-2`}>Interview Complete!</h3>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-400'} text-sm md:text-base`}>How was your experience?</p>
            </div>

            <div className="mb-4 md:mb-6">
              <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-300'} mb-2 md:mb-3 text-center`}>Rate your experience:</label>
              <div className="flex justify-center space-x-1 md:space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setRating(star)} className={`p-1 md:p-2 transition-all duration-200 transform hover:scale-110 ${star <= rating ? 'text-yellow-400' : 'text-gray-500 hover:text-yellow-500'}`}>
                    <Star className={`h-5 w-5 md:h-6 md:w-6 ${star <= rating ? 'fill-current' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4 md:mb-6">
              <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-300'} mb-1 md:mb-2`}>Feedback (optional):</label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share your thoughts about the interview..."
                className={`w-full p-2 md:p-3 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-700 border-gray-600 text-white'} border rounded-lg md:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-xs md:text-sm`}
                rows="3"
              />
            </div>

            {/* Action Buttons Row - Stacked on mobile */}
            <div className="flex flex-col gap-2 md:gap-3">
              <button onClick={skipFeedback} className={`py-2 md:py-2.5 border ${theme === 'dark' ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-600 text-gray-300 hover:bg-gray-700'} rounded-lg md:rounded-xl transition-colors font-medium text-sm md:text-base`} disabled={isSubmittingFeedback}>
                Skip
              </button>
              <button
                onClick={submitFeedback}
                disabled={isSubmittingFeedback || rating === 0}
                className="py-2 md:py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg md:rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-sm md:text-base"
              >
                {isSubmittingFeedback ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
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

export default TaskInterviewRoom;