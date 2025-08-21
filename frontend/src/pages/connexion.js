import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Connexion() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isPressed, setIsPressed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:5000/api/hotels')
      .then(res => res.json())
      .then(data => setHotels(data))
      .catch(() => setMessage('Erreur lors du chargement des hôtels'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      
      if (response.ok) {
        setMessage('Connexion réussie');
        setMessageType('success');
        localStorage.setItem('adminId', data.adminId);
        localStorage.setItem('hotelId', selectedHotel);
        setTimeout(() => navigate('/chambres'), 800);
      } else {
        setMessage(data.message || 'Erreur de connexion');
        setMessageType('error');
      }
    } catch (err) {
      setMessage('Erreur réseau');
      setMessageType('error');
    }
  };

  return (
    <div className="min-h-screen bg-light-golden">
      {/* Image d'en-tête avec style luxury */}
      <div 
        className="relative h-64 bg-cover bg-center"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')"
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-900/10 to-warm-900/20"></div>
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
          <h1 className="text-5xl font-luxury font-bold text-white drop-shadow-lg">Holidays Pack</h1>
          <p className="text-center text-cream-200 font-elegant font-medium text-lg mt-2">Gestion hôtelière de luxe</p>
        </div>
      </div>

      {/* Formulaire de connexion */}
      <div className="flex items-center justify-center px-4 py-12 -mt-8">
        <div className="w-full max-w-md">
          <div className="bg-white/98 backdrop-blur-sm rounded-2xl shadow-2xl border border-primary-200/40 p-10">
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary-400 to-warm-500 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2-2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h2 className="text-2xl font-luxury font-bold text-luxury">Connexion</h2>
              <p className="text-warm-600 font-elegant">Accédez à votre espace de gestion</p>
            </div>

            {message && (
              <div className={`mb-6 p-4 rounded-xl text-sm font-elegant ${
                messageType === 'success' 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="flex items-center text-sm font-elegant font-medium text-warm-700 mb-3">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2-2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Hôtel
                </label>
                <select
                  value={selectedHotel}
                  onChange={e => setSelectedHotel(e.target.value)}
                  required
                  className="bg-white/90 border border-primary-200/50 rounded-xl focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all duration-200 w-full px-4 py-3 font-elegant text-warm-800"
                >
                  <option value="">Sélectionnez votre hôtel</option>
                  {hotels.map(hotel => (
                    <option key={hotel.id_hotel} value={hotel.id_hotel}>
                      {hotel.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="flex items-center text-sm font-elegant font-medium text-warm-700 mb-3">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Identifiant
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  className="bg-white/90 border border-primary-200/50 rounded-xl focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all duration-200 w-full px-4 py-3 font-elegant text-warm-800"
                  placeholder="Votre nom d'utilisateur"
                />
              </div>
              
              <div>
                <label className="flex items-center text-sm font-elegant font-medium text-warm-700 mb-3">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Mot de passe
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="bg-white/90 border border-primary-200/50 rounded-xl focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all duration-200 w-full px-4 py-3 font-elegant text-warm-800"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                onMouseDown={() => setIsPressed(true)}
                onMouseUp={() => setIsPressed(false)}
                onMouseLeave={() => setIsPressed(false)}
                className={`w-full py-4 text-lg font-elegant font-semibold rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center
                  ${isPressed 
                    ? 'bg-gradient-to-r from-warm-600 to-primary-700 text-white scale-95 shadow-2xl' 
                    : 'bg-gradient-to-r from-cream-400 to-primary-500 hover:from-primary-500 hover:to-warm-500 text-white hover:scale-105 hover:shadow-xl'
                  }`}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Se connecter
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-warm-600/80 font-elegant mt-8">
            © 2025 Holidays Pack - L'élégance de l'hospitalité
          </p>
        </div>
      </div>
    </div>
  );
}

export default Connexion;