import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Lightbulb, 
  FileText, 
  User, 
  Briefcase, 
  GraduationCap, 
  Award, 
  Star, 
  Download,
  Eye,
  AlertCircle,
  Target,
  Clock,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building,
  TrendingUp,
  Code,
  Palette,
  MessageCircle,
  Zap
} from 'lucide-react';
import { useTheme } from '../components/ThemeContext';

const CVWritingGuide = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('rules');

  const cvSections = [
    {
      title: "Personal Information",
      icon: User,
      color: "blue",
      rules: [
        "Include full name, phone number, email, and location (city, state)",
        "Use a professional email address",
        "Add LinkedIn profile URL if available",
        "Skip personal details like age, marital status, or photo (unless required)",
        "Keep it concise - 2-3 lines maximum"
      ],
      example: {
        good: `Rian Hasan Siam
Email: rianhasan@email.com | Phone: (555) 123-4567
Location: Mirpur-1, Dhaka | LinkedIn: linkedin.com/in/rianhasansiam`,
        bad: `Rian Hasan Siam, 28 years old, married
rianhasan@email.com | (555) 123-4567
123 Main Street, Apartment 4B, Bangladesh, 1216
Single, no kids, loves pizza`
      }
    },
    {
      title: "Professional Summary",
      icon: Target,
      color: "green",
      rules: [
        "Write 2-3 sentences highlighting your key qualifications",
        "Tailor it to the specific job you're applying for",
        "Include years of experience and main skills",
        "Avoid generic statements like 'hard-working' or 'team player'",
        "Use action words and quantifiable achievements"
      ],
      example: {
        good: `Experienced Frontend Developer with 5+ years building responsive web applications using React, TypeScript, and modern JavaScript. Proven track record of improving user experience by 40% and leading cross-functional teams to deliver projects 20% ahead of schedule.`,
        bad: `I am a hard-working and dedicated individual looking for opportunities to grow in the tech industry. I am a team player who loves to learn new things and face challenges.`
      }
    },
    {
      title: "Work Experience",
      icon: Briefcase,
      color: "purple",
      rules: [
        "List experiences in reverse chronological order",
        "Include company name, job title, dates, and location",
        "Use bullet points with action verbs (achieved, developed, led)",
        "Quantify achievements with numbers and percentages",
        "Focus on accomplishments, not just responsibilities",
        "Keep descriptions relevant to the job you're applying for"
      ],
      example: {
        good: `Senior Frontend Developer | TechCorp Inc. | Jan 2022 - Present | San Francisco, CA
• Developed and maintained 5+ React applications serving 100K+ monthly users
• Improved application performance by 35% through code optimization and lazy loading
• Led a team of 4 developers in implementing new features, reducing delivery time by 25%
• Collaborated with UX designers to create responsive interfaces, increasing user satisfaction by 40%`,
        bad: `Frontend Developer | Some Company | 2022 - Now
• Worked on websites
• Used React and JavaScript
• Attended meetings
• Helped with various projects
• Was responsible for coding`
      }
    },
    {
      title: "Education",
      icon: GraduationCap,
      color: "indigo",
      rules: [
        "List degree, institution, graduation year, and location",
        "Include GPA only if it's 3.5 or higher",
        "Add relevant coursework, projects, or honors if applicable",
        "For recent graduates, include more details; for experienced professionals, keep it brief",
        "List in reverse chronological order"
      ],
      example: {
        good: `Bachelor of Science in Computer Science
Stanford University, Stanford, CA | Graduated: May 2020
GPA: 3.8/4.0 | Dean's List: Fall 2019, Spring 2020
Relevant Coursework: Data Structures, Algorithms, Database Systems, Web Development`,
        bad: `Computer Science Degree
Stanford University, 2020
Took some programming classes, learned about computers`
      }
    },
    {
      title: "Skills",
      icon: Zap,
      color: "orange",
      rules: [
        "Organize skills into categories (Technical, Languages, Soft Skills)",
        "List only skills relevant to the job",
        "Be honest about your proficiency level",
        "Include both hard and soft skills",
        "Use keywords from the job description",
        "Keep the list concise and scannable"
      ],
      example: {
        good: `Technical Skills:
• Programming: JavaScript, TypeScript, Python, Java
• Frontend: React, Vue.js, HTML5, CSS3, Sass
• Backend: Node.js, Express, Django, PostgreSQL
• Tools: Git, Docker, AWS, Jenkins, Figma

Soft Skills: Leadership, Project Management, Cross-functional Collaboration, Problem-solving`,
        bad: `Skills:
JavaScript, HTML, CSS, React, Node.js, Python, Java, C++, PHP, Ruby, Angular, Vue, SQL, MongoDB, PostgreSQL, AWS, Azure, Docker, Kubernetes, Git, Jenkins, Figma, Photoshop, Excel, Word, PowerPoint, Communication, Leadership, Teamwork, Problem-solving, Time Management, Creativity, Adaptability`
      }
    }
  ];

  const generalRules = [
    {
      icon: FileText,
      title: "Format & Length",
      description: "Keep it to 1-2 pages, use consistent formatting, and choose readable fonts (Arial, Calibri, or Times New Roman, 10-12pt)"
    },
    {
      icon: Eye,
      title: "Readability",
      description: "Use bullet points, white space, and clear headings. Avoid dense paragraphs and ensure good visual hierarchy"
    },
    {
      icon: Target,
      title: "Tailoring",
      description: "Customize your CV for each job application. Use keywords from the job description and highlight relevant experience"
    },
    {
      icon: Clock,
      title: "Proofreading",
      description: "Check for spelling, grammar, and formatting errors. Have someone else review it before sending"
    },
    {
      icon: TrendingUp,
      title: "Achievements Focus",
      description: "Emphasize accomplishments over responsibilities. Use numbers, percentages, and specific results"
    },
    {
      icon: AlertCircle,
      title: "What to Avoid",
      description: "Skip personal photos, irrelevant hobbies, salary information, and references (say 'available upon request')"
    }
  ];

  const actionVerbs = [
    "Achieved", "Developed", "Led", "Improved", "Created", "Managed", "Designed", "Implemented",
    "Optimized", "Increased", "Reduced", "Collaborated", "Delivered", "Streamlined", "Spearheaded",
    "Mentored", "Coordinated", "Executed", "Established", "Transformed", "Innovated", "Facilitated"
  ];

  const commonMistakes = [
    {
      mistake: "Using 'Responsible for...' instead of action verbs",
      fix: "Use strong action verbs like 'Led', 'Developed', 'Achieved'"
    },
    {
      mistake: "Including irrelevant work experience",
      fix: "Focus on experience relevant to the job you're applying for"
    },
    {
      mistake: "Listing duties instead of achievements",
      fix: "Highlight what you accomplished, not just what you did"
    },
    {
      mistake: "Using generic objective statements",
      fix: "Write a tailored professional summary instead"
    },
    {
      mistake: "Poor formatting and inconsistent styling",
      fix: "Use consistent fonts, spacing, and formatting throughout"
    },
    {
      mistake: "Including too much personal information",
      fix: "Stick to professional contact information only"
    }
  ];

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#030203]' : 'bg-gradient-to-br from-blue-50/50 via-white to-green-50/50'}`}>
      {/* Header */}
      <div className={`${theme === 'dark' ? 'bg-[#1a1a1a]/80 border-gray-700' : 'bg-white/80 border-blue-100'} backdrop-blur-sm shadow-sm border-b`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className={`flex items-center ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'} transition-colors duration-200`}
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back
            </button>
            <div className="text-center flex-1">
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                CV Writing Guide
              </h1>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mt-2`}>Complete guide to writing a professional CV</p>
            </div>
            <div className="w-20"></div> {/* Spacer for centering */}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Tab Navigation */}
        <div className={`flex flex-wrap gap-2 mb-8 ${theme === 'dark' ? 'bg-[#1a1a1a] border border-gray-700' : 'bg-white'} rounded-xl p-2 shadow-lg`}>
          <button
            onClick={() => setActiveTab('rules')}
            className={`flex-1 min-w-0 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
              activeTab === 'rules'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : theme === 'dark'
                  ? 'text-gray-300 hover:text-blue-400 hover:bg-gray-800'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <FileText className="h-4 w-4 inline mr-2" />
            General Rules
          </button>
          <button
            onClick={() => setActiveTab('sections')}
            className={`flex-1 min-w-0 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
              activeTab === 'sections'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : theme === 'dark'
                  ? 'text-gray-300 hover:text-blue-400 hover:bg-gray-800'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <Briefcase className="h-4 w-4 inline mr-2" />
            CV Sections
          </button>
          <button
            onClick={() => setActiveTab('mistakes')}
            className={`flex-1 min-w-0 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
              activeTab === 'mistakes'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : theme === 'dark'
                  ? 'text-gray-300 hover:text-blue-400 hover:bg-gray-800'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <AlertCircle className="h-4 w-4 inline mr-2" />
            Common Mistakes
          </button>
        </div>

        {/* Content */}
        {activeTab === 'rules' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generalRules.map((rule, index) => (
                <div key={index} className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700' : 'bg-white border-gray-100'} rounded-xl p-6 shadow-lg border hover:shadow-xl transition-all duration-300`}>
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                      <rule.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'} ml-4`}>{rule.title}</h3>
                  </div>
                  <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} leading-relaxed`}>{rule.description}</p>
                </div>
              ))}
            </div>

            {/* Action Verbs Section */}
            <div className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700' : 'bg-white border-gray-100'} rounded-xl p-6 shadow-lg border`}>
              <h3 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'} mb-4 flex items-center`}>
                <Zap className="h-6 w-6 text-orange-500 mr-3" />
                Powerful Action Verbs
              </h3>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-6`}>Use these strong action verbs to make your CV more impactful:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                {actionVerbs.map((verb, index) => (
                  <div key={index} className={`${theme === 'dark' ? 'bg-orange-900/20 border-orange-800' : 'bg-gradient-to-r from-orange-50 to-red-50 border-orange-200'} border rounded-lg px-3 py-2 text-center`}>
                    <span className={`${theme === 'dark' ? 'text-orange-300' : 'text-orange-700'} font-medium`}>{verb}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sections' && (
          <div className="space-y-8">
            {cvSections.map((section, index) => (
              <div key={index} className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700' : 'bg-white border-gray-100'} rounded-xl shadow-lg border overflow-hidden`}>
                <div className={`bg-gradient-to-r from-${section.color}-500 to-${section.color}-600 p-6`}>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <section.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white ml-4">{section.title}</h3>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="mb-6">
                    <h4 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'} mb-3`}>Key Rules:</h4>
                    <ul className="space-y-2">
                      {section.rules.map((rule, ruleIndex) => (
                        <li key={ruleIndex} className="flex items-start">
                          <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className={`${theme === 'dark' ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'} border rounded-lg p-4`}>
                      <div className="flex items-center mb-3">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <h5 className={`font-semibold ${theme === 'dark' ? 'text-green-300' : 'text-green-800'}`}>Good Example</h5>
                      </div>
                      <pre className={`text-sm ${theme === 'dark' ? 'text-green-300' : 'text-green-700'} whitespace-pre-wrap font-mono leading-relaxed`}>
                        {section.example.good}
                      </pre>
                    </div>

                    <div className={`${theme === 'dark' ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'} border rounded-lg p-4`}>
                      <div className="flex items-center mb-3">
                        <XCircle className="h-5 w-5 text-red-600 mr-2" />
                        <h5 className={`font-semibold ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>Bad Example</h5>
                      </div>
                      <pre className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-700'} whitespace-pre-wrap font-mono leading-relaxed`}>
                        {section.example.bad}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'mistakes' && (
          <div className="space-y-6">
            <div className={`${theme === 'dark' ? 'bg-[#1a1a1a] border-gray-700' : 'bg-white border-gray-100'} rounded-xl p-6 shadow-lg border`}>
              <h3 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'} mb-6 flex items-center`}>
                <AlertCircle className="h-6 w-6 text-red-500 mr-3" />
                Common CV Mistakes to Avoid
              </h3>
              <div className="space-y-4">
                {commonMistakes.map((item, index) => (
                  <div key={index} className={`${theme === 'dark' ? 'border-gray-700 hover:bg-gray-800/30' : 'border-gray-200 hover:bg-gray-50'} border rounded-lg p-4 hover:shadow-md transition-all duration-200`}>
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className={`w-8 h-8 ${theme === 'dark' ? 'bg-red-900/30' : 'bg-red-100'} rounded-full flex items-center justify-center`}>
                          <XCircle className="h-5 w-5 text-red-500" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-semibold ${theme === 'dark' ? 'text-red-300' : 'text-red-800'} mb-2`}>❌ Mistake:</h4>
                        <p className={`${theme === 'dark' ? 'text-red-400' : 'text-red-700'} mb-3`}>{item.mistake}</p>
                        <h4 className={`font-semibold ${theme === 'dark' ? 'text-green-300' : 'text-green-800'} mb-2`}>✅ Fix:</h4>
                        <p className={`${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>{item.fix}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Tips */}
            <div className={`${theme === 'dark' ? 'bg-gradient-to-r from-blue-900/30 to-indigo-900/30 border-blue-800' : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'} rounded-xl p-6 border`}>
              <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-blue-300' : 'text-blue-800'} mb-4 flex items-center`}>
                <Lightbulb className="h-5 w-5 text-yellow-500 mr-2" />
                Quick Tips for Success
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className={`flex items-center ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                    <Star className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>Use keywords from the job description</span>
                  </div>
                  <div className={`flex items-center ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                    <Star className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>Quantify your achievements with numbers</span>
                  </div>
                  <div className={`flex items-center ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                    <Star className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>Keep it concise and relevant</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className={`flex items-center ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                    <Star className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>Proofread multiple times</span>
                  </div>
                  <div className={`flex items-center ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                    <Star className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>Use a professional email address</span>
                  </div>
                  <div className={`flex items-center ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                    <Star className="h-4 w-4 mr-2 text-yellow-500" />
                    <span>Save as PDF to preserve formatting</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-12 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">Ready to Create Your Perfect CV?</h3>
            <p className="text-blue-100 mb-6">Use our CV Compatibility Analyzer to check how well your CV matches job requirements</p>
            <button
              onClick={() => navigate('/cv-compatability')}
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors duration-200 shadow-lg"
            >
              Analyze My CV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVWritingGuide;
