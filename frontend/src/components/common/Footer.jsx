import { useState } from 'react';
import { Mail, MapPin, Code, ArrowUp } from 'lucide-react';
import DeveloperModal from './DeveloperModal';

const Footer = () => {
  const [isDevOpen, setIsDevOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-t border-gray-700 mt-auto text-gray-400">
        <div className="container-custom py-12 md:py-16">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12">

            {/* Brand & Copyright */}
            <div className="space-y-3 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-lg p-1">
                  <img src="/NRI-logo.png" alt="NRI Institute Logo" className="w-full h-full object-contain" />
                </div>
                <h3 className="text-lg font-bold text-white tracking-wide">
                  NRI INSTITUTE OF TECHNOLOGY
                </h3>
              </div>
              <p className="text-sm text-gray-500">
                &copy; {new Date().getFullYear()} All rights reserved.
              </p>
            </div>

            {/* Contact Info */}
            <div className="flex flex-wrap justify-center gap-6">
              <a
                href="https://maps.app.goo.gl/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-gray-400 hover:text-primary-400 transition-all group"
              >
                <div className="p-2.5 rounded-xl bg-gray-800 text-gray-400 group-hover:bg-primary-500/20 group-hover:text-primary-400 transition-all shadow-sm">
                  <MapPin size={16} />
                </div>
                <span className="group-hover:translate-x-0.5 transition-transform">Eluru Dist, AP</span>
              </a>
              <a
                href="mailto:contact@nriit.edu.in"
                className="flex items-center gap-3 text-sm text-gray-400 hover:text-primary-400 transition-all group"
              >
                <div className="p-2.5 rounded-xl bg-gray-800 text-gray-400 group-hover:bg-primary-500/20 group-hover:text-primary-400 transition-all shadow-sm">
                  <Mail size={16} />
                </div>
                <span className="group-hover:translate-x-0.5 transition-transform">contact@nriit.edu.in</span>
              </a>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={scrollToTop}
                className="p-3 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-1"
                title="Back to top"
              >
                <ArrowUp size={18} />
              </button>
              <button
                onClick={() => setIsDevOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-xl text-sm font-semibold transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
              >
                <Code size={16} />
                <span>Developer</span>
              </button>
            </div>

          </div>
        </div>
      </footer>

      <DeveloperModal isOpen={isDevOpen} onClose={() => setIsDevOpen(false)} />
    </>
  );
};

export default Footer;