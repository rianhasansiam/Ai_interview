import { Play, ArrowRight } from 'lucide-react';
import { useTheme } from './ThemeContext';

const HeroCTAButtons = ({ handlecvcompatability, handleStartInterview, handleInterviewTask }) => {
  const { theme } = useTheme();
  
  const buttonClass = theme === 'dark' 
    ? 'w-full group relative overflow-hidden bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-800 hover:from-purple-500 hover:via-purple-600 hover:to-indigo-700 text-white px-4 xs:px-6 sm:px-10 py-2.5 xs:py-3 sm:py-5 rounded-lg xs:rounded-xl sm:rounded-2xl transition-all duration-300 font-bold text-sm xs:text-base sm:text-lg shadow-lg shadow-purple-500/20 hover:shadow-xl hover:shadow-purple-400/30 transform hover:-translate-y-1 hover:scale-[1.02] flex items-center justify-center space-x-1.5 xs:space-x-2 sm:space-x-3 cursor-pointer border border-purple-500/20 hover:border-purple-400/40 drop-shadow-[0_0_8px_rgba(168,85,247,0.2)] hover:drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]'
    : 'w-full group relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-600 text-white px-4 xs:px-6 sm:px-10 py-2.5 xs:py-3 sm:py-5 rounded-lg xs:rounded-xl sm:rounded-2xl transition-all duration-300 font-bold text-sm xs:text-base sm:text-lg shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-400/30 transform hover:-translate-y-1 hover:scale-[1.02] flex items-center justify-center space-x-1.5 xs:space-x-2 sm:space-x-3 cursor-pointer drop-shadow-[0_0_8px_rgba(59,130,246,0.2)] hover:drop-shadow-[0_0_15px_rgba(59,130,246,0.4)]';

  const watchDemoClass = theme === 'dark'
    ? 'w-full relative overflow-hidden bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-4 xs:px-6 sm:px-10 py-2.5 xs:py-3 sm:py-5 rounded-lg xs:rounded-xl sm:rounded-2xl transition-all duration-300 font-semibold text-sm xs:text-base sm:text-lg shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-400/30 transform hover:-translate-y-1 hover:scale-[1.02] border border-cyan-500/20 hover:border-cyan-400/40 drop-shadow-[0_0_6px_rgba(34,211,238,0.2)] hover:drop-shadow-[0_0_12px_rgba(34,211,238,0.4)]'
    : 'w-full relative overflow-hidden bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 xs:px-6 sm:px-10 py-2.5 xs:py-3 sm:py-5 rounded-lg xs:rounded-xl sm:rounded-2xl transition-all duration-300 font-semibold text-sm xs:text-base sm:text-lg shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-400/30 transform hover:-translate-y-1 hover:scale-[1.02] drop-shadow-[0_0_6px_rgba(16,185,129,0.2)] hover:drop-shadow-[0_0_12px_rgba(16,185,129,0.4)]';

  return (
    <>
      <div className="flex flex-col gap-2.5 xs:gap-3 sm:gap-4 justify-center items-center px-3 xs:px-4 sm:px-0">
        <button 
          onClick={handlecvcompatability}
          className={buttonClass}
        >
          <Play className="h-4 w-4 xs:h-5 xs:w-5 sm:h-6 sm:w-6 group-hover:scale-110 transition-transform" />
          <span className="text-xs xs:text-sm sm:text-base">Check Your CV Compatibility</span>
          <ArrowRight className="h-3.5 w-3.5 xs:h-4 xs:w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
      <div className="flex flex-col gap-2.5 xs:gap-3 sm:gap-4 justify-center items-center px-3 xs:px-4 sm:px-0 mt-3 xs:mt-4">
        <button 
          onClick={handleStartInterview}
          className={buttonClass}
        >
          <Play className="h-4 w-4 xs:h-5 xs:w-5 sm:h-6 sm:w-6 group-hover:scale-110 transition-transform" />
          <span className="text-xs xs:text-sm sm:text-base">Start Your Interview</span>
          <ArrowRight className="h-3.5 w-3.5 xs:h-4 xs:w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />
        </button>
        <button 
          onClick={handleInterviewTask}
          className={buttonClass}
        >
          <Play className="h-4 w-4 xs:h-5 xs:w-5 sm:h-6 sm:w-6 group-hover:scale-110 transition-transform" />
          <span className="text-xs xs:text-sm sm:text-base">Start Written Test</span>
          <ArrowRight className="h-3.5 w-3.5 xs:h-4 xs:w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
      <div className="flex flex-col gap-2.5 xs:gap-3 sm:gap-4 justify-center items-center px-3 xs:px-4 sm:px-0 mt-3 xs:mt-4">
        <div className="relative group">
          <button className={watchDemoClass}>
            <span className="text-xs xs:text-sm sm:text-base">Watch Demo</span>
          </button>
          <div className={`absolute left-0 top-1/2 transform -translate-x-full -translate-y-1/2 -ml-3 px-3 py-1 text-xs font-medium text-white rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none ${
            theme === 'dark' ? 'bg-purple-600' : 'bg-gray-900'
          }`}>
            Coming Soon
          </div>
        </div>
      </div>
    </>
  );
};

export default HeroCTAButtons;