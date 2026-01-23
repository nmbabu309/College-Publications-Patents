import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, Upload, BookOpen, Menu, X, User, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import LoginModal from '../auth/LoginModal';
import { AnimatePresence, motion } from 'framer-motion';

const Header = () => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${isScrolled
          ? 'glass bg-white/90 shadow-md border-b border-gray-200/50'
          : 'bg-white/80 backdrop-blur-md border-b border-gray-200/30'
          }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-[87px] md:h-[95px] flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4">
            {/* College Logo */}
            <div className="w-11 h-11 md:w-14 md:h-14 bg-gradient-to-br from-gray-50 to-white rounded-xl flex items-center justify-center border border-gray-200/60 overflow-hidden shrink-0 shadow-sm hover:shadow-md transition-shadow">
              <img src="/NRI-logo.png" alt="NRI Institute Logo" className="w-full h-full object-contain" />
            </div>

            <div className="h-8 w-px bg-gray-300/50 mx-1 hidden sm:block"></div>

            <Link
              to="/"
              className="flex items-center gap-2 group"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <div className="flex flex-col">
                <span className="font-heading font-bold text-xs sm:text-sm md:text-base lg:text-lg leading-tight text-gray-900 line-clamp-1 group-hover:text-primary-600 transition-colors">
                  NRI Institute of Technology
                </span>
                <span className="text-[10px] md:text-xs text-gray-500 font-medium hidden sm:block">
                  Faculty Patents Portal
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-3">
            {/* If user is logged in */}
            {isAuthenticated ? (
              <>
                {/* User email badge */}
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-full border border-gray-200/60 shadow-sm">
                  <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
                    <User size={14} className="text-primary-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-700 truncate max-w-[150px]">
                    {user?.userEmail}
                  </span>
                </div>

                {isAdmin && (
                  <Link to="/admin-dashboard" className="btn btn-secondary">
                    <Building2 size={18} />
                    <span className="hidden lg:inline">Admin Dashboard</span>
                    <span className="lg:hidden">Admin</span>
                  </Link>
                )}

                {/* Upload button */}
                <Link to="/upload" className="btn btn-primary">
                  <Upload size={18} />
                  <span className="hidden lg:inline">Upload Patent</span>
                  <span className="lg:hidden">Upload</span>
                </Link>

                {/* Logout button */}
                <button onClick={handleLogout} className="btn btn-ghost">
                  <LogOut size={18} />
                  <span className="hidden xl:inline">Logout</span>
                </button>
              </>
            ) : (
              /* If user is NOT logged in */
              <button onClick={() => setIsLoginOpen(true)} className="btn btn-primary">
                <LogIn size={18} />
                Faculty Login
              </button>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors active:scale-95"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-gray-200/50 overflow-hidden bg-white/95 backdrop-blur-lg"
            >
              <div className="p-4 space-y-3">
                {isAuthenticated ? (
                  <>
                    <div className="flex items-center gap-3 w-full p-3 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-200/60 shadow-sm mb-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
                        <User size={20} className="text-primary-600" />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">
                          Logged in as
                        </span>
                        <span className="text-sm font-medium text-gray-900 truncate">{user?.userEmail}</span>
                      </div>
                    </div>

                    {isAdmin && (
                      <Link
                        to="/admin-dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-3 w-full p-3.5 bg-gradient-to-r from-indigo-50 to-purple-50 text-primary-700 rounded-xl font-medium shadow-sm hover:shadow-md transition-shadow"
                      >
                        <Building2 size={20} />
                        Admin Dashboard
                      </Link>
                    )}

                    <Link
                      to="/upload"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 w-full p-3.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all hover:from-primary-700 hover:to-primary-800"
                    >
                      <Upload size={20} />
                      Upload Patent
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full p-3.5 text-gray-700 hover:bg-gray-100 rounded-xl font-medium transition-colors"
                    >
                      <LogOut size={20} />
                      Logout
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setIsLoginOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-3 w-full p-3.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all"
                  >
                    <LogIn size={20} />
                    Faculty Login
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </>
  );
};

export default Header;
