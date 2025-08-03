import { Play, CheckCircle, Users, Clock, Award, Brain, ArrowRight, Star, Zap, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from './ThemeContext';
import HeroHeading from './HeroHeading';
import HeroCTAButtons from './HeroCTAButtons';
import HeroFeaturesGrid from './HeroFeaturesGrid';
import HeroStatsSection from './HeroStatsSection';
import HeroPreviewSection from './HeroPreviewSection';

const Hero = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  const handleStartInterview = () => {
    const sessionCode = sessionStorage.getItem('sessionCode');
    if (!sessionCode) {
      navigate('/login');
    } else {
      navigate('/interview-setup');
    }
  };

  const handleInterviewTask = () => {
    const sessionCode = sessionStorage.getItem('sessionCode');
    if (!sessionCode) {
      navigate('/login');
    } else {
      navigate('/interview-task');
    }
  }
  const handlecvcompatability=()=>{
    navigate('/cv-compatability')
  }

  return (
    <div className={`min-h-screen relative overflow-hidden ${
      theme === 'dark' 
        ? 'bg-transparent' 
        : 'bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50'
    }`}>
      {/* Decorative background elements */}
      {theme === 'light' && (
        <>
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-96 h-96 bg-gradient-to-r from-blue-600/5 to-purple-400/5 rounded-full blur-3xl"></div>
        </>
      )}
      
      {theme === 'dark' && (
        <>
          <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-96 h-96 bg-gradient-to-r from-purple-500/5 to-cyan-500/5 rounded-full blur-3xl"></div>
        </>
      )}
      
      {/* Hero Section */}
      <section className="relative pt-8 xs:pt-10 sm:pt-12 md:pt-16 lg:pt-20 pb-6 xs:pb-8 sm:pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 xs:space-y-6 sm:space-y-8">
            <HeroHeading />

            <HeroCTAButtons 
              handlecvcompatability={handlecvcompatability}
              handleStartInterview={handleStartInterview}
              handleInterviewTask={handleInterviewTask}
            />

            <HeroFeaturesGrid />
          </div>
        </div>
      </section>

      <HeroStatsSection />

      <HeroPreviewSection />
    </div>
  );
};

export default Hero;