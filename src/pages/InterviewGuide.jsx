import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../components/ThemeContext';
import { 
  ArrowLeft, 
  User, 
  Eye, 
  Hand, 
  Shirt, 
  MessageCircle, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Star, 
  Lightbulb, 
  Target, 
  Award, 
  Heart, 
  Smile, 
  Camera, 
  Volume2, 
  Briefcase,
  Coffee,
  Monitor,
  Wifi,
  Headphones,
  Zap,
  AlertCircle,
  ThumbsUp,
  Users,
  TrendingUp
} from 'lucide-react';

const InterviewGuide = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('body-language');

  const tabData = {
    'body-language': {
      title: 'Body Language & Posture',
      icon: User,
      color: 'from-blue-500 to-blue-600',
      content: {
        dos: [
          'Maintain good posture - sit up straight with shoulders back',
          'Keep your feet flat on the floor, avoid crossing legs',
          'Lean slightly forward to show engagement and interest',
          'Use open gestures - avoid crossing arms or hiding hands',
          'Keep your hands visible and use natural gestures when speaking',
          'Maintain appropriate personal space and respect boundaries'
        ],
        donts: [
          'Don\'t slouch or lean back too casually in your chair',
          'Avoid fidgeting, tapping, or playing with objects',
          'Don\'t cross your arms - it appears defensive',
          'Avoid turning your body away from the interviewer',
          'Don\'t put your hands in your pockets or behind your back',
          'Avoid excessive or distracting movements'
        ],
        tips: [
          'Practice good posture at home before the interview',
          'Use a mirror to check your posture and gestures',
          'Record yourself answering questions to review body language',
          'Remember that confidence shows through your posture',
          'Take deep breaths to help relax tense muscles'
        ]
      }
    },
    'eye-contact': {
      title: 'Eye Contact & Facial Expressions',
      icon: Eye,
      color: 'from-green-500 to-green-600',
      content: {
        dos: [
          'Make steady eye contact 70-80% of the time',
          'Look at the interviewer when they\'re speaking',
          'Maintain eye contact when answering questions',
          'Smile naturally and genuinely throughout the interview',
          'Show appropriate facial expressions that match your words',
          'Nod occasionally to show you\'re listening and engaged'
        ],
        donts: [
          'Don\'t stare intensely or avoid eye contact completely',
          'Avoid looking at your phone, watch, or around the room',
          'Don\'t have a blank or expressionless face',
          'Avoid forced or fake smiles',
          'Don\'t look down when answering questions',
          'Avoid rolling your eyes or showing negative expressions'
        ],
        tips: [
          'Practice the triangle technique - look at left eye, right eye, then mouth',
          'If nervous, look between the interviewer\'s eyebrows',
          'Use natural breaks to look away briefly (when thinking)',
          'Mirror the interviewer\'s energy level appropriately',
          'Remember that your eyes convey confidence and honesty'
        ]
      }
    },
    'hand-gestures': {
      title: 'Hand Gestures & Movement',
      icon: Hand,
      color: 'from-purple-500 to-purple-600',
      content: {
        dos: [
          'Use natural, purposeful hand gestures to emphasize points',
          'Keep gestures within the "box" - between your shoulders and waist',
          'Use open palms when possible to appear trustworthy',
          'Gesture with both hands for balance and natural flow',
          'Use counting gestures when listing items or points',
          'Match your gestures to the pace of your speech'
        ],
        donts: [
          'Don\'t overuse gestures or make them too large/dramatic',
          'Avoid repetitive or nervous hand movements',
          'Don\'t point directly at the interviewer',
          'Avoid clenching fists or making aggressive gestures',
          'Don\'t hide your hands under the table',
          'Avoid touching your face, hair, or clothing repeatedly'
        ],
        tips: [
          'Practice gestures while speaking to make them natural',
          'Use gestures to show size, direction, or emphasis',
          'Keep a pen or notepad handy to give your hands something to do',
          'Remember that gestures should enhance, not distract from your words',
          'Watch successful speakers to learn effective gesture techniques'
        ]
      }
    },
    'dress-code': {
      title: 'Professional Dressing',
      icon: Shirt,
      color: 'from-indigo-500 to-indigo-600',
      content: {
        dos: [
          'Dress one level above the company\'s daily dress code',
          'Choose well-fitted, clean, and pressed clothing',
          'Opt for conservative colors like navy, black, gray, or white',
          'Ensure shoes are clean and polished',
          'Keep accessories minimal and professional',
          'Make sure your outfit is comfortable and allows easy movement'
        ],
        donts: [
          'Don\'t wear overly casual clothing like jeans or sneakers',
          'Avoid bright, flashy colors or busy patterns',
          'Don\'t wear revealing or tight-fitting clothing',
          'Avoid strong perfumes or colognes',
          'Don\'t wear excessive jewelry or accessories',
          'Avoid wrinkled, stained, or ill-fitting clothes'
        ],
        tips: [
          'Research the company culture and dress accordingly',
          'Try on your outfit beforehand to ensure comfort',
          'Have a backup outfit ready in case of spills or issues',
          'Pay attention to grooming - neat hair, clean nails',
          'For virtual interviews, ensure your top looks professional on camera'
        ]
      }
    },
    'communication': {
      title: 'Voice & Communication',
      icon: MessageCircle,
      color: 'from-orange-500 to-orange-600',
      content: {
        dos: [
          'Speak clearly and at a moderate pace',
          'Use a confident and enthusiastic tone',
          'Vary your vocal inflection to maintain interest',
          'Pause appropriately before answering questions',
          'Use proper grammar and professional language',
          'Listen actively and ask thoughtful questions'
        ],
        donts: [
          'Don\'t speak too quickly or mumble',
          'Avoid using filler words like "um," "uh," or "like"',
          'Don\'t interrupt the interviewer',
          'Avoid monotone or overly casual speech',
          'Don\'t use slang or inappropriate language',
          'Avoid speaking too softly or too loudly'
        ],
        tips: [
          'Practice speaking slowly and clearly',
          'Record yourself to identify speech patterns',
          'Prepare key points to avoid rambling',
          'Use the STAR method for behavioral questions',
          'Ask for clarification if you don\'t understand a question'
        ]
      }
    },
    'virtual-setup': {
      title: 'Virtual Interview Setup',
      icon: Monitor,
      color: 'from-teal-500 to-teal-600',
      content: {
        dos: [
          'Test your technology at least 30 minutes before the interview',
          'Ensure stable internet connection and backup options',
          'Use good lighting - face a window or use a ring light',
          'Position camera at eye level for flattering angle',
          'Choose a clean, professional background',
          'Wear solid colors that contrast with your background'
        ],
        donts: [
          'Don\'t rely on untested technology',
          'Avoid sitting with a window behind you (backlighting)',
          'Don\'t use a messy or distracting background',
          'Avoid looking at yourself instead of the camera',
          'Don\'t forget to mute notifications',
          'Avoid wearing patterns that may appear distorted on camera'
        ],
        tips: [
          'Look at the camera, not the screen, when speaking',
          'Keep water nearby but off-camera',
          'Have your resume and notes easily accessible',
          'Test your setup with a friend beforehand',
          'Keep a backup device ready in case of technical issues'
        ]
      }
    }
  };

  const quickTips = [
    {
      icon: Clock,
      title: 'Arrive Early',
      description: 'Be 10-15 minutes early to show respect and punctuality'
    },
    {
      icon: Coffee,
      title: 'Stay Hydrated',
      description: 'Drink water beforehand, but avoid excessive caffeine'
    },
    {
      icon: Heart,
      title: 'Stay Calm',
      description: 'Practice deep breathing and positive self-talk'
    },
    {
      icon: Briefcase,
      title: 'Bring Essentials',
      description: 'Extra copies of resume, notepad, and questions to ask'
    },
    {
      icon: Smile,
      title: 'Be Authentic',
      description: 'Let your personality shine through while staying professional'
    },
    {
      icon: ThumbsUp,
      title: 'Follow Up',
      description: 'Send a thank-you email within 24 hours of the interview'
    }
  ];

  const commonMistakes = [
    {
      mistake: 'Arriving late or unprepared',
      fix: 'Plan your route and arrive 10-15 minutes early'
    },
    {
      mistake: 'Speaking negatively about previous employers',
      fix: 'Focus on positive experiences and lessons learned'
    },
    {
      mistake: 'Not asking any questions',
      fix: 'Prepare thoughtful questions about the role and company'
    },
    {
      mistake: 'Being too casual or overly formal',
      fix: 'Match the company culture while maintaining professionalism'
    },
    {
      mistake: 'Not following up after the interview',
      fix: 'Send a personalized thank-you email within 24 hours'
    }
  ];

  const TabButton = ({ tabKey, data }) => {
    const isActive = activeTab === tabKey;
    return (
      <button
        onClick={() => setActiveTab(tabKey)}
        className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start space-x-0 sm:space-x-2 space-y-1 sm:space-y-0 px-3 sm:px-4 py-2 sm:py-3 rounded-lg font-medium transition-all duration-200 ${
          isActive
            ? `bg-gradient-to-r ${data.color} text-white shadow-md`
            : theme === 'dark'
              ? `text-gray-300 hover:text-white hover:bg-gray-700`
              : `text-gray-600 hover:text-gray-800 hover:bg-gray-100`
        }`}
      >
        <data.icon className="h-5 w-5" />
        <span className="text-xs sm:text-sm text-center sm:text-left">{data.title.split(' ')[0]}</span>
      </button>
    );
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-blue-900' 
        : 'bg-gradient-to-br from-blue-50/50 via-white to-purple-50/50'
    }`}>
      {/* Header */}
      <div className={`backdrop-blur-sm shadow-sm border-b transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-gray-800/90 border-gray-700'
          : 'bg-white/90 border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 md:py-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center w-full md:w-auto mb-4 md:mb-0">
              <button
                onClick={() => navigate(-1)}
                className={`flex items-center transition-colors duration-200 mr-4 ${
                  theme === 'dark'
                    ? 'text-blue-400 hover:text-blue-300'
                    : 'text-blue-600 hover:text-blue-800'
                }`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="text-center md:text-left">
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Interview Preparation Guide
                </h1>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                }`}>Master the art of professional interviewing</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/interview-setup')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-colors duration-200 shadow-md whitespace-nowrap"
            >
              Practice Now
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8">
        {/* Tab Navigation */}
        <div className={`flex flex-wrap gap-2 mb-6 rounded-xl p-2 shadow-md transition-colors duration-300 ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        }`}>
          {Object.entries(tabData).map(([key, data]) => (
            <TabButton key={key} tabKey={key} data={data} />
          ))}
        </div>

        {/* Content Area */}
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            <div className={`rounded-xl shadow-lg border overflow-hidden transition-all duration-300 hover:shadow-xl ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-100'
            }`}>
              <div className={`bg-gradient-to-r ${tabData[activeTab].color} p-6`}>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shadow-inner">
                    {React.createElement(tabData[activeTab].icon, { className: "h-6 w-6 text-white" })}
                  </div>
                  <div className="ml-4">
                    <h2 className="text-xl md:text-2xl font-bold text-white">{tabData[activeTab].title}</h2>
                    <p className="text-white/90 text-sm">Essential techniques for interview success</p>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  {/* Do's */}
                  <div className={`border rounded-xl p-5 hover:shadow-md transition-all ${
                    theme === 'dark'
                      ? 'bg-green-900 bg-opacity-20 border-green-800'
                      : 'bg-green-50 border-green-100'
                  }`}>
                    <div className="flex items-center mb-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 ${
                        theme === 'dark' ? 'bg-green-800 bg-opacity-50' : 'bg-green-100'
                      }`}>
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <h3 className={`text-lg font-semibold ${
                        theme === 'dark' ? 'text-green-400' : 'text-green-800'
                      }`}>Do's</h3>
                    </div>
                    <ul className="space-y-3">
                      {tabData[activeTab].content.dos.map((item, index) => (
                        <li key={index} className="flex items-start">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 mt-0.5 flex-shrink-0 ${
                            theme === 'dark' ? 'bg-green-800 bg-opacity-50' : 'bg-green-100'
                          }`}>
                            <Star className="h-3 w-3 text-green-600" />
                          </div>
                          <span className={`text-sm ${
                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          }`}>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Don'ts */}
                  <div className={`border rounded-xl p-5 hover:shadow-md transition-all ${
                    theme === 'dark'
                      ? 'bg-red-900 bg-opacity-20 border-red-800'
                      : 'bg-red-50 border-red-100'
                  }`}>
                    <div className="flex items-center mb-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 ${
                        theme === 'dark' ? 'bg-red-800 bg-opacity-50' : 'bg-red-100'
                      }`}>
                        <XCircle className="h-5 w-5 text-red-600" />
                      </div>
                      <h3 className={`text-lg font-semibold ${
                        theme === 'dark' ? 'text-red-400' : 'text-red-800'
                      }`}>Don'ts</h3>
                    </div>
                    <ul className="space-y-3">
                      {tabData[activeTab].content.donts.map((item, index) => (
                        <li key={index} className="flex items-start">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 mt-0.5 flex-shrink-0 ${
                            theme === 'dark' ? 'bg-red-800 bg-opacity-50' : 'bg-red-100'
                          }`}>
                            <AlertCircle className="h-3 w-3 text-red-600" />
                          </div>
                          <span className={`text-sm ${
                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          }`}>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Tips */}
                <div className={`border rounded-xl p-5 hover:shadow-md transition-all ${
                  theme === 'dark'
                    ? 'bg-blue-900 bg-opacity-20 border-blue-800'
                    : 'bg-blue-50 border-blue-100'
                }`}>
                  <div className="flex items-center mb-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 ${
                      theme === 'dark' ? 'bg-blue-800 bg-opacity-50' : 'bg-blue-100'
                    }`}>
                      <Lightbulb className="h-5 w-5 text-blue-600" />
                    </div>
                    <h3 className={`text-lg font-semibold ${
                      theme === 'dark' ? 'text-blue-400' : 'text-blue-800'
                    }`}>Pro Tips</h3>
                  </div>
                  <ul className="space-y-3">
                    {tabData[activeTab].content.tips.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 mt-0.5 flex-shrink-0 ${
                          theme === 'dark' ? 'bg-blue-800 bg-opacity-50' : 'bg-blue-100'
                        }`}>
                          <Zap className="h-3 w-3 text-blue-600" />
                        </div>
                        <span className={`text-sm ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quick Tips */}
            <div className={`rounded-xl shadow-lg border p-5 hover:shadow-md transition-all ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-100'
            }`}>
              <h3 className={`text-lg font-semibold mb-4 flex items-center ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                  theme === 'dark' ? 'bg-orange-900 bg-opacity-30' : 'bg-orange-100'
                }`}>
                  <Target className="h-4 w-4 text-orange-600" />
                </div>
                Quick Tips
              </h3>
              <div className="space-y-4">
                {quickTips.map((tip, index) => (
                  <div key={index} className="flex items-start space-x-3 group">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                      theme === 'dark'
                        ? 'bg-orange-900 bg-opacity-30 group-hover:bg-orange-800 group-hover:bg-opacity-50'
                        : 'bg-orange-50 group-hover:bg-orange-100'
                    }`}>
                      <tip.icon className="h-4 w-4 text-orange-600" />
                    </div>
                    <div>
                      <h4 className={`font-medium text-sm ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                      }`}>{tip.title}</h4>
                      <p className={`text-xs ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>{tip.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Common Mistakes */}
            <div className={`rounded-xl shadow-lg border p-5 hover:shadow-md transition-all ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-700'
                : 'bg-white border-gray-100'
            }`}>
              <h3 className={`text-lg font-semibold mb-4 flex items-center ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                  theme === 'dark' ? 'bg-red-900 bg-opacity-30' : 'bg-red-100'
                }`}>
                  <AlertCircle className="h-4 w-4 text-red-600" />
                </div>
                Avoid These
              </h3>
              <div className="space-y-4">
                {commonMistakes.map((item, index) => (
                  <div key={index} className={`border-l-4 pl-3 transition-colors ${
                    theme === 'dark'
                      ? 'border-red-600 hover:border-red-500'
                      : 'border-red-200 hover:border-red-300'
                  }`}>
                    <h4 className={`font-medium text-sm mb-1 ${
                      theme === 'dark' ? 'text-red-400' : 'text-red-800'
                    }`}>❌ {item.mistake}</h4>
                    <p className={`text-xs ${
                      theme === 'dark' ? 'text-green-400' : 'text-green-700'
                    }`}>✅ {item.fix}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Practice CTA */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl p-5 text-white shadow-lg">
              <h3 className="text-lg font-semibold mb-3">Ready to Practice?</h3>
              <p className={`text-sm mb-4 ${
                theme === 'dark' ? 'text-blue-100' : 'text-blue-100'
              }`}>Apply what you've learned with our AI-powered interview simulator</p>
              <button
                onClick={() => navigate('/interview-setup')}
                className={`w-full px-4 py-2 rounded-lg font-medium transition-colors duration-200 shadow-md ${
                  theme === 'dark'
                    ? 'bg-white text-blue-600 hover:bg-gray-100'
                    : 'bg-white text-blue-600 hover:bg-gray-50'
                }`}
              >
                Start Practice Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewGuide;