import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('adminId');
    localStorage.removeItem('hotelId');
    navigate('/');
  };

  // Fonction pour vérifier si le lien est actif
  const isActive = (path) => {
    return location.pathname === path;
  };

  // Fonction pour obtenir les classes CSS selon l'état actif
  const getButtonClass = (path) => {
    const baseClass = "flex items-center px-4 py-2 rounded-lg transition-all duration-200 font-elegant font-medium";
    
    if (isActive(path)) {
      return `${baseClass} bg-primary-50 text-primary-700 border border-primary-200 shadow-sm`;
    }
    
    return `${baseClass} text-warm-700 hover:text-primary-700 hover:bg-primary-50`;
  };

  return (
    <nav className="bg-white/95 backdrop-blur-sm shadow-lg border-b border-primary-200/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-luxury font-bold text-luxury">
                Holidays Pack
              </h1>
              <p className="text-xs text-warm-600 font-elegant">Gestion hôtelière</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:block">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigate('/chambres')}
                className={getButtonClass('/chambres')}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 11h8M8 15h6" />
                </svg>
                Chambres
              </button>

              <button
                onClick={() => navigate('/clients')}
                className={getButtonClass('/clients')}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
                Clients
              </button>

              <button
                onClick={() => navigate('/reservations')}
                className={getButtonClass('/reservations')}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 012-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 01-2 2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 13h4v4H8z" />
                </svg>
                Réservations
              </button>

              <button
                onClick={() => navigate('/chambre-clients')}
                className={getButtonClass('/chambre-clients')}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                Locations
              </button>

              <button
                onClick={() => navigate('/payments')}
                className={getButtonClass('/payments')}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                Budget
              </button>

              <button
                onClick={() => navigate('/chatbox')}
                className={getButtonClass('/chatbox')}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Assistant
              </button>
            </div>
          </div>

          {/* Logout Button */}
          <div className="flex items-center">
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 bg-warm-100 text-warm-800 hover:bg-warm-200 hover:text-warm-900 font-elegant font-medium rounded-lg border border-warm-300 hover:border-warm-400 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 17l5-5-5-5M21 12H9m4 8H7a2 2 0 01-2-2V6a2 2 0 012-2h6" />
              </svg>
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;