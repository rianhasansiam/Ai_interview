import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const VerifyOtp = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // Try to get userId from location state or query param
  const userId = location.state?.userId || new URLSearchParams(window.location.search).get('userId');
  const [otp, setOtp] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpError, setOtpError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!userId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-900">
        <div className="bg-white/10 border border-white/20 rounded-xl p-8 shadow-xl max-w-md w-full text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Invalid Access</h2>
          <p>User ID not found. Please register again.</p>
        </div>
      </div>
    );
  }

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setOtpError('');
    setOtpMessage('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, otp })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'OTP verification failed');
      setSuccess('Your email is verified! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setOtpError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtpError('');
    setOtpMessage('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to resend OTP');
      setOtpMessage('A new OTP has been sent to your email.');
    } catch (err) {
      setOtpError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-900">
      <div className="bg-white/10 border border-white/20 rounded-xl p-8 shadow-xl max-w-md w-full text-white">
        <h2 className="text-3xl font-bold text-center mb-4">Verify Your Email</h2>
        <p className="text-center text-white/80 mb-6">Enter the OTP sent to your email to verify your account.</p>
        <form onSubmit={handleOtpSubmit} className="space-y-4">
          <input
            type="text"
            value={otp}
            onChange={e => setOtp(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-white/70 text-white text-lg tracking-widest text-center font-mono"
            placeholder="Enter 6-digit OTP"
            maxLength={6}
            required
            autoFocus
            disabled={loading}
          />
          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition-colors duration-300 text-lg disabled:opacity-60"
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>
        <button
          type="button"
          onClick={handleResendOtp}
          className="w-full mt-3 bg-blue-500 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors duration-300 text-base disabled:opacity-60"
          disabled={loading}
        >
          {loading ? 'Resending...' : 'Resend OTP'}
        </button>
        {otpMessage && <div className="text-green-400 text-sm mt-4 text-center">{otpMessage}</div>}
        {otpError && <div className="text-red-400 text-sm mt-4 text-center">{otpError}</div>}
        {success && <div className="text-green-400 text-base mt-4 text-center font-semibold">{success}</div>}
      </div>
    </div>
  );
};

export default VerifyOtp; 