import { Users, Clock, Award, CheckCircle } from 'lucide-react';
import { useTheme } from './ThemeContext';

const HeroStatsSection = () => {
  const { theme } = useTheme();
  
  return (
    <section className={`py-8 xs:py-10 sm:py-12 lg:py-16 backdrop-blur-lg relative overflow-hidden ${
      theme === 'dark' 
        ? 'bg-gray-900/50' 
        : 'bg-white/70'
    }`}>
      {/* Decorative background */}
      <div className={`absolute inset-0 ${
        theme === 'dark'
          ? 'bg-gradient-to-r from-purple-900/20 to-cyan-900/20'
          : 'bg-gradient-to-r from-[#F5F8FC]/50 to-[#E6F2FF]/50'
      }`}></div>
      <div className={`absolute top-0 left-0 w-48 h-48 xs:w-56 xs:h-56 sm:w-64 sm:h-64 rounded-full blur-3xl ${
        theme === 'dark' ? 'bg-purple-600/10' : 'bg-[#007BFF]/5'
      }`}></div>
      <div className={`absolute bottom-0 right-0 w-48 h-48 xs:w-56 xs:h-56 sm:w-64 sm:h-64 rounded-full blur-3xl ${
        theme === 'dark' ? 'bg-cyan-600/10' : 'bg-[#003366]/5'
      }`}></div>
      
      <div className="relative max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 xs:gap-5 sm:gap-6 lg:gap-8">
          <div className="text-center group">
            <div className={`flex items-center justify-center mb-2 xs:mb-3 sm:mb-4 w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 rounded-xl xs:rounded-2xl mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-purple-600 to-purple-700'
                : 'bg-gradient-to-r from-[#007BFF] to-[#0066CC]'
            }`}>
              <Users className="h-4 w-4 xs:h-5 xs:w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-white" />
            </div>
            <div className={`text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-clip-text text-transparent mb-1 sm:mb-2 group-hover:scale-105 transition-transform duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-purple-400 to-cyan-400'
                : 'bg-gradient-to-r from-[#003366] to-[#007BFF]'
            }`}>1K+</div>
            <div className={`text-xs xs:text-sm sm:text-base font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-[#4F4F4F]'
            }`}>Users Trained</div>
          </div>
          <div className="text-center group">
            <div className={`flex items-center justify-center mb-2 xs:mb-3 sm:mb-4 w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 rounded-xl xs:rounded-2xl mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-600'
                : 'bg-gradient-to-r from-green-500 to-green-600'
            }`}>
              <Clock className="h-4 w-4 xs:h-5 xs:w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-white" />
            </div>
            <div className={`text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-clip-text text-transparent mb-1 sm:mb-2 group-hover:scale-105 transition-transform duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-purple-400 to-cyan-400'
                : 'bg-gradient-to-r from-[#003366] to-[#007BFF]'
            }`}>3K+</div>
            <div className={`text-xs xs:text-sm sm:text-base font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-[#4F4F4F]'
            }`}>Practice Sessions</div>
          </div>
          <div className="text-center group">
            <div className={`flex items-center justify-center mb-2 xs:mb-3 sm:mb-4 w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 rounded-xl xs:rounded-2xl mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                : 'bg-gradient-to-r from-yellow-500 to-orange-600'
            }`}>
              <Award className="h-4 w-4 xs:h-5 xs:w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-white" />
            </div>
            <div className={`text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-clip-text text-transparent mb-1 sm:mb-2 group-hover:scale-105 transition-transform duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-purple-400 to-cyan-400'
                : 'bg-gradient-to-r from-[#003366] to-[#007BFF]'
            }`}>87%</div>
            <div className={`text-xs xs:text-sm sm:text-base font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-[#4F4F4F]'
            }`}>Success Rate</div>
          </div>
          <div className="text-center group">
            <div className={`flex items-center justify-center mb-2 xs:mb-3 sm:mb-4 w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 rounded-xl xs:rounded-2xl mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-purple-600 to-cyan-600'
                : 'bg-gradient-to-r from-[#003366] to-[#007BFF]'
            }`}>
              <CheckCircle className="h-4 w-4 xs:h-5 xs:w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-white" />
            </div>
            <div className={`text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-clip-text text-transparent mb-1 sm:mb-2 group-hover:scale-105 transition-transform duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-purple-400 to-cyan-400'
                : 'bg-gradient-to-r from-[#003366] to-[#007BFF]'
            }`}>4/5</div>
            <div className={`text-xs xs:text-sm sm:text-base font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-[#4F4F4F]'
            }`}>User Rating</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroStatsSection; 