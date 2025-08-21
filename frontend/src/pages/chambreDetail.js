import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

function ChambreDetails() {
  const { roomId } = useParams();
  const [roomDetails, setRoomDetails] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showRentModal, setShowRentModal] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [clientId, setClientId] = useState('');
  const [clients, setClients] = useState([]);
  const [showAddClient, setShowAddClient] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:5000/api/clients')
      .then(res => res.json())
      .then(data => setClients(data))
      .catch(() => setClients([]));
  }, []);

  useEffect(() => {
    const hotelId = localStorage.getItem('hotelId');
    if (!hotelId) {
      setMessage('Veuillez vous connecter d\'abord.');
      setMessageType('error');
      navigate('/');
      return;
    }
    fetch(`http://localhost:5000/api/hotels/${hotelId}/rooms/${roomId}`)
      .then(res => res.json())
      .then(data => setRoomDetails(data))
      .catch(() => {
        setMessage('Erreur lors de la récupération des détails de la chambre');
        setMessageType('error');
      });
  }, [roomId, navigate]);

  // Fonction pour générer le calendrier
  const generateCalendar = (month) => {
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
    const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Jours vides au début
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Jours du mois
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  // Fonction pour vérifier si une date est occupée
  const getDateStatus = (day) => {
    if (!day || !roomDetails) return null;
    
    const currentDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    currentDate.setHours(0, 0, 0, 0);
    
    // Vérifier réservations
    const reservation = roomDetails.reservations?.find(res => {
      const start = new Date(res.start_date);
      const end = new Date(res.end_date);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      return currentDate >= start && currentDate <= end;
    });
    
    if (reservation) {
      return {
        type: 'reservation',
        client: reservation.client_name,
        color: 'bg-blue-500 text-white'
      };
    }
    
    // Vérifier chambreClients (locations)
    const chambreClient = roomDetails.chambreClients?.find(cc => {
      const start = new Date(cc.start_date);
      const end = new Date(cc.end_date);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      return currentDate >= start && currentDate <= end;
    });
    
    if (chambreClient) {
      return {
        type: 'location',
        client: chambreClient.client_name || 'Client',
        color: 'bg-orange-500 text-white'
      };
    }
    
    return { type: 'available', color: 'hover:bg-gray-100' };
  };

  const handleNewClient = async (e) => {
    e.preventDefault();
    const name = e.target.name.value;
    const email = e.target.email.value;
    const phone = e.target.phone.value;
    const address = e.target.address.value;
    
    try {
      const res = await fetch('http://localhost:5000/api/client/newclient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, address })
      });
      const data = await res.json();
      if (res.ok) {
        setClients([...clients, data]);
        setClientId(data.id_client);
        setShowAddClient(false);
        setMessage('Client ajouté avec succès');
        setMessageType('success');
        setTimeout(() => {
          setMessage('');
          setMessageType('');
        }, 3000);
      } else {
        setMessage('Erreur lors de la création du client');
        setMessageType('error');
      }
    } catch {
      setMessage('Erreur réseau');
      setMessageType('error');
    }
  };

  const days = generateCalendar(currentMonth);
  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  if (!roomDetails && !message) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-elegant">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header avec bouton retour */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center px-4 py-2 bg-white border border-gray-200 hover:border-amber-300 hover:bg-amber-50 rounded-lg transition-all duration-200 text-gray-700 hover:text-amber-700 font-elegant"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            Retour
          </button>
          
          <h1 className="text-3xl font-luxury font-light text-gray-800">
            Chambre {roomDetails?.room?.num || roomId}
          </h1>
          <div></div>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg font-elegant ${
            messageType === 'success' 
              ? 'bg-green-50 text-green-700 border border-green-200' 
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        {roomDetails && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Détails de la chambre */}
            <div className="lg:col-span-2">
              <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-8 mb-8">
                <h2 className="text-2xl font-luxury font-light text-gray-800 mb-6">Informations de la chambre</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className="w-1 h-4 bg-yellow-400 mr-4"></div>
                      <div>
                        <p className="text-sm text-gray-500 font-elegant">Type</p>
                        <p className="font-elegant font-medium text-gray-800">{roomDetails.room.type}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <div className="w-1 h-4 bg-yellow-400 mr-4"></div>
                      <div>
                        <p className="text-sm text-gray-500 font-elegant">Capacité</p>
                        <p className="font-elegant font-medium text-gray-800">{roomDetails.room.capacity} personnes</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <div className="w-1 h-4 bg-yellow-400 mr-4"></div>
                      <div>
                        <p className="text-sm text-gray-500 font-elegant">Étage</p>
                        <p className="font-elegant font-medium text-gray-800">{roomDetails.room.floor}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className="w-1 h-4 bg-yellow-400 mr-4"></div>
                      <div>
                        <p className="text-sm text-gray-500 font-elegant">Prix par nuit</p>
                        <p className="font-elegant font-semibold text-lg text-amber-700">{roomDetails.room.price} Ar</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="w-1 h-4 bg-yellow-400 mr-4 mt-1"></div>
                      <div>
                        <p className="text-sm text-gray-500 font-elegant">Description</p>
                        <p className="font-elegant font-medium text-sm text-gray-600">{roomDetails.room.description || 'Aucune description'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Calendrier des réservations */}
              <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-luxury font-light text-gray-800">Calendrier des occupations</h3>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                      className="p-2 hover:bg-amber-50 rounded-lg transition-colors text-gray-600 hover:text-amber-700"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <span className="font-elegant font-medium text-gray-700">
                      {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                    </span>
                    <button
                      onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                      className="p-2 hover:bg-amber-50 rounded-lg transition-colors text-gray-600 hover:text-amber-700"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Légende */}
                <div className="flex items-center space-x-6 mb-4 text-sm font-elegant">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>
                    <span className="text-gray-600">Réservation</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-orange-500 rounded mr-2"></div>
                    <span className="text-gray-600">Location</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-gray-200 rounded mr-2"></div>
                    <span className="text-gray-600">Disponible</span>
                  </div>
                </div>

                {/* Calendrier */}
                <div className="grid grid-cols-7 gap-1">
                  {/* En-têtes des jours */}
                  {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(day => (
                    <div key={day} className="p-2 text-center text-sm font-elegant font-medium text-gray-500">
                      {day}
                    </div>
                  ))}
                  
                  {/* Jours du mois */}
                  {days.map((day, index) => {
                    if (!day) {
                      return <div key={index} className="p-2"></div>;
                    }
                    
                    const status = getDateStatus(day);
                    return (
                      <div
                        key={index}
                        className={`p-2 text-center text-sm rounded-lg cursor-pointer transition-colors font-elegant ${status?.color || 'hover:bg-gray-100'}`}
                        title={status?.client || 'Disponible'}
                      >
                        {day}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Occupations actuelles */}
              {(roomDetails.reservations?.length > 0 || roomDetails.chambreClients?.length > 0) && (
                <div className="mt-8 bg-white border border-gray-100 rounded-xl shadow-sm p-8">
                  <h3 className="text-xl font-luxury font-light text-gray-800 mb-6">Occupations actuelles</h3>
                  
                  {roomDetails.reservations?.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-elegant font-medium text-gray-700 mb-3 flex items-center">
                        <div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>
                        Réservations
                      </h4>
                      <div className="space-y-2">
                        {roomDetails.reservations.map((reservation, index) => (
                          <div key={index} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm font-elegant font-medium text-gray-800">{reservation.client_name}</p>
                            <p className="text-xs text-gray-600 font-elegant">
                              Du {new Date(reservation.start_date).toLocaleDateString()} 
                              au {new Date(reservation.end_date).toLocaleDateString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {roomDetails.chambreClients?.length > 0 && (
                    <div>
                      <h4 className="font-elegant font-medium text-gray-700 mb-3 flex items-center">
                        <div className="w-3 h-3 bg-orange-500 rounded mr-2"></div>
                        Locations
                      </h4>
                      <div className="space-y-2">
                        {roomDetails.chambreClients.map((cc, index) => (
                          <div key={index} className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                            <p className="text-sm font-elegant font-medium text-gray-800">Client ID: {cc.id_client}</p>
                            <p className="text-xs text-gray-600 font-elegant">
                              Du {new Date(cc.start_date).toLocaleDateString()} 
                              au {new Date(cc.end_date).toLocaleDateString()}
                            </p>
                            {cc.limit_date && (
                              <p className="text-xs text-orange-600 font-elegant">
                                Limite: {new Date(cc.limit_date).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6 sticky top-8">
                <h3 className="text-lg font-luxury font-light text-gray-800 mb-6">Actions</h3>
                
                <div className="space-y-4">
                  <button
                    onClick={() => setShowReservationModal(true)}
                    className="w-full flex items-center justify-center px-4 py-3 bg-white border border-amber-400 text-amber-700 font-elegant font-medium rounded-lg hover:bg-amber-50 hover:border-amber-500 transition-all duration-200"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 01-2 2z" />
                    </svg>
                    Nouvelle réservation
                  </button>
                  
                  <button
                    onClick={() => setShowRentModal(true)}
                    className="w-full flex items-center justify-center px-4 py-3 bg-white border border-yellow-500 text-yellow-700 font-elegant font-medium rounded-lg hover:bg-yellow-50 hover:border-yellow-600 transition-all duration-200"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                    Nouvelle location
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modals - Ajouter Client */}
        {showAddClient && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-xl border border-gray-200 shadow-xl p-8 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-xl font-luxury font-light text-gray-800">Ajouter un client</h4>
                <button
                  onClick={() => setShowAddClient(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleNewClient} className="space-y-4">
                <input
                  name="name"
                  placeholder="Nom complet"
                  required
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                />
                <input
                  name="email"
                  type="email"
                  placeholder="Email"
                  required
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                />
                <input
                  name="phone"
                  placeholder="Téléphone"
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                />
                <input
                  name="address"
                  placeholder="Adresse"
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                />
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-white border border-green-500 text-green-700 hover:bg-green-50 hover:border-green-600 font-elegant font-medium rounded-xl transition-all duration-200"
                  >
                    ✓ Créer le client
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddClient(false)}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-elegant font-medium rounded-xl transition-all duration-200"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Réservation */}
        {showReservationModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl border border-gray-200 shadow-xl p-8 w-full max-w-md">
              <h3 className="text-xl font-luxury font-light text-gray-800 mb-6">Nouvelle réservation</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const hotelId = localStorage.getItem('hotelId');
                  try {
                    const response = await fetch(`http://localhost:5000/api/hotels/${hotelId}/newreservation`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        id_chambre: roomDetails.room.id_chambre,
                        start_date: startDate,
                        end_date: endDate,
                        client_id: clientId
                      })
                    });
                    const result = await response.json();
                    if (response.ok) {
                      setMessage('Réservation créée avec succès');
                      setMessageType('success');
                      window.location.reload();
                    } else {
                      setMessage(result.message || 'Erreur lors de la création de la réservation');
                      setMessageType('error');
                    }
                  } catch {
                    setMessage('Erreur réseau');
                    setMessageType('error');
                  }
                  setShowReservationModal(false);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Date début</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                  />
                </div>
                <div>
                  <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Date fin</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                  />
                </div>
                <div>
                  <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Client</label>
                  <select
                    value={clientId}
                    onChange={e => {
                      if (e.target.value === 'add') {
                        setShowAddClient(true);
                      } else {
                        setClientId(e.target.value);
                      }
                    }}
                    required
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                  >
                    <option value="">--Sélectionnez un client--</option>
                    {clients.map(client => (
                      <option key={client.id_client} value={client.id_client}>
                        {client.name} ({client.email})
                      </option>
                    ))}
                    <option value="add">➕ Ajouter un nouveau client</option>
                  </select>
                </div>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-white border border-amber-500 text-amber-700 hover:bg-amber-50 hover:border-amber-600 font-elegant font-medium rounded-xl transition-all duration-200"
                  >
                    Réserver
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReservationModal(false)}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-elegant font-medium rounded-xl transition-all duration-200"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Location */}
        {showRentModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl border border-gray-200 shadow-xl p-8 w-full max-w-md">
              <h3 className="text-xl font-luxury font-light text-gray-800 mb-6">Nouvelle location</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const hotelId = localStorage.getItem('hotelId');
                  try {
                    const response = await fetch(`http://localhost:5000/api/hotels/${hotelId}/newrent`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        id_chambre: roomDetails.room.id_chambre,
                        id_client: clientId,
                        start_date: startDate,
                        limit_date: endDate,
                        end_date: endDate
                      })
                    });
                    const result = await response.json();
                    if (response.ok) {
                      setMessage('Location créée avec succès');
                      setMessageType('success');
                      window.location.reload();
                    } else {
                      setMessage(result.message || '');
                      setMessageType('error');
                    }
                  } catch {
                    setMessage('Erreur réseau');
                    setMessageType('error');
                  }
                  setShowRentModal(false);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Date début</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                  />
                </div>
                <div>
                  <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Date fin</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                  />
                </div>
                <div>
                  <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Client</label>
                  <select
                    value={clientId}
                    onChange={e => {
                      if (e.target.value === 'add') {
                        setShowAddClient(true);
                      } else {
                        setClientId(e.target.value);
                      }
                    }}
                    required
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                  >
                    <option value="">--Sélectionnez un client--</option>
                    {clients.map(client => (
                      <option key={client.id_client} value={client.id_client}>
                        {client.name} ({client.email})
                      </option>
                    ))}
                    <option value="add">➕ Ajouter un nouveau client</option>
                  </select>
                </div>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-white border border-yellow-500 text-yellow-700 hover:bg-yellow-50 hover:border-yellow-600 font-elegant font-medium rounded-xl transition-all duration-200"
                  >
                    Louer
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRentModal(false)}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-elegant font-medium rounded-xl transition-all duration-200"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChambreDetails;