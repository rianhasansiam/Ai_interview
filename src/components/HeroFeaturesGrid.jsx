import { Star, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from './ThemeContext';

const HeroFeaturesGrid = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 xs:gap-4 sm:gap-6 lg:gap-8 mt-8 xs:mt-10 sm:mt-12 lg:mt-16 px-3 xs:px-4 sm:px-0">
      <div 
        onClick={() => navigate('/ai-questions')} 
        className={`cursor-pointer backdrop-blur-lg rounded-lg xs:rounded-xl sm:rounded-2xl p-4 xs:p-5 sm:p-6 lg:p-8 shadow-xl hover:shadow-2xl transition-all duration-500 border transform hover:-translate-y-2 group ${
          theme === 'dark'
            ? 'bg-gray-900/50 border-purple-600/20 hover:ring-2 hover:ring-purple-500'
            : 'bg-white/90 border-[#007BFF]/20 hover:ring-2 hover:ring-[#007BFF]'
        }`}
      >
        <div className={theme === 'dark'
          ? 'w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 rounded-lg xs:rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 xs:mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg'
          : 'w-14 h-12 xs:w-16 xs:h-14 sm:w-20 sm:h-16 rounded-lg xs:rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 xs:mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg'
        }>
          <img src={theme === 'dark' ? 'https://i.ibb.co/bMTGnrnq/new.png' : 'https://i.ibb.co/NgqZL5Rz/interviwai-removebg-preview.png'} className="w-full text-white object-fill" />
        </div>
        <h3 className={`text-base xs:text-lg sm:text-xl font-semibold mb-1.5 xs:mb-2 sm:mb-3 transition-colors duration-300 ${
          theme === 'dark'
            ? 'text-white group-hover:text-purple-400'
            : 'text-[#1F1F1F] group-hover:text-[#007BFF]'
        }`}>AI-Powered Questions</h3>
        <p className={`text-xs xs:text-sm sm:text-base transition-colors duration-300 ${
          theme === 'dark'
            ? 'text-gray-300 group-hover:text-white'
            : 'text-[#4F4F4F] group-hover:text-[#1F1F1F]'
        }`}>Based on your CV and job requirements</p>
      </div>

      <div 
        onClick={() => navigate('/real-time-feedback')} 
        className={`cursor-pointer backdrop-blur-lg rounded-lg xs:rounded-xl sm:rounded-2xl p-4 xs:p-5 sm:p-6 lg:p-8 shadow-xl hover:shadow-2xl transition-all duration-500 border transform hover:-translate-y-2 group ${
          theme === 'dark'
            ? 'bg-gray-900/50 border-cyan-400/20 hover:ring-2 hover:ring-cyan-500'
            : 'bg-white/90 border-green-400/20 hover:ring-2 hover:ring-green-500'
        }`}
      >
        <div className={`w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 rounded-lg xs:rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 xs:mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-cyan-500 to-cyan-600'
            : 'bg-gradient-to-r from-green-500 to-green-600'
        }`}>
          <Star className="h-5 w-5 xs:h-6 xs:w-6 sm:h-8 sm:w-8 text-white" />
        </div>
        <h3 className={`text-base xs:text-lg sm:text-xl font-semibold mb-1.5 xs:mb-2 sm:mb-3 transition-colors duration-300 ${
          theme === 'dark'
            ? 'text-white group-hover:text-cyan-400'
            : 'text-[#1F1F1F] group-hover:text-green-600'
        }`}>Real-time Feedback</h3>
        <p className={`text-xs xs:text-sm sm:text-base transition-colors duration-300 ${
          theme === 'dark'
            ? 'text-gray-300 group-hover:text-white'
            : 'text-[#4F4F4F] group-hover:text-[#1F1F1F]'
        }`}>Instant scoring and detailed feedback on your interview performance</p>
      </div>
      
      <div 
        onClick={() => navigate('/secure-private')} 
        className={`cursor-pointer backdrop-blur-lg rounded-lg xs:rounded-xl sm:rounded-2xl p-4 xs:p-5 sm:p-6 lg:p-8 shadow-xl hover:shadow-2xl transition-all duration-500 border transform hover:-translate-y-2 group ${
          theme === 'dark'
            ? 'bg-gray-900/50 border-purple-400/20 hover:ring-2 hover:ring-purple-600'
            : 'bg-white/90 border-[#003366]/20 hover:ring-2 hover:ring-[#003366]'
        }`}
      >
        <div className={`w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 rounded-lg xs:rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 xs:mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-purple-600 to-purple-700'
            : 'bg-gradient-to-r from-[#003366] to-[#007BFF]'
        }`}>
          <Shield className="h-5 w-5 xs:h-6 xs:w-6 sm:h-8 sm:w-8 text-white" />
        </div>
        <h3 className={`text-base xs:text-lg sm:text-xl font-semibold mb-1.5 xs:mb-2 sm:mb-3 transition-colors duration-300 ${
          theme === 'dark'
            ? 'text-white group-hover:text-purple-400'
            : 'text-[#1F1F1F] group-hover:text-[#003366]'
        }`}>Secure & Private</h3>
        <p className={`text-xs xs:text-sm sm:text-base transition-colors duration-300 ${
          theme === 'dark'
            ? 'text-gray-300 group-hover:text-white'
            : 'text-[#4F4F4F] group-hover:text-[#1F1F1F]'
        }`}>Your data is encrypted and secure. Practice with complete confidence</p>
      </div>
    </div>
  );
};

export default HeroFeaturesGrid; 