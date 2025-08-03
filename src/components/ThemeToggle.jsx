import React from 'react';
import { useTheme } from './ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`
        relative w-16 h-8 rounded-full p-1 transition-all duration-500 ease-in-out transform hover:scale-110 shadow-lg
        ${theme === 'dark' 
          ? 'bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-800 shadow-purple-500/30' 
          : 'bg-gradient-to-r from-yellow-400 via-orange-400 to-red-500 shadow-orange-400/30'
        }
        focus:outline-none focus:ring-2 focus:ring-offset-2 
        ${theme === 'dark' ? 'focus:ring-purple-500' : 'focus:ring-orange-500'}
        border border-white/20 backdrop-blur-sm
      `}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      <div className={`
        flex items-center justify-center w-6 h-6 rounded-full transition-all duration-500 ease-in-out transform
        ${theme === 'dark' 
          ? 'translate-x-8 bg-gradient-to-br from-slate-800 to-slate-900 shadow-xl border border-purple-400/30' 
          : 'translate-x-0 bg-gradient-to-br from-white to-yellow-50 shadow-xl border border-orange-300/50'
        }
      `}>
        {theme === 'dark' ? (
          <svg className="w-4 h-4 text-purple-300" fill="currentColor" viewBox="0 0 20 20">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
          </svg>
        )}
      </div>
    </button>
  );
};

export default ThemeToggle;