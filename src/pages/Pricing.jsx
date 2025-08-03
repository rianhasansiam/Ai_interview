import React, { useState } from 'react';
import { useAuth } from '../components/AuthContext';
import { useTheme } from '../components/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { AirVent, Globe, Rocket, Check, DollarSign, CreditCard, AlertTriangle, Info } from 'lucide-react';
import { GiTwoCoins,GiCoins } from "react-icons/gi";
import { BiCoinStack } from "react-icons/bi";
import { LiaCoinsSolid } from "react-icons/lia";
import { API_BASE_URL } from '../config';

const Pricing = () => {
  const { theme } = useTheme();
  const pricingPlans = [
    {
      name: "Starter",
      icon: <GiTwoCoins className="h-16 w-16 text-yellow-400 mb-4" />,
      features: [
        "Interview Credits",
        "Full AI Feedback & Analytics",
        "Interview Recording & Playback",
        "Performance Reports",
       
      ],
      price: 1000,
      offerPercentage: 70,
      credits: 500,
      buttonColor: "border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
    },
    {
      name: "Professional",
      icon:[ <BiCoinStack className="h-16 w-16 text-yellow-400 mb-4" />,<GiTwoCoins className="h-16 w-16 text-yellow-400 mb-4" />],
      features: [
        "Interview Credits",
        "Full AI Feedback & Analytics",
        "Interview Recording & Playback",
        "Performance Reports",
       
      ],
      price: 2000,
      offerPercentage: 75,
      credits: 1200,
      buttonColor: "bg-gradient-to-r from-blue-800 to-purple-800 text-white hover:from-blue-900 hover:to-purple-900 shadow-lg hover:shadow-xl transform hover:scale-105"
    },
    {
      name: "Business",
      icon: [<LiaCoinsSolid className="h-16 w-16 text-yellow-400 mb-4" />,<BiCoinStack className="h-16 w-16 text-yellow-400 mb-4" />],
      features: [
        "Interview Credits",
        "Full AI Feedback & Analytics",
        "Interview Recording & Playback",
        "Performance Reports",
      
      ],
      price: 3000,
      offerPercentage: 80,
      credits: 3500,
      buttonColor: "border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
    },
    {
      name: "Enterprise",
      icon: <GiCoins className="h-20 w-20 text-yellow-400 mb-4" /> ,
      features: [
        "Interview Credits",
        "Full AI Feedback & Analytics",
        "Interview Recording & Playback",
        "Performance Reports",
       
      ],
      price: 8000,
      offerPercentage: 80,
      credits: 'Unlimited ',
      buttonColor: "border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
    },
  ];

  // Calculate discounted price for each plan
  const plansWithDiscount = pricingPlans.map(plan => ({
    ...plan,
    discountedPrice: plan.price - (plan.price * plan.offerPercentage / 100)
  }));

  const [showModal, setShowModal] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [message, setMessage] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleGetCredits = (plan) => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    setSelectedPlan(plan);
    setShowModal(true);
    setMessage('');
    setTransactionId('');
    setPaymentMethod('');
    
    // Prevent body scroll and scroll to top when modal opens
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
  };

  const handleSubmitPayment = async () => {
    if (!transactionId) {
      setMessage('Please enter a transaction ID.');
      return;
    }
    
    const paymentData = {
      userId: user?._id,
      transactionId,
      paymentMethod,
      planName: selectedPlan?.name,
      planCredits: selectedPlan?.credits,
      planPrice: selectedPlan?.discountedPrice || selectedPlan?.price
    };
    
    try {
      const res = await fetch(`${API_BASE_URL}/auth/submit-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData),
      });
      
      const data = await res.json();
      
      setMessage(data.message || 'Submitted!');
      if (res.ok) {
        setTimeout(() => {
          setShowModal(false);
          document.body.style.overflow = 'unset';
        }, 1200);
      }
    } catch (error) {
      console.error('Payment submission error:', error);
      setMessage('Error submitting payment.');
    }
  };

  // Add useEffect to handle cleanup when component unmounts
  React.useEffect(() => {
    return () => {
      // Cleanup: restore scroll when component unmounts
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <div className={`min-h-screen py-8 md:py-16 relative overflow-hidden ${
      theme === 'dark' 
        ? 'bg-[#03001417] backdrop-blur-md' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className={`absolute top-20 left-10 w-48 h-48 md:w-72 md:h-72 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse ${
          theme === 'dark' ? 'bg-purple-500/30' : 'bg-blue-200'
        }`}></div>
        <div className={`absolute top-40 right-10 w-48 h-48 md:w-72 md:h-72 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000 ${
          theme === 'dark' ? 'bg-cyan-500/30' : 'bg-purple-200'
        }`}></div>
        <div className={`absolute -bottom-20 left-1/2 transform -translate-x-1/2 w-64 h-64 md:w-96 md:h-96 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-500 ${
          theme === 'dark' ? 'bg-indigo-500/30' : 'bg-indigo-200'
        }`}></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-8 md:mb-16">
          <h1 className={`text-2xl sm:text-4xl md:text-6xl font-bold mb-3 md:mb-6 ${
            theme === 'dark' 
              ? 'gradient-text-dark' 
              : 'bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'
          }`}>
            Choose Your Plan
          </h1>
          <p className={`text-sm md:text-xl max-w-3xl mx-auto leading-relaxed px-2 ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Get the perfect amount of interview credits to practice and improve your skills. All plans include our advanced AI-powered interview system with comprehensive feedback and analytics.
          </p>
          <div className={`mt-4 md:mt-8 inline-flex items-center px-3 py-1.5 md:px-4 md:py-2 rounded-full border ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-purple-900/50 to-cyan-900/50 border-purple-500/30 text-purple-300' 
              : 'bg-gradient-to-r from-green-100 to-emerald-100 border-green-200 text-green-700'
          }`}>
            <span className="font-semibold text-xs md:text-base">🎉 Limited offer Grab Now.....!</span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-8 justify-center">
          {plansWithDiscount.map((plan, index) => (
            <div
              key={plan.name}
              className={`backdrop-blur-lg rounded-2xl md:rounded-3xl shadow-lg md:shadow-xl p-3 md:p-8 w-full flex flex-col relative overflow-hidden border-2 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl group ${
                theme === 'dark' 
                  ? 'bg-[#03001417] border-purple-500/20 hover:border-purple-400/40' 
                  : 'bg-white/80 border-gray-200 hover:border-blue-300'
              } ${
                index === 1 
                  ? theme === 'dark' 
                    ? 'lg:scale-[1.02] ring-2 md:ring-4 ring-purple-500/30 border-purple-500/40' 
                    : 'lg:scale-[1.02] ring-2 md:ring-4 ring-blue-200 border-gradient-to-r from-blue-500 to-purple-500'
                  : ''
              }`}
            >
              {index === 1 && (
                <div className="absolute -top-1 -right-1 bg-gradient-to-r from-orange-400 to-red-500 text-white text-xs md:text-sm font-bold px-2 md:px-6 py-1 md:py-2 rounded-bl-2xl rounded-tr-3xl shadow-lg">
                  🔥 POPULAR
                </div>
              )}
              
              <div className="text-center mb-3 md:mb-6">
                <h2 className={`text-sm md:text-2xl font-bold mb-2 md:mb-4 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}>{plan.name}</h2>
                <div className="flex justify-center mb-2 md:mb-4">{plan.icon}</div>
                
                {/* Credits Display */}
                <div className={`rounded-2xl p-2 md:p-4 mb-2 md:mb-4 ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-purple-900/30 to-cyan-900/30 border border-purple-500/20' 
                    : 'bg-gradient-to-r from-blue-50 to-purple-50'
                }`}>
                  <div className="flex items-center justify-center mb-1 md:mb-2">
                    <CreditCard className={`h-3 w-3 md:h-5 md:w-5 mr-1 md:mr-2 ${
                      theme === 'dark' ? 'text-cyan-400' : 'text-blue-500'
                    }`} />
                    <span className={`text-xs md:text-lg font-semibold ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>
                      {plan.name === 'Enterprise' ? `${plan.credits} Credits/Month` : `${plan.credits} Credits`}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="mb-3 md:mb-6">
                <div className="text-center mb-2 md:mb-4">
                  <div className="flex items-center justify-center gap-1 md:gap-2 mb-1 md:mb-2">
                    <span className="text-lg md:text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                      ৳{plan.discountedPrice}
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-1 md:gap-2 mb-1 md:mb-2">
                    <span className={`text-xs md:text-lg line-through ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      ৳{plan.price}
                    </span>
                    <span className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs md:text-sm font-bold px-1 md:px-3 py-0.5 md:py-1 rounded-full">
                      {plan.offerPercentage}% OFF
                    </span>
                  </div>
                  {plan.name !== 'Enterprise' && (
                    <p className={`text-xs md:text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>One-time payment</p>
                  )}
                </div>
              </div>

              <div className="flex-grow mb-3 md:mb-6">
                <ul className={`space-y-1 md:space-y-3 text-xs md:text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <Check className="h-3 w-3 md:h-4 md:w-4 text-green-500 mr-1 md:mr-3 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                className={`w-full py-2 md:py-4 rounded-2xl font-semibold transition-all duration-300 text-xs md:text-lg ${
                  index === 1 
                    ? theme === 'dark'
                      ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white hover:from-purple-500 hover:to-cyan-500 shadow-lg shadow-purple-500/25 hover:shadow-purple-400/40'
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-md hover:shadow-lg'
                    : theme === 'dark'
                      ? 'border-2 border-purple-500/30 text-purple-300 hover:border-purple-400/50 hover:text-purple-200 hover:bg-purple-900/20'
                      : 'border-2 border-gray-300 text-gray-700 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50'
                }`}
                onClick={() => handleGetCredits(plan)}
              >
                GET CREDITS
              </button>
            </div>
          ))}
        </div>

        {/* Features Section */}
        <div className="mt-8 md:mt-20 text-center">
          <h2 className={`text-lg md:text-3xl font-bold mb-6 md:mb-12 ${
            theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
          }`}>Why Choose InterView AI?</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-8">
            <div className={`cursor-pointer backdrop-blur-lg rounded-xl sm:rounded-2xl p-3 sm:p-6 md:p-8 shadow-lg hover:shadow-xl transition-all duration-500 border transform hover:-translate-y-1 group ${
              theme === 'dark' 
                ? 'bg-[#03001417] border-purple-500/20 hover:ring-1 md:hover:ring-2 hover:ring-purple-400' 
                : 'bg-white/90 border-[#007BFF]/20 hover:ring-1 md:hover:ring-2 hover:ring-[#007BFF]'
            }`}>
              <div className={`w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-2 md:mb-4 group-hover:scale-105 transition-transform duration-300 shadow-lg ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-purple-600 to-cyan-600' 
                  : 'bg-gradient-to-r from-[#003366e5] to-[#007BFF]'
              }`}>
                <Check className="w-4 h-4 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className={`text-sm sm:text-lg md:text-xl font-semibold mb-1 md:mb-2 transition-colors duration-300 ${
                theme === 'dark' 
                  ? 'text-gray-200 group-hover:text-purple-300' 
                  : 'text-[#1F1F1F] group-hover:text-[#007BFF]'
              }`}>AI-Powered Feedback</h3>
              <p className={`text-xs sm:text-sm md:text-base transition-colors duration-300 ${
                theme === 'dark' 
                  ? 'text-gray-400 group-hover:text-gray-300' 
                  : 'text-[#4F4F4F] group-hover:text-[#1F1F1F]'
              }`}>Get detailed, personalized feedback on your interview performance with our advanced AI technology.</p>
            </div>

            <div className={`cursor-pointer backdrop-blur-lg rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg hover:shadow-xl transition-all duration-500 border transform hover:-translate-y-1 group ${
              theme === 'dark' 
                ? 'bg-[#03001417] border-cyan-500/20 hover:ring-1 md:hover:ring-2 hover:ring-cyan-400' 
                : 'bg-white/90 border-green-400/20 hover:ring-1 md:hover:ring-2 hover:ring-green-500'
            }`}>
              <div className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 md:mb-4 group-hover:scale-105 transition-transform duration-300 shadow-lg ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600' 
                  : 'bg-gradient-to-r from-green-500 to-green-600'
              }`}>
                <CreditCard className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className={`text-base sm:text-lg md:text-xl font-semibold mb-1 md:mb-2 transition-colors duration-300 ${
                theme === 'dark' 
                  ? 'text-gray-200 group-hover:text-cyan-300' 
                  : 'text-[#1F1F1F] group-hover:text-green-600'
              }`}>Flexible Credits</h3>
              <p className={`text-xs sm:text-sm md:text-base transition-colors duration-300 ${
                theme === 'dark' 
                  ? 'text-gray-400 group-hover:text-gray-300' 
                  : 'text-[#4F4F4F] group-hover:text-[#1F1F1F]'
              }`}>Use credits at your own pace. No monthly subscriptions or time limits on your interview practice.</p>
            </div>

            <div className={`cursor-pointer backdrop-blur-lg rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg hover:shadow-xl transition-all duration-500 border transform hover:-translate-y-1 group ${
              theme === 'dark' 
                ? 'bg-[#03001417] border-purple-500/20 hover:ring-1 md:hover:ring-2 hover:ring-purple-400' 
                : 'bg-white/90 border-[#003366]/20 hover:ring-1 md:hover:ring-2 hover:ring-[#003366]'
            }`}>
              <div className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 md:mb-4 group-hover:scale-105 transition-transform duration-300 shadow-lg ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600' 
                  : 'bg-gradient-to-r from-[#003366] to-[#007BFF]'
              }`}>
                <DollarSign className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className={`text-base sm:text-lg md:text-xl font-semibold mb-1 md:mb-2 transition-colors duration-300 ${
                theme === 'dark' 
                  ? 'text-gray-200 group-hover:text-purple-300' 
                  : 'text-[#1F1F1F] group-hover:text-[#003366]'
              }`}>Best Value</h3>
              <p className={`text-xs sm:text-sm md:text-base transition-colors duration-300 ${
                theme === 'dark' 
                  ? 'text-gray-400 group-hover:text-gray-300' 
                  : 'text-[#4F4F4F] group-hover:text-[#1F1F1F]'
              }`}>Get premium interview practice at unbeatable prices. 80% off all plans for a limited time!</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Payment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-start justify-center bg-black/80 backdrop-blur-md p-4 pt-8 overflow-hidden">
          <div className={`backdrop-blur-lg rounded-2xl md:rounded-3xl shadow-2xl p-4 md:p-6 max-w-md w-full relative border max-h-[85vh] overflow-y-auto mt-4 ${
            theme === 'dark' 
              ? 'bg-[#0a0a0a]/98 border-purple-500/50' 
              : 'bg-white/98 border-white/70'
          }`}>
            <button 
              className={`absolute top-2 right-2 md:top-3 md:right-3 transition-colors duration-200 w-7 h-7 rounded-full flex items-center justify-center z-10 ${
                theme === 'dark' 
                  ? 'text-gray-400 hover:text-gray-200 bg-gray-800/50 hover:bg-gray-700/50' 
                  : 'text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200'
              }`} 
              onClick={() => {
                setShowModal(false);
                document.body.style.overflow = 'unset';
              }}
            >
              ✕
            </button>
            
            {/* Compact Header */}
            <div className="text-center mb-3 md:mb-4">
              <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl flex items-center justify-center mx-auto mb-2 ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-purple-600 to-cyan-600' 
                  : 'bg-gradient-to-r from-blue-500 to-purple-500'
              }`}>
                <CreditCard className="w-4 h-4 md:w-6 md:h-6 text-white" />
              </div>
              <h2 className={`text-lg md:text-2xl font-bold mb-1 ${
                theme === 'dark' 
                  ? 'gradient-text-dark' 
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'
              }`}>
                Complete Your Purchase
              </h2>
              <p className={`text-xs md:text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>Follow the steps below to get your credits</p>
              
              {/* Selected Plan Info - Compact */}
              <div className={`mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-purple-900/30 to-cyan-900/30 border-purple-500/30' 
                  : 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200'
              }`}>
                <span className={`font-semibold ${
                  theme === 'dark' ? 'text-purple-300' : 'text-blue-600'
                }`}>{selectedPlan?.name}</span>
                <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>•</span>
                <span className="text-green-600 font-bold">৳{selectedPlan?.discountedPrice}</span>
              </div>
            </div>

            <div className="space-y-3 md:space-y-4">
              {/* Step 1: Payment Instructions - Compact */}
              <div className={`rounded-lg md:rounded-xl p-3 md:p-4 border ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-purple-900/20 to-cyan-900/20 border-purple-500/30' 
                  : 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200'
              }`}>
                <h3 className={`text-sm md:text-base font-semibold mb-2 flex items-center ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}>
                  <span className={`text-white w-5 h-5 rounded-full flex items-center justify-center text-xs mr-2 ${
                    theme === 'dark' ? 'bg-purple-600' : 'bg-blue-500'
                  }`}>1</span>
                  Send Payment
                </h3>
                <div className="grid grid-cols-2 gap-2 md:gap-3 mb-2">
                  <div className={`rounded-lg p-2 md:p-3 border text-center ${
                    theme === 'dark' 
                      ? 'bg-gray-800/50 border-pink-500/30' 
                      : 'bg-white border-pink-200'
                  }`}>
                    <div className="font-bold text-pink-600 text-xs md:text-sm mb-1">📱 Bkash</div>
                    <div className={`font-mono text-xs ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                    }`}>01887133830</div>
                  </div>
                  <div className={`rounded-lg p-2 md:p-3 border text-center ${
                    theme === 'dark' 
                      ? 'bg-gray-800/50 border-orange-500/30' 
                      : 'bg-white border-orange-200'
                  }`}>
                    <div className="font-bold text-orange-600 text-xs md:text-sm mb-1">💳 Nagad</div>
                    <div className={`font-mono text-xs ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                    }`}>01887133830</div>
                  </div>
                </div>
                <div className={`rounded-lg p-2 border text-center ${
                  theme === 'dark' 
                    ? 'bg-gray-800/30 border-cyan-500/30' 
                    : 'bg-white/80 border-blue-200'
                }`}>
                  <span className={`text-xs ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>Amount: </span>
                  <span className="font-bold text-green-600 text-sm">৳{selectedPlan?.discountedPrice}</span>
                </div>
              </div>

              {/* Warning - Compact */}
              <div className={`border-l-4 p-2 md:p-3 rounded-lg ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-amber-900/20 to-orange-900/20 border-amber-400' 
                  : 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-400'
              }`}>
                <div className="flex items-start">
                  <AlertTriangle className="h-3 w-3 md:h-4 md:w-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                  <div className={`text-xs ${
                    theme === 'dark' ? 'text-amber-300' : 'text-amber-800'
                  }`}>
                    <p className="font-semibold mb-1">⚠️ Important:</p>
                    <p>Double-check your transaction ID before submitting.</p>
                  </div>
                </div>
              </div>

              {/* Step 2: Form - Compact */}
              <div className={`rounded-lg md:rounded-xl p-3 md:p-4 border ${
                theme === 'dark' 
                  ? 'bg-gray-800/30 border-gray-600/30' 
                  : 'bg-gray-50 border-gray-200'
              }`}>
                <h3 className={`text-sm md:text-base font-semibold mb-2 flex items-center ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}>
                  <span className={`text-white w-5 h-5 rounded-full flex items-center justify-center text-xs mr-2 ${
                    theme === 'dark' ? 'bg-cyan-600' : 'bg-purple-500'
                  }`}>2</span>
                  Submit Details
                </h3>
                
                <div className="space-y-2 md:space-y-3">
                  <div>
                    <label className={`text-xs font-semibold mb-1 flex items-center ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      🔗 Transaction ID *
                    </label>
                    <input
                      className={`w-full border-2 rounded-lg px-2 md:px-3 py-2 focus:outline-none focus:ring-1 transition-all duration-300 text-xs md:text-sm ${
                        theme === 'dark' 
                          ? 'bg-gray-700/50 border-purple-500/30 text-white placeholder-gray-400 focus:ring-purple-500 focus:border-purple-400' 
                          : 'bg-white border-gray-300 text-gray-800 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500'
                      }`}
                      value={transactionId}
                      onChange={e => setTransactionId(e.target.value)}
                      placeholder="Paste transaction ID here"
                    />
                  </div>
                  
                  <div>
                    <label className={`text-xs font-semibold mb-1 flex items-center ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      💳 Payment Method *
                    </label>
                    <select
                      className={`w-full border-2 rounded-lg px-2 md:px-3 py-2 focus:outline-none focus:ring-1 transition-all duration-300 text-xs md:text-sm ${
                        theme === 'dark' 
                          ? 'bg-gray-700/50 border-purple-500/30 text-white focus:ring-purple-500 focus:border-purple-400' 
                          : 'bg-white border-gray-300 text-gray-800 focus:ring-blue-500 focus:border-blue-500'
                      }`}
                      value={paymentMethod}
                      onChange={e => setPaymentMethod(e.target.value)}
                    >
                      <option value="">Select method</option>
                      <option value="Bkash">Bkash</option>
                      <option value="Nagad">Nagad</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit Button - Compact */}
              <button
                className={`w-full py-2 md:py-3 rounded-lg font-semibold text-sm md:text-base transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white shadow-purple-500/25 hover:shadow-purple-400/40' 
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
                }`}
                onClick={handleSubmitPayment}
                disabled={!transactionId || !paymentMethod}
              >
                🚀 Submit Payment
              </button>

              {/* Status Message - Compact */}
              {message && (
                <div className={`text-center p-2 md:p-3 rounded-lg border ${
                  message.includes('Submitted') || message.includes('success') 
                    ? theme === 'dark'
                      ? 'bg-green-900/30 border-green-500/30 text-green-300'
                      : 'bg-green-50 border-green-200 text-green-700'
                    : theme === 'dark'
                      ? 'bg-red-900/30 border-red-500/30 text-red-300'
                      : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  <div className="font-semibold text-xs md:text-sm flex items-center justify-center gap-1">
                    <span>{message.includes('Submitted') || message.includes('success') ? '✅' : '❌'}</span>
                    {message}
                  </div>
                </div>
              )}

              {/* Footer Info - Compact */}
              <div className={`text-center rounded-lg p-2 border ${
                theme === 'dark' 
                  ? 'bg-gradient-to-r from-purple-900/20 to-indigo-900/20 border-purple-500/30' 
                  : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100'
              }`}>
                <div className={`flex items-center justify-center text-xs ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  <Info className={`w-3 h-3 mr-1 ${
                    theme === 'dark' ? 'text-cyan-400' : 'text-blue-500'
                  }`} />
                  <span className={`animate-pulse font-semibold drop-shadow-sm ${
                    theme === 'dark' 
                      ? 'bg-gradient-to-r from-purple-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent' 
                      : 'bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent'
                  }`} style={{
                    textShadow: theme === 'dark' 
                      ? '0 0 10px rgba(168, 85, 247, 0.5), 0 0 20px rgba(34, 211, 238, 0.3), 0 0 30px rgba(168, 85, 247, 0.2)' 
                      : '0 0 10px rgba(59, 130, 246, 0.5), 0 0 20px rgba(147, 51, 234, 0.3), 0 0 30px rgba(99, 102, 241, 0.2)'
                  }}>
                    Credits added within 6-12 hours ⏰
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pricing;