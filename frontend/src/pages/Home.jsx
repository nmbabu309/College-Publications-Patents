import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, ArrowRight, Sparkles, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import PublicationsTable from '../components/data/PublicationsTable';
import LoginModal from '../components/auth/LoginModal';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const tableRef = useRef();

  // Smooth scroll to patents section with header offset
  const handleScrollToPatents = () => {
    const patentsSection = document.getElementById('patents');
    const header = document.querySelector('header');

    if (patentsSection && header) {
      const headerHeight = header.offsetHeight;
      const elementPosition = patentsSection.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - headerHeight - 20; // 20px extra padding

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // Handle refresh with animation
  const handleRefresh = async () => {
    if (!tableRef.current || isRefreshing) return;

    setIsRefreshing(true);
    try {
      await tableRef.current.refresh();
    } catch (error) {
      console.error('Failed to refresh:', error);
      toast.error('Failed to refresh data');
    } finally {
      // Keep animation running for at least 600ms for smooth visual feedback
      setTimeout(() => setIsRefreshing(false), 600);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 z-0">
            <img
              src="/NRI.jpeg"
              alt="Background"
              className="w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900/65 via-slate-900/60 to-slate-900/65" />

            {/* Glow effects */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl opacity-30" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl opacity-30" />
          </div>

          <div className="relative z-10 container-custom py-16 md:py-24 lg:py-32">
            <div className="max-w-4xl mx-auto text-center space-y-8">
              {/* Badge */}
              <motion.a
                href="https://www.nriit.edu.in"
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-indigo-200 text-sm font-semibold shadow-lg hover:bg-white/15 transition-all group"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400"></span>
                </span>
                <span>NRI Institute of Technology</span>
                <Sparkles size={16} className="group-hover:rotate-12 transition-transform" />
              </motion.a>

              {/* Main Heading */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1, duration: 0.6 }}
              >
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">
                  Faculty{' '}
                  <span className="text-gradient bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                    Patents
                  </span>{' '}
                  Portal
                </h1>
              </motion.div>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="max-w-2xl mx-auto text-base md:text-lg lg:text-xl text-gray-300 leading-relaxed"
              >
                A centralized repository for accessing and managing research patents, innovations, and academic contributions by our esteemed faculty.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
              >
                <button
                  onClick={handleScrollToPatents}
                  className="group px-8 py-4 bg-white text-gray-900 rounded-xl font-semibold shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 flex items-center gap-2 text-base"
                >
                  View All Patents
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => {
                    if (isAuthenticated) {
                      navigate('/upload');
                    } else {
                      setIsLoginOpen(true);
                    }
                  }}
                  className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white border-2 border-white/30 rounded-xl font-semibold backdrop-blur-sm transition-all transform hover:-translate-y-1 text-base"
                >
                  Manage Entries
                </button>
              </motion.div>
            </div>
          </div>

          {/* Bottom Wave */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg className="w-full h-12 md:h-16 fill-gray-50" viewBox="0 0 1200 120" preserveAspectRatio="none">
              <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
            </svg>
          </div>
        </section>

        {/* Data Table Section */}
        <motion.section
          id="patents"
          className="container-custom py-12 md:py-16 space-y-6"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* Section Header */}
          <motion.div
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                Published Patents
              </h2>
              <p className="text-gray-600 mt-1">
                Browse all faculty research patents and innovations
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="btn btn-secondary shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                title="Refresh data"
              >
                <RefreshCw
                  size={18}
                  className={isRefreshing ? 'animate-spin' : ''}
                />
              </button>
              <a
                href="/form/downloadExcel"
                target="_blank"
                download
                className="btn btn-secondary shadow-sm hover:shadow-md"
              >
                <Download size={18} />
                <span>Export Data</span>
              </a>
            </div>
          </motion.div>

          {/* Table */}
          <PublicationsTable ref={tableRef} />
        </motion.section>
      </main>

      <Footer />
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
    </div>
  );
};

export default Home;