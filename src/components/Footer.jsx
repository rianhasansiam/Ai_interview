import { Brain, Mail, Phone, MapPin, Twitter,X, Linkedin, Github, Facebook, Youtube, Instagram } from 'lucide-react';
import { BsTiktok } from 'react-icons/bs';
import { useTheme } from './ThemeContext';

const Footer = () => {
  const { theme } = useTheme();
  
  return (
    <footer className={`${theme === 'dark' 
      ? 'bg-transparent border-t-2 border-[#7042F861] text-gray-200' 
      : 'bg-gradient-to-br from-[#1F1F1F] via-gray-800 to-[#1F1F1F] text-white'
    } relative overflow-hidden`}>
      {/* Decorative background elements */}
      {theme === 'light' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-[#003366]/20 to-[#007BFF]/20"></div>
          <div className="absolute top-0 left-0 w-96 h-96 bg-[#003366]/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#007BFF]/10 rounded-full blur-3xl"></div>
        </>
      )}
      
      <div className="relative max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-8 xs:py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 xs:gap-7 sm:gap-8">
          {/* Company Info */}
          <div className="space-y-3 xs:space-y-4">
            <div className="flex items-center space-x-2 xs:space-x-3">
              <div className="bg-white w-12 h-12 xs:w-14 xs:h-14 rounded-lg shadow-lg">
                <img src='https://i.ibb.co/NgqZL5Rz/interviwai-removebg-preview.png' className="w-full mt-1.5 xs:mt-2 text-white" />
              </div>
              <span className={`text-lg xs:text-xl font-bold ${theme === 'dark' 
                ? 'gradient-text-dark' 
                : 'bg-[#007BFF] bg-clip-text text-transparent'
              }`}>Your Interview</span>
            </div>
            <p className="text-gray-300 text-xs xs:text-sm leading-relaxed">
              Empowering professionals to ace their interviews with AI-powered practice sessions and personalized feedback.
            </p>
            <p className={`${theme === 'dark' 
              ? 'gradient-text-dark' 
              : 'bg-[#007BFF] bg-clip-text text-transparent'
            } text-xs xs:text-sm font-medium`}>-From Practice to Placement</p>
            <div className="flex flex-wrap gap-2 xs:gap-3 sm:space-x-4">
              <a target='_blank' href="https://www.facebook.com/share/199jmWQMMG/" className={`${theme === 'dark' 
                ? 'text-gray-400 hover:text-purple-500' 
                : 'text-gray-400 hover:text-[#007BFF]'
              } transition-all duration-300 transform hover:scale-110 p-1.5 xs:p-2 rounded-lg hover:bg-[#003366]/10`}>
                <Facebook className="h-4 w-4 xs:h-5 xs:w-5" />
              </a>
              <a target='_blank' href="https://www.linkedin.com/showcase/your-interview/" className={`${theme === 'dark' 
                ? 'text-gray-400 hover:text-cyan-500' 
                : 'text-gray-400 hover:text-[#007BFF]'
              } transition-all duration-300 transform hover:scale-110 p-1.5 xs:p-2 rounded-lg hover:bg-[#003366]/10`}>
                <Linkedin className="h-4 w-4 xs:h-5 xs:w-5" />
              </a>
              <a target='_blank' href="https://www.youtube.com/channel/UCwxA4o3JJS0Myd9IioVxfog" className="text-gray-400 hover:text-[#FF4D4F] transition-all duration-300 transform hover:scale-110 p-1.5 xs:p-2 rounded-lg hover:bg-red-600/10">
                <Youtube className="h-4 w-4 xs:h-5 xs:w-5" />
              </a>
              <a target='_blank' href="https://www.instagram.com/your_interview01" className="text-gray-400 hover:text-[#FF4D4F] transition-all duration-300 transform hover:scale-110 p-1.5 xs:p-2 rounded-lg hover:bg-red-600/10">
                <Instagram className="h-4 w-4 xs:h-5 xs:w-5" />
              </a>
              <a target='_blank' href="https://x.com/YourInterview10" className="text-gray-400 hover:text-[#FF4D4F] transition-all duration-300 transform hover:scale-110 p-1.5 xs:p-2 rounded-lg hover:bg-red-600/10">
                <X  className="h-4 w-4 xs:h-5 xs:w-5" />
              </a>
              <a target='_blank' href="https://www.tiktok.com/@yourinterview10?lang=en" className="text-gray-400 hover:text-[#FF4D4F] transition-all duration-300 transform hover:scale-110 p-1.5 xs:p-2 rounded-lg hover:bg-red-600/10">
                <BsTiktok className="h-4 w-4 xs:h-5 xs:w-5"/>
              </a>
            </div>
          </div>

          {/* Product */}
          {/* <div className="space-y-4">
            <h3 className="text-lg font-semibold">Product</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Features
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">
                  API
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Integrations
                </a>
              </li>
            </ul>
          </div> */}

          {/* Company */}
          <div className="space-y-3 xs:space-y-4">
            <h3 className="text-base xs:text-lg font-semibold bg-[#007BFF] bg-clip-text text-transparent">Company</h3>
            <ul className="space-y-1.5 xs:space-y-2">
              <li>
                <a href="/privacy-policy" className="text-gray-300 hover:text-[#007BFF] transition-all duration-300 text-xs xs:text-sm hover:translate-x-1 inline-block">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/refund-policy" className="text-gray-300 hover:text-[#007BFF] transition-all duration-300 text-xs xs:text-sm hover:translate-x-1 inline-block">
                  Refund Policy
                </a>
              </li>
              <li>
                <a href="/user-conditions" className="text-gray-300 hover:text-[#007BFF] transition-all duration-300 text-xs xs:text-sm hover:translate-x-1 inline-block">
                  User Conditions
                </a>
              </li>
              <li>
                <a href="/affiliate-policy" className="text-gray-300 hover:text-[#007BFF] transition-all duration-300 text-xs xs:text-sm hover:translate-x-1 inline-block">
                  Affiliate Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3 xs:space-y-4">
            <h3 className="text-base xs:text-lg font-semibold bg-[#007BFF] bg-clip-text text-transparent">Contact</h3>
            <ul className="space-y-2.5 xs:space-y-3">
              <li className="flex items-center space-x-2 xs:space-x-3 group">
                <Mail className="h-3.5 w-3.5 xs:h-4 xs:w-4 text-[#007BFF] group-hover:scale-110 transition-transform duration-300 flex-shrink-0" />
                <span className="text-gray-300 text-xs xs:text-sm group-hover:text-[#007BFF] transition-colors duration-300 break-all">official@byteblooper.com</span>
              </li>
              <li className="flex items-center space-x-2 xs:space-x-3 group">
                <Phone className="h-3.5 w-3.5 xs:h-4 xs:w-4 text-[#003366] group-hover:scale-110 transition-transform duration-300 flex-shrink-0" />
                <span className="text-gray-300 text-xs xs:text-sm group-hover:text-[#003366] transition-colors duration-300">+880 1627-076527</span>
              </li>
              <li className="flex items-start space-x-2 xs:space-x-3 group">
                <MapPin className="h-3.5 w-3.5 xs:h-4 xs:w-4 text-green-400 mt-0.5 group-hover:scale-110 transition-transform duration-300 flex-shrink-0" />
                <span className="text-gray-300 text-xs xs:text-sm group-hover:text-green-400 transition-colors duration-300">
                  House 143, Road 4, New DOHS, Mohakhali<br />
                  Dhaka, Bangladesh
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-8 xs:mt-10 sm:mt-12 pt-6 xs:pt-7 sm:pt-8 flex md:flex-row justify-center items-center">
          <p className="text-gray-400 text-xs xs:text-sm mb-4 md:mb-0 text-center">
            © 2024 Interview AI. All rights reserved. | Powered by{" "}
            <span className="bg-[#007BFF] bg-clip-text text-transparent font-semibold">
              Byteblooper Team
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;