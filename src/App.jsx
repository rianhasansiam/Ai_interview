import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Footer from './components/Footer';
import StarsBackground from './components/StarsBackground';
import { ThemeProvider, useTheme } from './components/ThemeContext';
import InterviewSetup from './pages/InterviewSetup';
import InterviewRoom from './pages/InterviewRoom';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Registration from './pages/Registration';
import EnterOTP from './pages/EnterOTP';
import UserProfile from './pages/UserProfile';
import MentorSearch from './pages/MentorSearch';
import Pricing from './pages/Pricing';
import PrivacyPolicy from './pages/PrivacyPolicy';
import RefundPolicy from './pages/RefundPolicy';
import UserConditions from './pages/UserConditions';
import AffiliatePolicy from './pages/AffiliatePolicy';

import './App.css';
import Home from './pages/Home';
import Interviewtasksetup from './pages/Interviewtasksetup';
import TaskInterviewRoom from './pages/TaskInterviewRoom';
import CVCompatability from './pages/CVCompatability';
import CVWritingGuide from './pages/CVWritingGuide';
import InterviewGuide from './pages/InterviewGuide';
import CompatibilityResults from './pages/CompatibilityResults';
import VerifyOtp from './pages/VerifyOtp';
import AIQuestions from './pages/AIQuestions';
import RealTimeFeedback from './pages/RealTimeFeedback';
import SecurePrivate from './pages/SecurePrivate';
import { useAuth } from './components/AuthContext';
import AdminPanel from './pages/AdminPanel';

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Route guard for admin
function RequireAdmin({ children }) {
  const { userRole, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white to-[#F5F8FC]">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-[#003366] to-[#007BFF] rounded-full animate-spin mx-auto mb-4 flex items-center justify-center">
          <div className="w-12 h-12 bg-white rounded-full"></div>
        </div>
        <p className="text-xl text-[#1F1F1F] font-medium">Loading...</p>
      </div>
    </div>
  );
  if (userRole !== 'admin') return <Navigate to="/" replace />;
  return children;
}

// App content component that uses theme
function AppContent() {
  const { theme } = useTheme();
  
  return (
    <div className={`min-h-screen transition-all duration-300 ${
      theme === 'dark' 
        ? 'bg-[#030203] text-white' 
        : 'bg-gradient-to-br from-white via-[#F5F8FC] to-[#F0F4FF]'
    }`}>
      {theme === 'dark' && <StarsBackground />}
      <Navbar />
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/interview-setup" element={<InterviewSetup/>}/>
        <Route path="/interview-task" element={<Interviewtasksetup/>}/>
        <Route path="/interview-room" element={<InterviewRoom/>}/>
        <Route path="/task-interview-room" element={<TaskInterviewRoom/>}/>
        <Route path="/cv-compatability" element={<CVCompatability/>}/>
        <Route path="/cv-writing-guide" element={<CVWritingGuide/>}/>
        <Route path="/interview-guide" element={<InterviewGuide/>}/>
        <Route path="/compatibility-results" element={<CompatibilityResults/>}/>
        <Route path="/contact" element={<Contact/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Registration/>}/>
        <Route path="/verify-otp" element={<VerifyOtp/>}/>
        <Route path="/forget-password" element={<EnterOTP/>}/>
        <Route path="/profile" element={<UserProfile/>}/>
        <Route path="/mentors" element={<MentorSearch />}/>
        <Route path="/pricing" element={<Pricing />}/>
        <Route path="/privacy-policy" element={<PrivacyPolicy />}/>
        <Route path="/refund-policy" element={<RefundPolicy />}/>
        <Route path="/user-conditions" element={<UserConditions />}/>
        <Route path="/affiliate-policy" element={<AffiliatePolicy />}/>
        <Route path="/ai-questions" element={<AIQuestions />}/>
        <Route path="/real-time-feedback" element={<RealTimeFeedback />}/>
        <Route path="/secure-private" element={<SecurePrivate />}/>
        {/* <Route path="/admin" element={<RequireAdmin><AdminPanel /></RequireAdmin>} /> */}
      </Routes>
      
      <Footer/>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <ScrollToTop />
        <AppContent />
      </Router>
    </ThemeProvider>
  );
}

export default App;