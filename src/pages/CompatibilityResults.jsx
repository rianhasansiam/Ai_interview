import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, AlertCircle, Star, TrendingUp, Target, Clipboard } from 'lucide-react';
import TypewriterText from '../components/TypewriterText';
import { useTheme } from '../components/ThemeContext';

const CompatibilityResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const results = location.state?.results;

  // If no results data, redirect back
  if (!results) {
    navigate('/cv-compatability');
    return null;
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#030203]' : 'bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50'} py-6 md:py-12`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <button
            onClick={() => navigate('/cv-compatability')}
            className={`flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'} transition-colors mb-4 md:mb-6`}
          >
            <ArrowLeft className="h-4 w-4 md:h-5 md:w-5" />
            <span className="text-sm md:text-base">Back to CV Analysis</span>
          </button>
          
          <h1 className={`text-2xl md:text-3xl lg:text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mb-2 md:mb-4`}>
            CV Compatibility Analysis Results
          </h1>
          <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} text-sm md:text-base`}>
            Here's your detailed compatibility analysis based on your CV and the job description.
          </p>
        </div>

        {/* Overall Score */}
        {/* <div className={`rounded-xl md:rounded-2xl p-4 md:p-6 mb-6 md:mb-8 border-2 ${getScoreBg(results.overallScore)}`}>
          <div className="flex flex-col sm:flex-row items-center justify-between">
            <div className="text-center sm:text-left mb-4 sm:mb-0">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-2">Overall Compatibility Score</h2>
              <div className="flex items-center justify-center sm:justify-start space-x-2">
                <span className={`text-3xl md:text-4xl font-bold ${getScoreColor(results.overallScore)}`}>
                  {results.overallScore}%
                </span>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 md:h-5 md:w-5 ${
                        i < Math.floor(results.overallScore / 20) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="text-center">
              <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center ${getScoreBg(results.overallScore)}`}>
                {results.overallScore >= 80 ? (
                  <CheckCircle className="h-8 w-8 md:h-10 md:w-10 text-green-600" />
                ) : results.overallScore >= 60 ? (
                  <AlertCircle className="h-8 w-8 md:h-10 md:w-10 text-yellow-600" />
                ) : (
                  <XCircle className="h-8 w-8 md:h-10 md:w-10 text-red-600" />
                )}
              </div>
            </div>
          </div>
        </div> */}

        {/* Detailed Analysis */}
        <div className="grid gap-4 md:gap-6 mb-6 md:mb-8">
          {/* Skills Match */}
          {/* <div className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border border-gray-200">
            <div className="flex items-center space-x-2 md:space-x-3 mb-3 md:mb-4">
              <Target className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
              <h3 className="text-lg md:text-xl font-semibold text-gray-900">Skills Match</h3>
            </div>
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm md:text-base text-gray-600">Technical Skills</span>
                <span className={`font-semibold ${getScoreColor(results.skillsMatch?.technical || 0)}`}>
                  {results.skillsMatch?.technical || 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm md:text-base text-gray-600">Soft Skills</span>
                <span className={`font-semibold ${getScoreColor(results.skillsMatch?.soft || 0)}`}>
                  {results.skillsMatch?.soft || 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm md:text-base text-gray-600">Experience Level</span>
                <span className={`font-semibold ${getScoreColor(results.skillsMatch?.experience || 0)}`}>
                  {results.skillsMatch?.experience || 0}%
                </span>
              </div>
            </div>
          </div> */}

        </div>

        {/* Strong Matches and Improvement Recommendations */}
        <div className="grid md:grid-cols-1 gap-6 md:gap-8 mb-6 md:mb-8">
          {/* Strong Matches */}
         

          {/* Improvement Recommendations */}
          <div className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700' : 'bg-white border-gray-200'} rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border`}>
            <div className="flex items-center space-x-2 md:space-x-3 mb-3 md:mb-4">
              <div className={`w-8 h-8 ${theme === 'dark' ? 'bg-purple-900/50' : 'bg-purple-100'} rounded-lg flex items-center justify-center`}>
                <TrendingUp className="w-4 h-4 text-purple-600" />
              </div>
              <h3 className={`text-lg md:text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Improvement Recommendations</h3>
            </div>
            <div className="space-y-3 md:space-y-4">
              {results.recommendations && results.recommendations.length > 0 && (
                <ol className={`list-decimal pl-5 ${theme === 'dark' ? 'text-purple-300' : 'text-purple-800'}`}>
                  {results.recommendations[0]
                    .split(/(?<=[.!?])\s+/)
                    .filter(line => line.trim().length > 0)
                    .map((line, idx) => (
                      <li key={idx} className="mb-2">{line.trim()}</li>
                    ))}
                </ol>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 justify-center">
          <button
            onClick={() => navigate('/cv-compatability')}
            className={`px-6 py-3 ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'} rounded-xl font-medium transition-colors`}
          >
            Analyze Another CV
          </button>
          <button
            onClick={() => navigate('/interview-setup')}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-medium transition-colors shadow-lg"
          >
            Start Interview Practice
          </button>
        </div>
      </div>
    </div>
  );

};

export default CompatibilityResults;