import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../components/ThemeContext';

const EnterOTP = () => {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const handleSendOtp = (e) => {
    e.preventDefault();
    // Simulate OTP sending logic
    console.log('Sending OTP to:', email);
    setOtpSent(true);
    // In a real application, you would make an API call here to send the OTP
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    // Handle OTP verification logic here
    console.log('Verifying OTP:', { email, otp });
    // In a real application, you would make an API call here to verify the OTP
  };

  return (
    <div className={`min-h-[60vh] md:min-h-screen flex items-center justify-center p-4 transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900' 
        : 'bg-gradient-to-br from-blue-900 via-indigo-900 to-blue-900'
    }`}>
      <div className={`backdrop-filter backdrop-blur-lg border rounded-xl p-8 shadow-xl w-full max-w-md transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-gray-800/20 border-gray-600/30 text-gray-100'
          : 'bg-white/10 border-white/20 text-white'
      }`}>
        <h2 className={`text-3xl font-bold text-center mb-6 ${
          theme === 'dark' ? 'text-gray-100' : 'text-white'
        }`}>Enter OTP</h2>
        <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              theme === 'dark' ? 'text-gray-200' : 'text-white'
            }`} htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-colors duration-300 ${
                theme === 'dark'
                  ? 'bg-gray-700/30 border-gray-500/30 focus:ring-blue-400 placeholder-gray-400 text-gray-100'
                  : 'bg-white/20 border-white/30 focus:ring-indigo-300 placeholder-white/70 text-white'
              }`}
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={otpSent}
            />
          </div>
          {!otpSent && (
            <button
              type="submit"
              className={`w-full font-semibold py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-blue-700 to-purple-700 text-gray-100 hover:from-blue-800 hover:to-purple-800'
                  : 'bg-gradient-to-r from-blue-800 to-purple-800 text-white hover:from-blue-900 hover:to-purple-900'
              }`}
            >
              Send OTP
            </button>
          )}
          {otpSent && (
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-white'
                }`} htmlFor="otp">OTP</label>
                <input
                  type="text"
                  id="otp"
                  className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 text-center text-lg tracking-widest transition-colors duration-300 ${
                    theme === 'dark'
                      ? 'bg-gray-700/30 border-gray-500/30 focus:ring-blue-400 placeholder-gray-400 text-gray-100'
                      : 'bg-white/20 border-white/30 focus:ring-indigo-300 placeholder-white/70 text-white'
                  }`}
                  placeholder="_ _ _ _ _ _"
                  maxLength="6"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className={`w-full font-semibold py-2 rounded-lg transition-colors duration-300 ${
                  theme === 'dark'
                    ? 'bg-blue-600 hover:bg-blue-700 text-gray-100'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                Verify OTP
              </button>
            </div>
          )}
        </form>
        <p className={`text-center text-sm mt-4 ${
          theme === 'dark' ? 'text-gray-300' : 'text-white/90'
        }`}>
          Didn't receive OTP? <Link to="#" className={`hover:underline transition-colors duration-300 ${
            theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-indigo-200 hover:text-indigo-100'
          }`}>Resend</Link>
        </p>
        <p className={`text-center text-sm mt-2 ${
          theme === 'dark' ? 'text-gray-300' : 'text-white/90'
        }`}>
          <Link to="/login" className={`hover:underline transition-colors duration-300 ${
            theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-indigo-200 hover:text-indigo-100'
          }`}>Back to Login</Link>
        </p>
      </div>
    </div>
  );
};

export default EnterOTP; 