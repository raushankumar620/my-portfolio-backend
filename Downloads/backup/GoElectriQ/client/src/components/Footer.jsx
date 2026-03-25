import React from 'react';
import { Facebook, Twitter, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';

const Footer = ({ darkMode }) => {
  const { theme } = useTheme();
  const isDarkMode = typeof darkMode === 'boolean' ? darkMode : theme === 'dark';

  return (
    <footer
      id="contact"
      className={`w-full px-5 md:px-16 py-10 md:py-14 ${
        isDarkMode
          ? 'bg-gradient-to-b from-gray-950 via-gray-900 to-black text-white'
          : 'bg-gradient-to-b from-white via-slate-50 to-slate-100 text-slate-900'
      } border-t transition-all duration-300`}
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 mb-8 md:mb-12">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-blue-500 bg-clip-text text-transparent flex items-center gap-2">
              Goelectriq
            </h3>

            <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-slate-600'}`}>
              Explore Jaipur with eco-friendly EV rides. Affordable, smart and
              sustainable mobility for everyone.
            </p>

            <div className="flex gap-4 pt-2">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <Icon
                  key={i}
                  className={`cursor-pointer text-lg transition transform hover:scale-110 ${
                    isDarkMode
                      ? 'text-gray-400 hover:text-emerald-400'
                      : 'text-slate-500 hover:text-emerald-500'
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4 text-emerald-400">Services</h4>

            <ul className={`space-y-3 text-sm ${isDarkMode ? 'text-gray-400' : 'text-slate-600'}`}>
              <li className="cursor-pointer hover:text-emerald-400 transition-all duration-200 hover:translate-x-1">
                <Link to="/local-ride">City Rides</Link>
              </li>
              <li className="cursor-pointer hover:text-emerald-400 transition-all duration-200 hover:translate-x-1">
                <Link to="/airport-ride">Airport Transfers</Link>
              </li>
              <li className="cursor-pointer hover:text-emerald-400 transition-all duration-200 hover:translate-x-1">
                <Link to="/tour-packages">Tour Packages</Link>
              </li>
              <li className="cursor-pointer hover:text-emerald-400 transition-all duration-200 hover:translate-x-1">
                <Link to="/corporate-booking">Corporate Booking</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4 text-blue-400">Quick Links</h4>

            <ul className={`space-y-3 text-sm ${isDarkMode ? 'text-gray-400' : 'text-slate-600'}`}>
              <li className="cursor-pointer hover:text-blue-400 transition-all duration-200 hover:translate-x-1">
                <Link to="/refund-policy">Refund Policy</Link>
              </li>
              <li className="cursor-pointer hover:text-blue-400 transition-all duration-200 hover:translate-x-1">
                <Link to="/driver-policy">Driver Partner Policy</Link>
              </li>
              <li className="cursor-pointer hover:text-blue-400 transition-all duration-200 hover:translate-x-1">
                <Link to="/privacy-policy">Privacy Policy</Link>
              </li>
              <li className="cursor-pointer hover:text-blue-400 transition-all duration-200 hover:translate-x-1">
                <Link to="/terms-of-service">Terms of Service</Link>
              </li>
              <li className="cursor-pointer hover:text-blue-400 transition-all duration-200 hover:translate-x-1">
                <a href="#contact">Contact Us</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4 text-purple-400">Contact Us</h4>

            <div className={`space-y-3 text-sm mb-6 ${isDarkMode ? 'text-gray-400' : 'text-slate-600'}`}>
              <p>Jaipur, Rajasthan</p>
              <p>+91 98765 43210</p>
              <p>support@goelectriq.com</p>
            </div>

            <p className={`text-xs mb-3 ${isDarkMode ? 'text-gray-500' : 'text-slate-500'}`}>
              Get travel updates and offers
            </p>

            <div
              className={`flex items-center rounded-xl overflow-hidden border transition ${
                isDarkMode
                  ? 'bg-gray-800 border-gray-700 focus-within:border-emerald-500'
                  : 'bg-white border-slate-200 focus-within:border-emerald-400'
              }`}
            >
              <input
                type="email"
                placeholder="Enter your email"
                className={`flex-1 px-3 py-2 text-sm outline-none bg-transparent ${
                  isDarkMode
                    ? 'text-white placeholder-gray-500'
                    : 'text-slate-800 placeholder-slate-400'
                }`}
              />

              <button className="bg-gradient-to-r from-emerald-500 to-blue-600 px-4 py-2 text-white hover:scale-105 transition">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        <div className={`border-t mb-4 md:mb-6 ${isDarkMode ? 'border-gray-800' : 'border-slate-200'}`} />

        <div className="flex flex-col md:flex-row justify-between items-center gap-3 text-xs">
          <p className={`${isDarkMode ? 'text-gray-500' : 'text-slate-500'}`}>
            Copyright 2026 Goelectriq. All rights reserved.
          </p>

          <p className={`${isDarkMode ? 'text-gray-500' : 'text-slate-500'}`}>
            Made for sustainable travel in Jaipur
          </p>

          <div className="flex gap-4">
            <Link to="/privacy-policy" className="cursor-pointer hover:text-emerald-400 transition">Privacy</Link>
            <Link to="/terms-of-service" className="cursor-pointer hover:text-emerald-400 transition">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
