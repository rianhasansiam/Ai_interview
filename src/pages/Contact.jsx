import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, MessageCircle, CheckCircle, User, AtSign } from 'lucide-react';
import { useTheme } from '../components/ThemeContext';

const Contact = () => {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus('Sending...');

    // IMPORTANT: Replace with your deployed Google Apps Script Web App URL
    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzcOTwx1qQlgfkX-PVqQ3PxCfoEr8x09ewnF2t0PUL9MMAzB7vIdQ9yacEz_0l4g5sGgQ/exec';

    try {
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          message: formData.message,
        }),
      });

      setStatus('Message sent successfully! You will receive a confirmation email shortly.');
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      console.error('Error submitting form:', error);
      setStatus('Failed to send message. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`min-h-screen relative overflow-hidden ${
      theme === 'dark' 
        ? 'bg-[#030203]' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className={`absolute top-20 left-10 w-72 h-72 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse ${
          theme === 'dark' 
            ? 'bg-purple-800/30' 
            : 'bg-blue-200'
        }`}></div>
        <div className={`absolute top-40 right-10 w-72 h-72 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse delay-1000 ${
          theme === 'dark' 
            ? 'bg-cyan-800/30' 
            : 'bg-purple-200'
        }`}></div>
        <div className={`absolute -bottom-20 left-1/2 transform -translate-x-1/2 w-96 h-96 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse delay-500 ${
          theme === 'dark' 
            ? 'bg-purple-900/30' 
            : 'bg-indigo-200'
        }`}></div>
      </div>

      <div className="relative z-10 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-16">
            <h1 className={`text-5xl md:text-6xl font-bold mb-6 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent'
                : 'bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'
            }`}>
              Get In Touch
            </h1>
            <p className={`text-xl max-w-3xl mx-auto leading-relaxed ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Have questions about our AI-powered interview platform? We're here to help you succeed in your career journey.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className={`rounded-3xl p-8 md:p-10 shadow-2xl border ${
              theme === 'dark'
                ? 'bg-gray-900/80 backdrop-blur-lg border-purple-600/30'
                : 'bg-white/80 backdrop-blur-lg border-white/50'
            }`}>
              <div className="flex items-center mb-8">
                <div className={`p-3 rounded-2xl mr-4 ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-purple-600 to-cyan-500'
                    : 'bg-gradient-to-r from-blue-500 to-purple-500'
                }`}>
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <h2 className={`text-2xl font-bold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-800'
                }`}>Send us a message</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className={`block text-sm font-semibold mb-3 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Full Name
                  </label>
                  <div className="relative">
                    <User className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                    }`} />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      className={`w-full pl-12 pr-4 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-2 ${
                        theme === 'dark'
                          ? 'bg-gray-800/50 border-purple-600/30 text-white placeholder-gray-400 focus:ring-purple-500 focus:border-purple-400 hover:border-purple-500/50'
                          : 'bg-white/70 border-gray-200 text-gray-800 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-300'
                      }`}
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className={`block text-sm font-semibold mb-3 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Email Address
                  </label>
                  <div className="relative">
                    <AtSign className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                    }`} />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      className={`w-full pl-12 pr-4 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-2 ${
                        theme === 'dark'
                          ? 'bg-gray-800/50 border-purple-600/30 text-white placeholder-gray-400 focus:ring-purple-500 focus:border-purple-400 hover:border-purple-500/50'
                          : 'bg-white/70 border-gray-200 text-gray-800 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-300'
                      }`}
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className={`block text-sm font-semibold mb-3 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Your Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    required
                    className={`w-full px-4 py-4 rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-2 resize-none ${
                      theme === 'dark'
                        ? 'bg-gray-800/50 border-purple-600/30 text-white placeholder-gray-400 focus:ring-purple-500 focus:border-purple-400 hover:border-purple-500/50'
                        : 'bg-white/70 border-gray-200 text-gray-800 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-300'
                    }`}
                    placeholder="Tell us how we can help you..."
                    value={formData.message}
                    onChange={handleChange}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-4 rounded-xl transition-all duration-300 font-semibold text-lg flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none ${
                    theme === 'dark'
                      ? 'bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white disabled:from-gray-600 disabled:to-gray-700 hover:shadow-purple-500/25'
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white disabled:from-gray-400 disabled:to-gray-500'
                  }`}
                >
                  {isSubmitting ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>

              {status && (
                <div className={`mt-6 p-4 rounded-xl flex items-center space-x-3 border ${
                  status.includes('success') || status.includes('sent') 
                    ? theme === 'dark'
                      ? 'bg-green-900/30 border-green-500/30 text-green-300'
                      : 'bg-green-50 border-green-200 text-green-700'
                    : theme === 'dark'
                      ? 'bg-red-900/30 border-red-500/30 text-red-300'
                      : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {status.includes('success') || status.includes('sent') ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <div className={`w-5 h-5 border-2 border-t-transparent rounded-full animate-spin ${
                      theme === 'dark' ? 'border-red-400' : 'border-red-500'
                    }`}></div>
                  )}
                  <span className="font-medium">{status}</span>
                </div>
              )}
            </div>

            {/* Company Information */}
            <div className={`rounded-3xl p-8 md:p-10 text-white shadow-2xl ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-purple-900/80 to-cyan-900/80 backdrop-blur-lg border border-purple-500/30'
                : 'bg-gradient-to-br from-blue-600 to-purple-700'
            }`}>
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl font-bold mb-6">Your Interview</h2>
                  <p className="text-blue-100 leading-relaxed text-lg">
                    Revolutionizing the interview process with cutting-edge AI technology. 
                    We're committed to helping candidates and employers connect more effectively through intelligent interview solutions.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start space-x-4 p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg mb-1">Our Location</h3>
                      <p className="text-blue-100">
                        House 143, Road 4, New DOHS, Mohakhali<br/>
                        Dhaka, Bangladesh
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4 p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <Phone className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg mb-1">Phone Number</h3>
                      <p className="text-blue-100">+880 1627-076527</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4 p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <Mail className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg mb-1">Email Address</h3>
                      <p className="text-blue-100">official@byteblooper.com</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4 p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg mb-1">Business Hours</h3>
                      <p className="text-blue-100">
                        Monday - Friday: 9:00 AM - 6:00 PM<br />
                        Saturday - Sunday: Closed
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/20 pt-6">
                  <p className="text-blue-100 text-sm text-center">
                    We typically respond within 24 hours during business days
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact; 