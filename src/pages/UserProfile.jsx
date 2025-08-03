import { User, Mail, Phone, MapPin, Building, CreditCard, Calendar, Edit2, Award, Clock, ChevronDown, Share2, Copy, Users, Gift, ExternalLink, MessageCircle, Send, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTheme } from '../components/ThemeContext';
import { API_BASE_URL, refreshSessionCode, updateUserProfile, startSessionRefresh, stopSessionRefresh } from '../config';

const UserProfile = () => {
  const { theme } = useTheme();
  const [copied, setCopied] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editValues, setEditValues] = useState({ institute: '', phone_number: '', address: '' });
  const [saving, setSaving] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportData, setReportData] = useState({
    category: '',
    subject: '',
    description: ''
  });
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportStatus, setReportStatus] = useState('');

  const fetchUserData = async (sessionCode) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/user?email=me`, {
        headers: { 'X-Session-Code': sessionCode },
        credentials: 'include'
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          try {
            await refreshSessionCode();
            const newSessionCode = sessionStorage.getItem('sessionCode');
            if (newSessionCode) {
              const retryResponse = await fetch(`${API_BASE_URL}/auth/user?email=me`, {
                headers: { 'X-Session-Code': newSessionCode },
                credentials: 'include'
              });
              
              if (retryResponse.ok) {
                const data = await retryResponse.json();
                if (data && data.user) {
                  setUserData(data.user);
                } else {
                  setError('Failed to load user data.');
                }
                setLoading(false);
                return;
              }
            }
          } catch (refreshError) {
            console.error('Failed to refresh session:', refreshError);
          }
        }
        sessionStorage.removeItem('sessionCode');
        sessionStorage.removeItem('djangoToken');
        setError('Session expired. Please log in again.');
        setLoading(false);
        return;
      }
      
      const data = await response.json();
      if (data && data.user) {
        setUserData(data.user);
      } else {
        setError('Failed to load user data.');
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching user data:', error);
      setError('Failed to load user data.');
      setLoading(false);
    }
  };

  useEffect(() => {
    const sessionCode = sessionStorage.getItem('sessionCode');
    if (!sessionCode) {
      setError('You are not logged in.');
      setLoading(false);
      return;
    }
    fetchUserData(sessionCode);
    
    startSessionRefresh();
    
    return () => {
      stopSessionRefresh();
    };
  }, []);

  useEffect(() => {
    if (userData) {
      setEditValues({
        institute: userData.institute || '',
        phone_number: userData.phone_number || '',
        address: userData.address || '',
      });
    }
  }, [userData]);

  const handleEditClick = () => {
    setEditMode(true);
  };

  const handleEditChange = (e) => {
    setEditValues({ ...editValues, [e.target.name]: e.target.value });
  };

  const handleEditCancel = () => {
    setEditMode(false);
    setEditValues({
      institute: userData.institute || '',
      phone_number: userData.phone_number || '',
      address: userData.address || '',
    });
  };

  const handleEditSave = async () => {
    setSaving(true);
    setError('');
    
    try {
      const result = await updateUserProfile({
        institute: editValues.institute,
        phone_number: editValues.phone_number,
        address: editValues.address,
      });
      
      if (result && result.user) {
        setUserData(result.user);
        setEditMode(false);
      } else {
        setError('Failed to update profile.');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(userData.referralCode ? `${userData.referralCode}` : '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error('Failed to copy');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join Your Interview',
          text: `Join me on Your Interview and get started with AI-powered interview practice! Use my referral link: https://intervia.com/${userData.referralCode}`,
          url: `https://yourinterview.net/${userData.referralCode}`,
        });
      } catch {
        console.error('Error sharing');
      }
    } else {
      handleCopyLink();
    }
  };

  const handleReportChange = (e) => {
    setReportData({ ...reportData, [e.target.name]: e.target.value });
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setReportSubmitting(true);
    setReportStatus('Submitting...');

    try {
      // Simulate API call for report submission
      await new Promise(resolve => setTimeout(resolve, 2000));
      setReportStatus('Report submitted successfully! We will review your feedback.');
      setReportData({ category: '', subject: '', description: '' });
      setTimeout(() => {
        setShowReportModal(false);
        setReportStatus('');
      }, 3000);
    } catch (error) {
      console.error('Error submitting report:', error);
      setReportStatus('Failed to submit report. Please try again.');
    } finally {
      setReportSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        theme === 'dark' ? 'bg-[#030203]' : 'bg-[#F5F8FC]'
      }`}>
        <div className="animate-pulse flex flex-col items-center">
          <div className={`h-12 w-12 rounded-full mb-4 ${
            theme === 'dark' ? 'bg-purple-600' : 'bg-[#003366]'
          }`}></div>
          <div className={`h-4 rounded w-32 ${
            theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'
          }`}></div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        theme === 'dark' ? 'bg-[#030203]' : 'bg-[#F5F8FC]'
      }`}>
        <div className={`p-6 rounded-lg shadow-md max-w-md w-full text-center ${
          theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white'
        }`}>
          <div className={`mb-4 ${
            theme === 'dark' ? 'text-red-400' : 'text-red-500'
          }`}>{error}</div>
          <a href="/login" className={`hover:underline ${
            theme === 'dark' ? 'text-purple-400' : 'text-[#003366]'
          }`}>Return to login</a>
        </div>
      </div>
    );
  }
  
  if (!userData) {
    return null;
  }

  return (
    <div className={`min-h-screen ${
      theme === 'dark' ? 'bg-[#030203]' : 'bg-[#F5F8FC]'
    }`}>
      {/* Header Banner */}
      <div className={`relative h-48 md:h-64 lg:h-80 overflow-hidden ${
        theme === 'dark' 
          ? 'bg-gradient-to-r from-purple-900 to-cyan-900' 
          : 'bg-gradient-to-r from-[#003366] to-[#004080]'
      }`}>
        <div className="absolute inset-0 bg-black bg-opacity-10"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        {/* Profile Header Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 lg:pt-16">
          <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 md:space-x-6 lg:space-x-8">
            <div className="relative">
              <img
                src={userData.profile_picture || 'https://ui-avatars.com/api/?name=User'}
                alt="Profile"
                className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-full border-4 border-white shadow-2xl object-cover object-top"
              />
              <div className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 bg-green-500 rounded-full border-2 sm:border-3 md:border-4 border-white flex items-center justify-center">
                <i className="fas fa-check text-white text-xs"></i>
              </div>
            </div>
            <div className="text-white text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1 sm:mb-2">
                {userData.first_name} {userData.last_name}
              </h1>
              <p className={`text-sm sm:text-base md:text-lg lg:text-xl mb-2 sm:mb-3 md:mb-4 truncate max-w-xs sm:max-w-none ${
                theme === 'dark' ? 'text-cyan-200' : 'text-blue-100'
              }`}>
                {userData.email}
              </p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-2 sm:gap-3 md:gap-4">
                <div className={`backdrop-blur-sm rounded-full px-3 py-1 sm:px-4 sm:py-2 flex items-center space-x-1 sm:space-x-2 ${
                  theme === 'dark' ? 'bg-purple-500/20' : 'bg-white/20'
                }`}>
                  <Award className={`w-3 h-3 sm:w-4 sm:h-4 ${
                    theme === 'dark' ? 'text-purple-200' : 'text-blue-200'
                  }`} />
                  <span className="text-xs sm:text-sm font-medium">
                    {userData.totalInterview || 0} Interviews
                  </span>
                </div>
                <div className={`backdrop-blur-sm rounded-full px-3 py-1 sm:px-4 sm:py-2 flex items-center space-x-1 sm:space-x-2 ${
                  theme === 'dark' ? 'bg-cyan-500/20' : 'bg-white/20'
                }`}>
                  <CreditCard className={`w-3 h-3 sm:w-4 sm:h-4 ${
                    theme === 'dark' ? 'text-cyan-300' : 'text-yellow-300'
                  }`} />
                  <span className="text-xs sm:text-sm font-medium">
                    {userData.credit || 0} Credits
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 md:-mt-20 lg:-mt-24 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6 md:space-y-8">
            {/* Profile Information Card */}
            <div className={`rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 mt-16  md:mt-5 sm:p-6 md:p-8 border ${
              theme === 'dark' 
                ? 'bg-gray-800/50 backdrop-blur-lg border-purple-500/20' 
                : 'bg-white border-[#F0F4FF]'
            }`}>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-4">
                <h2 className={`text-xl sm:text-2xl font-bold flex items-center ${
                  theme === 'dark' ? 'text-gray-200' : 'text-[#1F1F1F]'
                }`}>
                  <User className={`mr-2 sm:mr-3 w-5 h-5 sm:w-6 sm:h-6 ${
                    theme === 'dark' ? 'text-purple-400' : 'text-[#003366]'
                  }`} />
                  Profile Information
                </h2>
                <button
                  onClick={() => setEditMode(!editMode)}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium transition-colors duration-200 rounded-lg flex items-center gap-1 sm:gap-2 self-end sm:self-auto ${
                    theme === 'dark' 
                      ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                      : 'bg-[#003366] hover:bg-[#004080] text-white'
                  }`}
                >
                  <Edit2 className="w-3 h-3 sm:w-4 sm:h-4" />
                  {editMode ? "Save Changes" : "Edit Profile"}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-1 sm:space-y-2">
                  <label className={`text-xs sm:text-sm font-medium flex items-center ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                  }`}>
                    <Building className={`mr-1 sm:mr-2 w-3 h-3 sm:w-4 sm:h-4 ${
                      theme === 'dark' ? 'text-cyan-400' : 'text-blue-500'
                    }`} />
                    Institute
                  </label>
                  {editMode ? (
                    <input
                      type="text"
                      name="institute"
                      value={editValues.institute}
                      onChange={handleEditChange}
                      className={`w-full px-3 py-2 sm:px-4 sm:py-3 border rounded-lg focus:ring-2 focus:border-transparent text-xs sm:text-sm ${
                        theme === 'dark' 
                          ? 'bg-gray-700/50 border-purple-500/30 text-white placeholder-gray-400 focus:ring-purple-500' 
                          : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      disabled={saving}
                    />
                  ) : (
                    <p className={`font-medium px-3 py-2 sm:px-4 sm:py-3 rounded-lg text-xs sm:text-sm ${
                      theme === 'dark' 
                        ? 'text-gray-200 bg-gray-700/30' 
                        : 'text-gray-800 bg-gray-50'
                    }`}>
                      {userData.institute || 'Not specified'}
                    </p>
                  )}
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <label className={`text-xs sm:text-sm font-medium flex items-center ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                  }`}>
                    <Phone className={`mr-1 sm:mr-2 w-3 h-3 sm:w-4 sm:h-4 ${
                      theme === 'dark' ? 'text-green-400' : 'text-green-500'
                    }`} />
                    Phone Number
                  </label>
                  {editMode ? (
                    <input
                      type="text"
                      name="phone_number"
                      value={editValues.phone_number}
                      onChange={handleEditChange}
                      className={`w-full px-3 py-2 sm:px-4 sm:py-3 border rounded-lg focus:ring-2 focus:border-transparent text-xs sm:text-sm ${
                        theme === 'dark' 
                          ? 'bg-gray-700/50 border-purple-500/30 text-white placeholder-gray-400 focus:ring-purple-500' 
                          : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      disabled={saving}
                    />
                  ) : (
                    <p className={`font-medium px-3 py-2 sm:px-4 sm:py-3 rounded-lg text-xs sm:text-sm ${
                      theme === 'dark' 
                        ? 'text-gray-200 bg-gray-700/30' 
                        : 'text-gray-800 bg-gray-50'
                    }`}>
                      {userData.phone_number || 'Not specified'}
                    </p>
                  )}
                </div>
                <div className="md:col-span-2 space-y-1 sm:space-y-2">
                  <label className={`text-xs sm:text-sm font-medium flex items-center ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                  }`}>
                    <MapPin className={`mr-1 sm:mr-2 w-3 h-3 sm:w-4 sm:h-4 ${
                      theme === 'dark' ? 'text-red-400' : 'text-red-500'
                    }`} />
                    Address
                  </label>
                  {editMode ? (
                    <input
                      type="text"
                      name="address"
                      value={editValues.address}
                      onChange={handleEditChange}
                      className={`w-full px-3 py-2 sm:px-4 sm:py-3 border rounded-lg focus:ring-2 focus:border-transparent text-xs sm:text-sm ${
                        theme === 'dark' 
                          ? 'bg-gray-700/50 border-purple-500/30 text-white placeholder-gray-400 focus:ring-purple-500' 
                          : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      disabled={saving}
                    />
                  ) : (
                    <p className={`font-medium px-3 py-2 sm:px-4 sm:py-3 rounded-lg text-xs sm:text-sm ${
                      theme === 'dark' 
                        ? 'text-gray-200 bg-gray-700/30' 
                        : 'text-gray-800 bg-gray-50'
                    }`}>
                      {userData.address || 'Not specified'}
                    </p>
                  )}
                </div>
              </div>
              {editMode && (
                <div className="mt-4 sm:mt-6 flex justify-end">
                  <button
                    onClick={handleEditSave}
                    className={`px-4 py-1.5 sm:px-6 sm:py-2 text-xs sm:text-sm font-medium transition-colors duration-200 rounded-lg flex items-center gap-1 sm:gap-2 ${
                      theme === 'dark' 
                        ? 'bg-green-600 hover:bg-green-700 text-white' 
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                    disabled={saving}
                  >
                    <Edit2 className="w-3 h-3 sm:w-4 sm:h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>

            {/* Payment History */}
            <div className={`rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 sm:p-6 md:p-8 border ${
              theme === 'dark' 
                ? 'bg-gray-800/50 backdrop-blur-lg border-purple-500/20' 
                : 'bg-white border-gray-100'
            }`}>
              <h2 className={`text-xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}>
                <CreditCard className={`mr-2 sm:mr-3 w-5 h-5 sm:w-6 sm:h-6 ${
                  theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                }`} />
                Payment History
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className={`border-b ${
                      theme === 'dark' ? 'border-gray-600' : 'border-gray-200'
                    }`}>
                      <th className={`text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-semibold ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>Date</th>
                      <th className={`text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-semibold ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>Plan</th>
                      <th className={`text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-semibold ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>Credits</th>
                      <th className={`text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-semibold ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>Amount</th>
                      <th className={`text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-semibold ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>Method</th>
                      <th className={`text-left py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-semibold ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(userData.paymentHistory || []).sort((a, b) => new Date(b.date) - new Date(a.date)).map((payment, index) => (
                      <tr
                        key={payment.id || index}
                        className={`border-b transition-colors ${
                          theme === 'dark' 
                            ? 'border-gray-700 hover:bg-gray-700/30' 
                            : 'border-gray-100 hover:bg-gray-50'
                        }`}
                      >
                        <td className={`py-3 px-3 sm:py-4 sm:px-4 text-xs sm:text-sm ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                        }`}>
                          {new Date(payment.date).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-3 sm:py-4 sm:px-4">
                          <span className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium ${
                            theme === 'dark' 
                              ? 'bg-purple-900/50 text-purple-300' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {payment.planName}
                          </span>
                        </td>
                        <td className={`py-3 px-3 sm:py-4 sm:px-4 text-xs sm:text-sm font-medium ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                        }`}>{payment.planCredits}</td>
                        <td className={`py-3 px-3 sm:py-4 sm:px-4 text-xs sm:text-sm font-bold ${
                          theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                        }`}>${payment.planPrice}</td>
                        <td className="py-3 px-3 sm:py-4 sm:px-4">
                          <div className="flex items-center">
                            <CreditCard className={`mr-1 sm:mr-2 w-3 h-3 sm:w-4 sm:h-4 ${
                              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                            }`} />
                            <span className={`text-xs sm:text-sm ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                            }`}>{payment.paymentMethod}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 sm:py-4 sm:px-4">
                          <span
                            className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium ${
                              payment.isVerified
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {payment.isVerified ? "✓ Verified" : "⏳ Pending"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!userData.paymentHistory || userData.paymentHistory.length === 0) && (
                  <div className={`text-center py-6 sm:py-8 text-xs sm:text-sm ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    No payment history found
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6 md:space-y-8">
            {/* Referral Section */}
            <div className={`rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 sm:p-6 border ${
              theme === 'dark' 
                ? 'bg-gray-800/50 backdrop-blur-lg border-purple-500/20' 
                : 'bg-white border-[#F0F4FF]'
            }`}>
              <h3 className={`text-lg sm:text-xl font-bold mb-3 sm:mb-4 flex items-center ${
                theme === 'dark' ? 'text-white' : 'text-[#1F1F1F]'
              }`}>
                <Share2 className={`mr-2 sm:mr-3 w-4 h-4 sm:w-5 sm:h-5 ${
                  theme === 'dark' ? 'text-purple-400' : 'text-[#003366]'
                }`} />
                Referral Program
              </h3>
              <div className="space-y-3 sm:space-y-4">
                <div className={`p-3 sm:p-4 rounded-lg sm:rounded-xl ${
                  theme === 'dark' ? 'bg-gray-700/50' : 'bg-[#F0F4FF]'
                }`}>
                  <p className={`text-xs sm:text-sm mb-1 sm:mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-[#4F4F4F]'
                  }`}>Your Referral Code</p>
                  <div className="flex items-center gap-2">
                    <code className={`px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg font-mono text-sm sm:text-base font-bold flex-1 truncate ${
                      theme === 'dark' 
                        ? 'bg-gray-800 text-green-400' 
                        : 'bg-white text-green-600'
                    }`}>
                      {userData.referralCode || 'Not available'}
                    </code>
                    <button
                      onClick={handleCopyLink}
                      className={`p-1.5 sm:p-2 transition-colors duration-200 rounded-lg ${
                        theme === 'dark'
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    >
                      <Copy className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                  {copied && (
                    <p className={`text-xs sm:text-sm mt-1 sm:mt-2 flex items-center ${
                      theme === 'dark' ? 'text-green-400' : 'text-green-600'
                    }`}>
                      <span className="mr-1">✓</span>
                      Copied to clipboard!
                    </p>
                  )}
                </div>
                <div className={`p-3 sm:p-4 rounded-lg sm:rounded-xl ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-purple-900/30 to-pink-900/30' 
                    : 'bg-gradient-to-r from-purple-50 to-pink-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-xs sm:text-sm ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>Referral Credits Earned</p>
                      <p className={`text-xl sm:text-2xl font-bold ${
                        theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {userData.referralCredits || 0}
                      </p>
                    </div>
                    <div className={theme === 'dark' ? 'text-purple-400' : 'text-purple-500'}>
                      <Gift className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Statistics Dashboard */}
            <div className={`rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-4 sm:p-6 border ${
              theme === 'dark' 
                ? 'bg-gray-800/50 backdrop-blur-lg border-purple-500/20' 
                : 'bg-white border-gray-100'
            }`}>
              <h3 className={`text-lg sm:text-xl font-bold mb-3 sm:mb-4 flex items-center ${
                theme === 'dark' ? 'text-white' : 'text-gray-800'
              }`}>
                <Award className={`mr-2 sm:mr-3 w-4 h-4 sm:w-5 sm:h-5 ${
                  theme === 'dark' ? 'text-cyan-400' : 'text-indigo-600'
                }`} />
                Quick Stats
              </h3>
              <div className="space-y-3 sm:space-y-4">
                <div className={`p-3 sm:p-4 rounded-lg sm:rounded-xl ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-blue-900/30 to-indigo-900/30' 
                    : 'bg-gradient-to-r from-blue-50 to-indigo-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-xs sm:text-sm ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>Total Interviews</p>
                      <p className={`text-xl sm:text-2xl font-bold ${
                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                      }`}>
                        {userData.totalInterview || 0}
                      </p>
                    </div>
                    <div className={theme === 'dark' ? 'text-blue-400' : 'text-blue-500'}>
                      <Award className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                    </div>
                  </div>
                </div>
                <div className={`p-3 sm:p-4 rounded-lg sm:rounded-xl ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-yellow-900/30 to-orange-900/30' 
                    : 'bg-gradient-to-r from-yellow-50 to-orange-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-xs sm:text-sm ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>Available Credits</p>
                      <p className={`text-xl sm:text-2xl font-bold ${
                        theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                      }`}>
                        {userData.credit || 0}
                      </p>
                    </div>
                    <div className={theme === 'dark' ? 'text-orange-400' : 'text-orange-500'}>
                      <CreditCard className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer Spacing */}
      <div className="h-12 sm:h-16"></div>

      {/* Floating Bot Icon */}
      <button
        onClick={() => setShowReportModal(true)}
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 p-3 sm:p-4 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-110 z-50 ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white'
            : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
        }`}
        style={{ boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)' }}
      >
        <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={`backdrop-blur-lg rounded-xl sm:rounded-2xl md:rounded-3xl shadow-lg sm:shadow-xl md:shadow-2xl p-4 sm:p-6 md:p-8 max-w-md w-full mx-auto relative border ${
            theme === 'dark'
              ? 'bg-gray-800/95 border-purple-500/30'
              : 'bg-white/95 border-white/50'
          }`}>
            <button 
              className={`absolute top-2 right-2 sm:top-3 sm:right-3 md:top-4 md:right-4 transition-colors duration-200 w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center ${
                theme === 'dark'
                  ? 'text-gray-400 hover:text-gray-200 bg-gray-700 hover:bg-gray-600'
                  : 'text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200'
              }`} 
              onClick={() => setShowReportModal(false)}
            >
              <X className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
            
            <div className="text-center mb-4 sm:mb-6">
              <div className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-2 sm:mb-3 md:mb-4 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-purple-500 to-cyan-500'
                  : 'bg-gradient-to-r from-blue-500 to-purple-500'
              }`}>
                <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-white" />
              </div>
              <h2 className={`text-xl sm:text-2xl md:text-3xl font-bold bg-clip-text text-transparent mb-1 sm:mb-2 ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-purple-400 to-cyan-400'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600'
              }`}>
                Report an Issue
              </h2>
              <p className={`text-xs sm:text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>Help us improve by reporting any issues or feedback</p>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-4 sm:space-y-6">
              <div>
                <label className={`block text-xs sm:text-sm font-semibold mb-1 sm:mb-2 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                }`}>
                  Category
                </label>
                <select
                  name="category"
                  value={reportData.category}
                  onChange={handleReportChange}
                  required
                  className={`w-full border-2 rounded-lg sm:rounded-xl px-3 py-2 sm:px-4 sm:py-3 focus:outline-none focus:ring-2 transition-all duration-300 text-xs sm:text-sm ${
                    theme === 'dark'
                      ? 'border-gray-600 bg-gray-700 text-white focus:ring-purple-500 focus:border-purple-500'
                      : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                >
                  <option value="">Select a category</option>
                  <option value="bug">Bug Report</option>
                  <option value="feature">Feature Request</option>
                  <option value="payment">Payment Issue</option>
                  <option value="interview">Interview Problem</option>
                  <option value="account">Account Issue</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className={`block text-xs sm:text-sm font-semibold mb-1 sm:mb-2 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                }`}>
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={reportData.subject}
                  onChange={handleReportChange}
                  required
                  className={`w-full border-2 rounded-lg sm:rounded-xl px-3 py-2 sm:px-4 sm:py-3 focus:outline-none focus:ring-2 transition-all duration-300 text-xs sm:text-sm ${
                    theme === 'dark'
                      ? 'border-gray-600 bg-gray-700 text-white focus:ring-purple-500 focus:border-purple-500 placeholder-gray-400'
                      : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500'
                  }`}
                  placeholder="Brief description of the issue"
                />
              </div>

              <div>
                <label className={`block text-xs sm:text-sm font-semibold mb-1 sm:mb-2 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                }`}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={reportData.description}
                  onChange={handleReportChange}
                  required
                  rows="4"
                  className={`w-full border-2 rounded-lg sm:rounded-xl px-3 py-2 sm:px-4 sm:py-3 focus:outline-none focus:ring-2 transition-all duration-300 resize-none text-xs sm:text-sm ${
                    theme === 'dark'
                      ? 'border-gray-600 bg-gray-700 text-white focus:ring-purple-500 focus:border-purple-500 placeholder-gray-400'
                      : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500'
                  }`}
                  placeholder="Please provide detailed information about the issue..."
                />
              </div>

              <button
                type="submit"
                disabled={reportSubmitting}
                className={`w-full py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-[1.02] disabled:transform-none flex items-center justify-center gap-2 ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white hover:from-purple-700 hover:to-cyan-700 disabled:from-gray-600 disabled:to-gray-700'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500'
                }`}
              >
                {reportSubmitting ? (
                  <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Send className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5" />
                    <span>Submit Report</span>
                  </>
                )}
              </button>

              {reportStatus && (
                <div className={`text-center p-2 sm:p-3 rounded-lg sm:rounded-xl text-xs sm:text-sm ${
                  reportStatus.includes('success') || reportStatus.includes('submitted') 
                    ? 'bg-green-50 text-green-700 border border-green-200' 
                    : reportStatus.includes('Failed')
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}>
                  <div className="font-medium">{reportStatus}</div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;