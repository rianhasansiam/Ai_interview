import { Zap } from 'lucide-react';
import { useTheme } from './ThemeContext';

const HeroHeading = () => {
  const { theme } = useTheme();
  
  return (
    <div className="space-y-3 xs:space-y-4 sm:space-y-6">
      <div className={`inline-flex items-center px-2.5 xs:px-3 sm:px-4 py-1 xs:py-1.5 sm:py-2 border rounded-full text-xs xs:text-sm font-medium shadow-lg ${
        theme === 'dark' 
          ? 'welcome-box border-[#4824b48b] text-white backdrop-blur-md' 
          : 'bg-gradient-to-r from-[#F5F8FC] to-[#E6F2FF] border-[#007BFF]/20 text-[#003366]'
      }`}>
        <Zap className={`h-3 w-3 xs:h-3.5 xs:w-3.5 sm:h-4 sm:w-4 mr-1 xs:mr-1.5 sm:mr-2 ${
          theme === 'dark' ? 'text-purple-400' : 'text-[#007BFF]'
        }`} />
        <span className={theme === 'dark' ? 'welcome-text' : ''}>
          AI-Powered Interview Practice
        </span>
      </div>
      <h1 className={`text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight ${
        theme === 'dark' ? 'text-gray-100' : 'text-[#1F1F1F]'
      }`}>
        {theme === 'dark' ? (
          <>
            <span className="text-white">Providing</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 mt-1 xs:mt-1.5 sm:mt-2 font-extrabold">
              The Best Experience
            </span>
            <span className="text-gray-200">In Interview Preparation</span>
          </>
        ) : (
          <>
            <span className="text-gray-800">From Practice to Placement</span>
            <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 bg-clip-text text-transparent mt-1 xs:mt-1.5 sm:mt-2 font-extrabold">
              Your Interview Journey Starts Here.
            </span>
          </>
        )}
      </h1>
      <p className={`text-sm xs:text-mobile-base sm:text-lg md:text-xl max-w-3xl mx-auto leading-relaxed px-2 xs:px-4 sm:px-0 font-medium ${
        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
      }`}>
        {theme === 'dark' 
          ? 'Master your interview skills with AI-powered practice sessions, get personalized feedback, and boost your confidence to land your dream job.'
          : 'Practice with our advanced AI interviewer, receive real-time feedback, and boost your confidence before the big day.'
        }
      </p>
    </div>
  );
};

export default HeroHeading; 