import { Menu, X, Brain, User, LogOut, ChevronDown } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { stopSessionRefresh } from '../config';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';
import ThemeToggle from './ThemeToggle';



const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const { isLoggedIn, user, setIsLoggedIn, setUser } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const handleLogout = () => {
    stopSessionRefresh();
    sessionStorage.removeItem('sessionCode');
    sessionStorage.removeItem('djangoToken');
    setIsLoggedIn(false);
    setUser(null);
    navigate('/login');
  };

  return (
    <nav className={`${theme === 'dark' 
      ? 'bg-[#03001417] backdrop-blur-md shadow-lg shadow-[#2A0E61]/50 border-b border-[#7042F861]' 
      : 'bg-white/95 backdrop-blur-lg shadow-lg border-b border-gradient-to-r from-blue-200 to-purple-200'
    } sticky top-0 z-50 transition-all duration-300`}>
      <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 xs:h-15 sm:h-16">
          {/* Logo */}
          <Link to="/" onClick={e => { if (location.pathname === '/') { e.preventDefault(); window.location.reload(); } }} className="focus:outline-none focus:ring-0 border-none outline-none ring-0">
            <div className="flex items-center ">

              <div className={theme === 'dark' ? 'w-8 xs:w-9 sm:w-10 mr-1.5 xs:mr-2 -mt-6 xs:-mt-7 sm:-mt-8 flex items-center justify-center' : 'w-16 xs:w-18 sm:w-20 h-12 xs:h-13 sm:h-14 flex items-center justify-center'  }>
                <img 
                  src={theme === 'dark' 
                    ? 'https://i.ibb.co/bMTGnrnq/new.png' 
                    : 'https://i.ibb.co/NgqZL5Rz/interviwai-removebg-preview.png'
                  } 
                  className="object-fill w-full mt-4 xs:mt-5 sm:mt-6" 
                  alt="InterView AI Logo"
                />
              </div>

              <span className={`text-lg xs:text-xl font-bold ${theme === 'dark' 
                ? 'gradient-text-dark' 
                : 'bg-gradient-to-r from-[#003366] to-[#007BFF] bg-clip-text text-transparent'
              }`}>Your Interview</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `font-semibold transition-all duration-300 px-3 lg:px-5 py-2 lg:py-2.5 rounded-lg lg:rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none transform hover:scale-105 relative overflow-hidden text-sm lg:text-base ${
                  isActive 
                    ? theme === 'dark' 
                      ? 'bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-800 text-white shadow-2xl shadow-purple-500/25 border border-purple-500/30' 
                      : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white shadow-2xl shadow-blue-500/25'
                    : theme === 'dark' 
                      ? 'text-gray-200 hover:bg-gradient-to-r hover:from-purple-600 hover:via-purple-700 hover:to-indigo-800 hover:text-white hover:shadow-xl hover:shadow-purple-500/20 hover:border hover:border-purple-500/30' 
                      : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-600 hover:via-indigo-600 hover:to-purple-700 hover:text-white hover:shadow-xl hover:shadow-blue-500/20'
                }`
              }
              end
              onClick={e => { if (location.pathname === '/') { e.preventDefault(); window.location.reload(); } }}
            >
              Home
            </NavLink>
            <NavLink
              to="/pricing"
              className={({ isActive }) =>
                `font-semibold transition-all duration-300 px-3 lg:px-5 py-2 lg:py-2.5 rounded-lg lg:rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none transform hover:scale-105 relative overflow-hidden text-sm lg:text-base ${
                  isActive 
                    ? theme === 'dark' 
                      ? 'bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-800 text-white shadow-2xl shadow-purple-500/25 border border-purple-500/30' 
                      : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white shadow-2xl shadow-blue-500/25'
                    : theme === 'dark' 
                      ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                      : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                }`
              }
              onClick={e => { if (location.pathname === '/pricing') { e.preventDefault(); window.location.reload(); } }}
            >
              Pricing
            </NavLink>
            {/* <NavLink
              to="/mentors"
              className={({ isActive }) =>
                `font-medium transition-colors px-3 py-2 rounded-lg border-none outline-none ring-0 focus:ring-0 focus:outline-none ${isActive ? 'bg-blue-700 text-white' : 'text-gray-700 hover:bg-blue-700 hover:text-white'}`
              }
              onClick={e => { if (location.pathname === '/mentors') { e.preventDefault(); window.location.reload(); } }}
            >
              Find Your Mentor
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `font-medium transition-colors px-3 py-2 rounded-lg border-none outline-none ring-0 focus:ring-0 focus:outline-none ${isActive ? 'bg-blue-700 text-white' : 'text-gray-700 hover:bg-blue-700 hover:text-white'}`
              }
              onClick={e => { if (location.pathname === '/profile') { e.preventDefault(); window.location.reload(); } }}
            >
              User Profile
            </NavLink> */}
            {/* {isLoggedIn && userRole === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `font-medium transition-colors px-3 py-2 rounded-lg border-none outline-none ring-0 focus:ring-0 focus:outline-none ${isActive ? 'bg-blue-700 text-white' : 'text-gray-700 hover:bg-blue-700 hover:text-white'}`
                }
              >
                Admin Panel
              </NavLink>
            )} */}
            {/* <a href="#" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
              About
            </a> */}
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `font-medium transition-all duration-300 px-3 lg:px-4 py-2 rounded-lg lg:rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none transform hover:scale-105 text-sm lg:text-base ${
                  isActive 
                    ? theme === 'dark' 
                      ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg' 
                      : 'bg-gradient-to-r from-[#003366e5] to-[#007BFF] text-white shadow-lg'
                    : theme === 'dark' 
                      ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                      : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                }`
              }
              onClick={e => { if (location.pathname === '/contact') { e.preventDefault(); window.location.reload(); } }}
            >
              Contact
            </NavLink>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-2 lg:space-x-4">
            <ThemeToggle />
            {!isLoggedIn ? (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `font-semibold transition-all duration-300 px-3 lg:px-5 py-2 lg:py-2.5 rounded-lg lg:rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none transform hover:scale-105 relative overflow-hidden text-sm lg:text-base ${
                      isActive 
                        ? theme === 'dark' 
                          ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-2xl shadow-cyan-500/25 border border-cyan-500/30' 
                          : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-2xl shadow-emerald-500/25'
                        : theme === 'dark' 
                          ? 'text-gray-200 hover:bg-gradient-to-r hover:from-cyan-600 hover:to-blue-600 hover:text-white hover:shadow-xl hover:shadow-cyan-500/20 hover:border hover:border-cyan-500/30' 
                          : 'text-gray-700 hover:bg-gradient-to-r hover:from-emerald-600 hover:to-teal-600 hover:text-white hover:shadow-xl hover:shadow-emerald-500/20'
                    }`
                  }
                >
                  Sign In
                </NavLink>
                <Link 
                  to="/register" 
                  className={`${theme === 'dark' 
                    ? 'bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-800 hover:from-purple-500 hover:via-purple-600 hover:to-indigo-700 text-white px-4 lg:px-6 py-2 lg:py-2.5 rounded-lg lg:rounded-xl shadow-2xl shadow-purple-500/25 border border-purple-500/30 hover:border-purple-400/50' 
                    : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-600 text-white px-4 lg:px-6 py-2 lg:py-2.5 rounded-lg lg:rounded-xl shadow-2xl shadow-blue-500/25'
                  } transition-all duration-500 font-bold transform hover:scale-105 hover:-translate-y-1 relative overflow-hidden text-sm lg:text-base`}
                >
                  <span className="relative z-10">Get Started</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <img
                  src={user?.profile_picture || `https://ui-avatars.com/api/?name=${encodeURIComponent((user?.first_name || '') + ' ' + (user?.last_name || '') || 'User')}&background=6366f1&color=fff`}
                  alt="Profile"
                  className="h-10 w-10 rounded-full object-cover border-2 border-gradient-to-r from-blue-600 to-purple-400 cursor-pointer shadow-lg transform hover:scale-110 transition-all duration-300"
                  onClick={toggleProfileDropdown}
                />
                
                {/* Dropdown Menu */}
                {isProfileDropdownOpen && (
                  <div className={`absolute right-0 mt-2 w-48 ${theme === 'dark' 
                    ? 'bg-[#0a0a0a]/95 backdrop-blur-md border border-purple-500/50' 
                    : 'bg-white/98 backdrop-blur-xl border border-gray-300'
                  } rounded-2xl shadow-2xl py-2 z-50`}>
                    <button
                      className={`flex items-center w-[95%] mx-auto px-4 py-3 ${theme === 'dark' 
                        ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                      } transition-all duration-300 rounded-xl`}
                      onMouseDown={() => {
                        setIsProfileDropdownOpen(false);
                        if (location.pathname === '/profile') {
                          window.location.reload();
                        } else {
                          navigate('/profile');
                        }
                      }}
                    >
                      <User className="h-4 w-4 mr-3" />
                      View Profile
                    </button>
                    <button
                      onMouseDown={() => {
                        handleLogout();
                        setIsProfileDropdownOpen(false);
                      }}
                      className={`flex items-center w-[95%] px-4 py-3 ${theme === 'dark' 
                        ? 'text-gray-300 hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600 hover:text-white' 
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600 hover:text-white'
                      } transition-all duration-300 rounded-xl mx-auto`}
                    >
                      <LogOut className="h-4 w-4 mr-3" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="md:hidden flex gap-2 items-center">
            <ThemeToggle />
            {isLoggedIn && (
              <div className="relative" ref={dropdownRef}>
                <img
                  src={user?.profile_picture || `https://ui-avatars.com/api/?name=${encodeURIComponent((user?.first_name || '') + ' ' + (user?.last_name || '') || 'User')}&background=6366f1&color=fff`}
                  alt="Profile"
                  className="h-10 w-10 rounded-full object-cover border-2 border-blue-600 cursor-pointer"
                  onClick={toggleProfileDropdown}
                />
                
                {/* Mobile Dropdown Menu */}
                {isProfileDropdownOpen && (
                  <div className={`absolute right-0 mt-2 w-40 ${theme === 'dark' 
                    ? 'bg-[#0a0a0a]/95 backdrop-blur-md border border-purple-500/50' 
                    : 'bg-white/98 backdrop-blur-xl border border-gray-300'
                  } rounded-2xl shadow-2xl py-2 z-50`}>
                    <button
                      className={`flex items-center px-3 py-2 ${theme === 'dark' 
                        ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                      } transition-all duration-300 rounded-xl mx-2 text-sm`}
                      onMouseDown={() => {
                        setIsProfileDropdownOpen(false);
                        if (location.pathname === '/profile') {
                          window.location.reload();
                        } else {
                          navigate('/profile');
                        }
                      }}
                    >
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </button>
                    <button
                      onMouseDown={() => {
                        handleLogout();
                        setIsProfileDropdownOpen(false);
                      }}
                      className={`flex items-center w-full px-3 py-2 ${theme === 'dark' 
                        ? 'text-gray-300 hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600 hover:text-white' 
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600 hover:text-white'
                      } transition-all duration-300 rounded-xl mx-2 text-sm text-left`}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
            <button
              onClick={toggleMenu}
              className={`${theme === 'dark' 
                ? 'text-gray-300 hover:text-cyan-400' 
                : 'text-gray-700 hover:text-[#007BFF]'
              } focus:outline-none focus:ring-0 border-none outline-none ring-0 p-1`}
            >
              {isMenuOpen ? <X className="h-5 w-5 xs:h-6 xs:w-6" /> : <Menu className="h-5 w-5 xs:h-6 xs:w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Sidebar Navigation */}
        {isMenuOpen && (
          <div>
            <div className="fixed inset-0 z-40 " onClick={toggleMenu}></div>
            <div className={`fixed top-14 xs:top-15 sm:top-16 rounded-md right-2 xs:right-3 w-56 xs:w-60 p-2.5 xs:p-3 ${theme === 'dark' 
              ? 'bg-[#0a0a0a]/95 backdrop-blur-md border border-purple-500/50' 
              : 'bg-white/98 backdrop-blur-xl border-l border-gradient-to-b from-blue-200 to-purple-200'
            } shadow-2xl z-50 flex flex-col transition-transform duration-300 transform translate-x-full md:translate-x-0`} style={{transform: isMenuOpen ? 'translateX(0)' : 'translateX(100%)'}}>
              <nav className={`flex flex-col space-y-1 ${theme === 'dark' ? 'bg-transparent' : 'bg-white'}`}>
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `font-medium transition-all duration-300 px-3 xs:px-4 py-2.5 xs:py-3 rounded-lg xs:rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none text-sm xs:text-base ${
                      isActive 
                        ? theme === 'dark' 
                          ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg' 
                          : 'bg-gradient-to-r from-[#003366] to-[#007BFF] text-white shadow-lg'
                        : theme === 'dark' 
                          ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                          : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                    }`
                  }
                  end
                  onClick={e => { if (location.pathname === '/') { e.preventDefault(); window.location.reload(); } toggleMenu(); }}
                >
                  Home
                </NavLink>
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `font-medium transition-all duration-300 px-3 xs:px-4 py-2.5 xs:py-3 rounded-lg xs:rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none text-sm xs:text-base ${
                      isActive 
                        ? theme === 'dark' 
                          ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg' 
                          : 'bg-gradient-to-r from-[#003366] to-[#007BFF] text-white shadow-lg'
                        : theme === 'dark' 
                          ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                          : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                    }`
                  }
                  onClick={e => { if (location.pathname === '/profile') { e.preventDefault(); window.location.reload(); } toggleMenu(); }}
                >
                  User Profile
                </NavLink>
                <NavLink
                  to="/pricing"
                  className={({ isActive }) =>
                    `font-medium transition-all duration-300 px-4 py-3 rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none ${
                      isActive 
                        ? theme === 'dark' 
                          ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg' 
                          : 'bg-gradient-to-r from-[#003366] to-[#007BFF] text-white shadow-lg'
                        : theme === 'dark' 
                          ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                          : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                    }`
                  }
                  onClick={e => { if (location.pathname === '/pricing') { e.preventDefault(); window.location.reload(); } toggleMenu(); }}
                >
                  Pricing
                </NavLink>
                
                {/* <NavLink
                  to="/mentors"
                  className={({ isActive }) =>
                    `font-medium transition-colors px-3 py-2 rounded-lg border-none outline-none ring-0 focus:ring-0 focus:outline-none ${isActive ? 'bg-blue-700 text-white' : 'text-gray-700 hover:bg-blue-700 hover:text-white'}`
                  }
                  onClick={e => { if (location.pathname === '/mentors') { e.preventDefault(); window.location.reload(); } toggleMenu(); }}
                >
                  Find Your Mentor
                </NavLink> */}
                {/* <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `font-medium transition-colors px-3 py-2 rounded-lg border-none outline-none ring-0 focus:ring-0 focus:outline-none ${isActive ? 'bg-blue-700 text-white' : 'text-gray-700 hover:bg-blue-700 hover:text-white'}`
                  }
                  onClick={e => { if (location.pathname === '/profile') { e.preventDefault(); window.location.reload(); } toggleMenu(); }}
                >
                  Profile
                </NavLink> */}
                <NavLink
                  to="/contact"
                  className={({ isActive }) =>
                    `font-medium transition-all duration-300 px-4 py-3 rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none ${
                      isActive 
                        ? theme === 'dark' 
                          ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg' 
                          : 'bg-gradient-to-r from-[#003366] to-[#007BFF] text-white shadow-lg'
                        : theme === 'dark' 
                          ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                          : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                    }`
                  }
                  onClick={e => { if (location.pathname === '/contact') { e.preventDefault(); window.location.reload(); } toggleMenu(); }}
                >
                  Contact
                </NavLink>
                {/* {isLoggedIn && userRole === 'admin' && (
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `font-medium transition-colors px-3 py-2 rounded-lg border-none outline-none ring-0 focus:ring-0 focus:outline-none ${isActive ? 'bg-blue-700 text-white' : 'text-gray-700 hover:bg-blue-700 hover:text-white'}`
                    }
                    onClick={toggleMenu}
                  >
                    Admin Panel
                  </NavLink>
                )} */}
                {!isLoggedIn ? (
                  <>
                    <NavLink to="/login" className={({ isActive }) =>
                      `font-medium transition-all duration-300 px-4 py-3 rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none ${
                        isActive 
                          ? theme === 'dark' 
                            ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg' 
                            : 'bg-gradient-to-r from-[#003366] to-[#007BFF] text-white shadow-lg'
                          : theme === 'dark' 
                            ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                            : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                      }`
                    } onClick={() => toggleMenu()}>Sign In</NavLink>
                    <NavLink to="/register" className={({ isActive }) =>
                      `font-medium transition-all duration-300 px-4 py-3 rounded-xl border-none outline-none ring-0 focus:ring-0 focus:outline-none ${
                        isActive 
                          ? theme === 'dark' 
                            ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg' 
                            : 'bg-gradient-to-r from-[#003366] to-[#007BFF] text-white shadow-lg'
                          : theme === 'dark' 
                            ? 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-cyan-500 hover:text-white' 
                            : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#003366] hover:to-[#007BFF] hover:text-white'
                      }`
                    } onClick={() => toggleMenu()}>Get Started</NavLink>
                  </>
                ) : (
                  <button
                    onClick={() => { handleLogout(); toggleMenu(); }}
                    className={`${theme === 'dark' 
                      ? 'text-gray-300 hover:text-red-400 hover:bg-red-900/20' 
                      : 'text-gray-700 hover:text-[#007BFF] hover:bg-red-50'
                    } font-medium transition-colors text-left px-4 py-3 rounded-xl`}
                  >
                    Logout
                  </button>
                )}
              </nav>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;