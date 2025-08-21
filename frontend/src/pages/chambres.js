import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

function ShowRooms() {
  const [rooms, setRooms] = useState([]);
  const [message, setMessage] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [allOccupations, setAllOccupations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const hotelId = localStorage.getItem('hotelId');
    if (!hotelId) {
      setMessage('Veuillez vous connecter d\'abord.');
      navigate('/');
      return;
    }

    // Récupérer les chambres
    fetch(`http://localhost:5000/api/hotels/${hotelId}/rooms`)
      .then(res => res.json())
      .then(data => setRooms(data))
      .catch(() => setMessage('Erreur lors de la récupération des chambres'));
  }, [navigate]);

  const fetchAllOccupations = async (hotelId) => {
    try {
      const occupations = [];
      
      // Pour chaque chambre, récupérer ses détails avec les occupations
      if (Array.isArray(rooms)) {
        for (const room of rooms) {
          const response = await fetch(`http://localhost:5000/api/hotels/${hotelId}/rooms/${room.id_chambre}`);
          const roomDetails = await response.json();
          
          // Ajouter les réservations
          if (roomDetails.reservations && Array.isArray(roomDetails.reservations)) {
            roomDetails.reservations.forEach(reservation => {
              occupations.push({
                room_id: room.id_chambre,
                room_num: room.num,
                type: 'reservation',
                client_name: reservation.client_name || 'Client inconnu',
                start_date: reservation.start_date,
                end_date: reservation.end_date
              });
            });
          }
          
          // Ajouter les locations
          if (roomDetails.chambreClients && Array.isArray(roomDetails.chambreClients)) {
            roomDetails.chambreClients.forEach(location => {
              occupations.push({
                room_id: room.id_chambre,
                room_num: room.num,
                type: 'location',
                client_name: location.client_name || `Client ID: ${location.id_client}` || 'Client inconnu',
                start_date: location.start_date,
                end_date: location.end_date
              });
            });
          }
        }
      }
      
      setAllOccupations(occupations);
    } catch (error) {
      console.log('Erreur lors de la récupération des occupations:', error);
      setAllOccupations([]);
    }
  };

  // Refetch occupations quand les chambres changent
  useEffect(() => {
    const hotelId = localStorage.getItem('hotelId');
    if (hotelId && rooms.length > 0) {
      fetchAllOccupations(hotelId);
    }
  }, [rooms]);

  // Fonction pour générer le calendrier (format traditionnel)
  const generateCalendar = (month) => {
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
    const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const weeks = [];
    let currentWeek = [];
    
    // Jours vides au début
    for (let i = 0; i < startingDayOfWeek; i++) {
      currentWeek.push(null);
    }
    
    // Jours du mois
    for (let day = 1; day <= daysInMonth; day++) {
      currentWeek.push(day);
      
      // Si on arrive à dimanche (6) ou au dernier jour, on commence une nouvelle semaine
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    
    // Compléter la dernière semaine si nécessaire
    while (currentWeek.length > 0 && currentWeek.length < 7) {
      currentWeek.push(null);
    }
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }
    
    return weeks;
  };

  // Fonction pour obtenir les occupations d'une date
  const getDateOccupations = (day) => {
    if (!day || !allOccupations.length) return [];
    
    const currentDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    currentDate.setHours(0, 0, 0, 0);
    
    return allOccupations.filter(occupation => {
      const start = new Date(occupation.start_date);
      const end = new Date(occupation.end_date);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      return currentDate >= start && currentDate <= end;
    });
  };

  const weeks = generateCalendar(currentMonth);
  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header épuré */}
        <div className="mb-12 text-center">
          <h1 className="text-3xl font-luxury font-light text-gray-800 mb-4">Chambres</h1>
          <div className="w-16 h-0.5 bg-yellow-400 mx-auto mb-4"></div>
          <p className="text-gray-600 font-elegant">Gestion élégante de vos espaces</p>
        </div>

        {/* Message d'erreur */}
        {message && (
          <div className="mb-8 p-4 bg-red-50 border-l-4 border-red-400 text-red-700 font-elegant">
            {message}
          </div>
        )}

        {/* Liste des chambres - design épuré */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {Array.isArray(rooms) && rooms.length > 0 ? (
            rooms.map(room => (
              <div key={room.id_chambre} className="bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 p-6 flex flex-col">
                {/* Header de la carte */}
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-50">
                  <h3 className="text-lg font-luxury font-medium text-gray-800">Chambre {room.num}</h3>
                  <span className={`px-3 py-1 text-xs font-elegant font-medium rounded-full ${
                    room.isOccupied 
                      ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                      : 'bg-green-50 text-green-700 border border-green-200'
                  }`}>
                    {room.isOccupied ? 'Occupée' : 'Libre'}
                  </span>
                </div>
                
                {/* Contenu flexible qui grandit */}
                <div className="flex-1 bg-amber-50/30 rounded-lg p-4">
                  {/* Informations essentielles */}
                  <div className="space-y-3 mb-5">
                    <div className="flex items-center text-gray-600">
                      <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                      <span className="font-elegant text-sm">{room.type}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-600">
                      <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                      <span className="font-elegant text-sm">{room.capacity} personnes</span>
                    </div>
                    
                    <div className="flex items-center">
                      <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                      <span className="font-elegant text-sm font-semibold text-amber-700">{room.price} Ar/nuit</span>
                    </div>
                  </div>
                  
                  {room.description && (
                    <p className="text-gray-500 text-xs font-elegant mb-4 italic border-l-2 border-gray-100 pl-3">
                      {room.description}
                    </p>
                  )}
                  
                  {room.isOccupied && room.client_name && (
                    <div className="mb-5 p-3 bg-amber-50 rounded border-l-3 border-yellow-400">
                      <p className="text-xs text-amber-800 font-elegant">
                        <span className="font-medium">Client:</span> {room.client_name}
                      </p>
                      {room.start_date && (
                        <p className="text-xs text-amber-600 font-elegant mt-1">
                          {room.end_date
                            ? `${new Date(room.start_date).toLocaleDateString()} - ${new Date(room.end_date).toLocaleDateString()}`
                            : `Depuis le ${new Date(room.start_date).toLocaleDateString()}`}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => navigate(`/chambres/${room.id_chambre}`)}
                  className="w-full py-2.5 bg-white border border-yellow-400 text-amber-700 font-elegant font-medium rounded hover:bg-amber-600 hover:text-white hover:border-amber-600 transition-all duration-200 text-sm mt-auto"
                >
                  Voir détails
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <div className="w-16 h-16 mx-auto mb-4 border-2 border-gray-200 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                </svg>
              </div>
              <h3 className="text-lg font-luxury font-light text-gray-600 mb-1">Aucune chambre</h3>
              <p className="text-gray-400 font-elegant text-sm">Aucune chambre disponible pour le moment</p>
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-100 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-4">
              <h2 className="text-2xl font-luxury font-light text-gray-800">
                Calendrier des Occupations
              </h2>
              <div className="text-sm text-gray-500 font-elegant">
                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="p-2 hover:bg-amber-50 rounded-lg transition-colors text-gray-600 hover:text-amber-700 border border-gray-200 hover:border-amber-300"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={() => setCurrentMonth(new Date())}
                className="px-3 py-1.5 text-xs font-elegant font-medium text-amber-700 hover:bg-amber-50 rounded-lg border border-amber-200 hover:border-amber-300 transition-colors"
              >
                Aujourd'hui
              </button>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                className="p-2 hover:bg-amber-50 rounded-lg transition-colors text-gray-600 hover:text-amber-700 border border-gray-200 hover:border-amber-300"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Légende - Compacte */}
          <div className="flex items-center justify-center space-x-6 mb-6 p-3 bg-amber-50/30 rounded-lg">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>
              <span className="text-gray-700 font-elegant font-medium text-sm">Réservation</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-orange-500 rounded mr-2"></div>
              <span className="text-gray-700 font-elegant font-medium text-sm">Location</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-gray-200 rounded mr-2"></div>
              <span className="text-gray-700 font-elegant font-medium text-sm">Disponible</span>
            </div>
          </div>

          {/* Grille du calendrier - Compacte */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* En-têtes des jours - Réduits */}
            <div className="grid grid-cols-7 bg-amber-50 border-b border-gray-200">
              {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(day => (
                <div key={day} className="p-2 text-center font-elegant font-semibold text-gray-700 text-sm border-r border-gray-200 last:border-r-0">
                  {day}
                </div>
              ))}
            </div>
            
            {/* Semaines - Compactes */}
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-cols-7 border-b border-gray-200 last:border-b-0">
                {week.map((day, dayIndex) => {
                  const isToday = day && 
                    new Date().getDate() === day && 
                    new Date().getMonth() === currentMonth.getMonth() && 
                    new Date().getFullYear() === currentMonth.getFullYear();
                  
                  const dayOccupations = day ? getDateOccupations(day) : [];
                  
                  return (
                    <div
                      key={dayIndex}
                      className={`h-20 p-1 border-r border-gray-200 last:border-r-0 ${
                        day ? 'bg-white hover:bg-gray-50' : 'bg-gray-25'
                      } ${isToday ? 'bg-amber-25 border-2 border-amber-300' : ''}`}
                    >
                      {day && (
                        <>
                          {/* Numéro du jour - Compact */}
                          <div className={`text-right mb-1 ${
                            isToday 
                              ? 'w-5 h-5 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs font-bold ml-auto' 
                              : 'text-gray-700 font-elegant font-medium text-sm'
                          }`}>
                            {day}
                          </div>
                          
                          {/* Occupations du jour - Très compactes */}
                          <div className="space-y-0.5">
                            {dayOccupations.slice(0, 2).map((occupation, index) => {
                              const clientName = occupation.client_name || 'Client inconnu';
                              
                              return (
                                <div
                                  key={index}
                                  className={`text-xs px-1 py-0.5 rounded text-center font-elegant cursor-pointer transition-colors ${
                                    occupation.type === 'reservation'
                                      ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                                      : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                                  }`}
                                  title={`${occupation.type}: ${clientName} - Chambre ${occupation.room_num}`}
                                >
                                  Ch.{occupation.room_num}
                                </div>
                              );
                            })}
                            
                            {/* Indicateur s'il y a plus d'occupations */}
                            {dayOccupations.length > 2 && (
                              <div className="text-xs text-gray-500 font-elegant text-center">
                                +{dayOccupations.length - 2}
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          
          {/* Statistiques du mois - Compactes */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-elegant font-semibold text-blue-800 text-sm">Réservations</h4>
                  <p className="text-xl font-luxury font-light text-blue-900 mt-1">
                    {allOccupations.filter(occ => occ.type === 'reservation').length}
                  </p>
                </div>
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-elegant font-semibold text-orange-800 text-sm">Locations</h4>
                  <p className="text-xl font-luxury font-light text-orange-900 mt-1">
                    {allOccupations.filter(occ => occ.type === 'location').length}
                  </p>
                </div>
                <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1721 9z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-elegant font-semibold text-green-800 text-sm">Taux d'occupation</h4>
                  <p className="text-xl font-luxury font-light text-green-900 mt-1">
                    {rooms.length > 0 ? Math.round((allOccupations.length / rooms.length) * 100) : 0}%
                  </p>
                </div>
                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShowRooms;