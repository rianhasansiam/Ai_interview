import { Star } from 'lucide-react';
import { useTheme } from './ThemeContext';

const HeroPreviewSection = () => {
  const { theme } = useTheme();
  
  return (
    <section className="py-12 sm:py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12 md:mb-16">
          <h2 className={`text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Experience the Future of Interview Preparation
          </h2>
          <p className={`text-base sm:text-lg md:text-xl max-w-2xl mx-auto px-4 sm:px-0 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            See how our AI interviewer creates a realistic interview environment
          </p>
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-0">
          <div className={`rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl p-4 sm:p-6 md:p-8 border ${
            theme === 'dark'
              ? 'bg-gray-900/50 border-purple-600/30'
              : 'bg-white border-gray-100'
          }`}>
            <div className="space-y-4 sm:space-y-6">
              {/* Mock Interview Header */}
              <div className={`flex items-center justify-between pb-4 sm:pb-6 border-b ${
                theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
              }`}>
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center ${
                    theme === 'dark' ? 'bg-purple-900/50' : 'bg-blue-100'
                  }`}>
                    <img src='https://i.ibb.co/NgqZL5Rz/interviwai-removebg-preview.png' className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                  </div>
                  <div>
                    <div className={`font-semibold text-sm sm:text-base ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>AI Interviewer</div>
                    <div className="text-xs sm:text-sm text-green-500 flex items-center space-x-1">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span>Active</span>
                    </div>
                  </div>
                </div>
                <div className={`text-xs sm:text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>Interview Progress: 3/10</div>
              </div>
              {/* Mock Conversation */}
              <div className="space-y-3 sm:space-y-4">
                <div className={`rounded-xl sm:rounded-2xl p-4 sm:p-6 border-l-4 ${
                  theme === 'dark'
                    ? 'bg-purple-900/30 border-purple-500'
                    : 'bg-blue-50 border-blue-500'
                }`}>
                  <p className={`text-sm sm:text-base font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-800'
                  }`}>
                    "Tell me about a challenging project you worked on and how you overcame the obstacles."
                  </p>
                </div>
                <div className={`rounded-xl sm:rounded-2xl p-4 sm:p-6 ml-4 sm:ml-8 border-l-4 ${
                  theme === 'dark'
                    ? 'bg-gray-800/50 border-gray-600'
                    : 'bg-gray-50 border-gray-300'
                }`}>
                  <p className={`text-sm sm:text-base ${
                    theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                  }`}>
                    "In my previous role, I led a team to develop a new feature under tight deadline. 
                    We faced several technical challenges, but through effective communication and 
                    strategic problem-solving..."
                  </p>
                </div>
              </div>
              {/* Mock Feedback */}
              <div className={`rounded-xl sm:rounded-2xl p-4 sm:p-6 border ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-cyan-900/30 to-purple-900/30 border-cyan-600/30'
                  : 'bg-gradient-to-r from-green-50 to-blue-50 border-green-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <Star className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />
                    <span className={`font-semibold text-sm sm:text-base ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>Live Feedback</span>
                  </div>
                  <div className={`text-xl sm:text-2xl font-bold ${
                    theme === 'dark' ? 'text-cyan-400' : 'text-blue-600'
                  }`}>8.5/10</div>
                </div>
                <div className={`mt-2 sm:mt-3 text-xs sm:text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  Excellent structure and specific examples. Consider adding more quantifiable results.
                </div>
              </div>
            </div>
          </div>
          {/* Floating Elements */}
          <div className={`absolute -top-4 sm:-top-6 -right-4 sm:-right-6 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold shadow-lg ${
            theme === 'dark' ? 'bg-cyan-500' : 'bg-green-500'
          }`}>
            Real-time Scoring
          </div>
          <div className={`absolute -bottom-4 sm:-bottom-6 -left-4 sm:-left-6 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold shadow-lg ${
            theme === 'dark' ? 'bg-purple-600' : 'bg-blue-600'
          }`}>
            AI Powered
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroPreviewSection; 