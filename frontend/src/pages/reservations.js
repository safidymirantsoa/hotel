import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

function ShowReservations() {
    const [reservations, setReservations] = useState([]);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const hotelId = localStorage.getItem('hotelId');
        if (!hotelId) {
            setMessage('Veuillez vous connecter d\'abord.');
            setMessageType('error');
            navigate('/');
            return;
        }

        fetch(`http://localhost:5000/api/hotels/${hotelId}/reservations`)
            .then(res => res.json())
            .then(data => setReservations(data))
            .catch(() => {
                setMessage('Erreur lors de la récupération des réservations');
                setMessageType('error');
            });
    }, [navigate]);

    // Fonction pour calculer le montant total
    const calculateTotal = (startDate, endDate, price) => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays * parseFloat(price);
    };

    // Fonction pour changer le statut d'une réservation
    const updateReservationStatus = async (reservationId, newStatusId) => {
        try {
            const hotelId = localStorage.getItem('hotelId');
            
            if (newStatusId === 2) {
                setShowPaymentModal(true);
                setSelectedReservation(reservationId);
            } else if (newStatusId === 3) {
                const response = await fetch(`http://localhost:5000/api/hotels/${hotelId}/cancelreservation/${reservationId}`, {
                    method: 'GET'
                });
                
                if (response.ok) {
                    window.location.reload();
                } else {
                    setMessage('Erreur lors de l\'annulation de la réservation');
                    setMessageType('error');
                }
            } else {
                const response = await fetch(`http://localhost:5000/api/hotels/${hotelId}/beginreservation/${reservationId}`, {
                    method: 'GET'
                });
                
                if (response.ok) {
                    window.location.reload();
                } else {
                    setMessage('Erreur lors de la mise à jour du statut');
                    setMessageType('error');
                }
            }
        } catch (error) {
            setMessage('Erreur réseau');
            setMessageType('error');
        }
    };

    const groupReservationsByStatus = () => {
        const groups = {
            1: { name: 'En attente', color: 'bg-amber-50 border-amber-200', textColor: 'text-amber-800', bgColor: 'bg-amber-100', reservations: [] },
            2: { name: 'Confirmée', color: 'bg-green-50 border-green-200', textColor: 'text-green-800', bgColor: 'bg-green-100', reservations: [] },
            3: { name: 'Annulée', color: 'bg-red-50 border-red-200', textColor: 'text-red-800', bgColor: 'bg-red-100', reservations: [] },
            4: { name: 'En cours de séjour', color: 'bg-blue-50 border-blue-200', textColor: 'text-blue-800', bgColor: 'bg-blue-100', reservations: [] },
            5: { name: 'Terminée', color: 'bg-gray-50 border-gray-200', textColor: 'text-gray-800', bgColor: 'bg-gray-100', reservations: [] }
        };

        reservations.forEach(reservation => {
            const statusId = reservation.id_status;
            if (groups[statusId]) {
                groups[statusId].reservations.push(reservation);
            }
        });

        return groups;
    };

    const getStatusIcon = (statusId) => {
        switch (statusId) {
            case 1: return "⏳";
            case 2: return "✅";
            case 3: return "❌";
            case 4: return "🏠";
            case 5: return "✔️";
            default: return "❓";
        }
    };

    const groupedReservations = groupReservationsByStatus();

    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header épuré */}
                <div className="mb-12 text-center">
                    <h1 className="text-3xl font-luxury font-light text-gray-800 mb-2">Réservations</h1>
                    <div className="w-16 h-0.5 bg-yellow-400 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-elegant">Gestion élégante de vos réservations</p>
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

                {/* Statistiques épurées */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                    {Object.entries(groupedReservations).map(([statusId, group]) => (
                        <div key={statusId} className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 font-elegant">{group.name}</p>
                                    <p className="text-2xl font-luxury font-light text-gray-800">
                                        {group.reservations.length}
                                    </p>
                                </div>
                                <div className="p-2 bg-amber-50 rounded-full">
                                    <span className="text-xl">{getStatusIcon(parseInt(statusId))}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Réservations par catégorie */}
                <div className="space-y-8">
                    {Object.entries(groupedReservations).map(([statusId, group]) => (
                        group.reservations.length > 0 && (
                            <div key={statusId} className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                                <div className="flex items-center mb-6">
                                    <div className="p-2 bg-amber-50 rounded-full mr-3">
                                        <span className="text-xl">{getStatusIcon(parseInt(statusId))}</span>
                                    </div>
                                    <h2 className="text-xl font-luxury font-light text-gray-800">
                                        {group.name} ({group.reservations.length})
                                    </h2>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                                    {group.reservations.map((reservation, index) => {
                                        const totalAmount = calculateTotal(reservation.start_date, reservation.end_date, reservation.chambre_price);
                                        const nights = Math.ceil((new Date(reservation.end_date) - new Date(reservation.start_date)) / (1000 * 60 * 60 * 24));
                                        
                                        return (
                                            <div key={index} className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-200">
                                                {/* Header de la carte */}
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h3 className="font-elegant font-semibold text-gray-800 text-lg">
                                                            Réservation #{reservation.id_reservation}
                                                        </h3>
                                                        <span className={`inline-block px-3 py-1 text-xs font-elegant font-medium rounded-full ${group.bgColor} ${group.textColor} mt-1`}>
                                                            {group.name}
                                                        </span>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-2xl font-luxury font-light text-amber-700">
                                                            {totalAmount.toLocaleString()} Ar
                                                        </p>
                                                        <p className="text-xs text-gray-500 font-elegant">
                                                            {nights} nuit{nights > 1 ? 's' : ''}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Informations client épurées */}
                                                <div className="space-y-3 mb-4">
                                                    <div className="flex items-center">
                                                        <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                        <div>
                                                            <p className="text-sm text-gray-500 font-elegant">Client</p>
                                                            <p className="font-elegant font-medium text-gray-800">{reservation.client_name}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center">
                                                        <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                        <div>
                                                            <p className="text-sm text-gray-500 font-elegant">Email</p>
                                                            <p className="font-elegant font-medium text-gray-800 text-sm">{reservation.client_email}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center">
                                                        <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                        <div>
                                                            <p className="text-sm text-gray-500 font-elegant">Chambre</p>
                                                            <p className="font-elegant font-medium text-gray-800">
                                                                N°{reservation.chambre_num} ({reservation.chambre_type})
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center">
                                                        <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                        <div>
                                                            <p className="text-sm text-gray-500 font-elegant">Période</p>
                                                            <p className="font-elegant font-medium text-gray-800 text-sm">
                                                                {new Date(reservation.start_date).toLocaleDateString('fr-FR')} - {new Date(reservation.end_date).toLocaleDateString('fr-FR')}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center">
                                                        <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                        <div>
                                                            <p className="text-sm text-gray-500 font-elegant">Prix par nuit</p>
                                                            <p className="font-elegant font-medium text-gray-800">
                                                                {parseFloat(reservation.chambre_price).toLocaleString()} Ar
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Actions épurées */}
                                                <div className="border-t border-gray-100 pt-4">
                                                    <div className="flex flex-wrap gap-2">
                                                        {parseInt(statusId) === 1 && (
                                                            <>
                                                                <button 
                                                                    onClick={() => updateReservationStatus(reservation.id_reservation, 2)}
                                                                    className="flex-1 min-w-0 px-3 py-2 bg-white border border-green-500 text-green-700 hover:bg-green-50 hover:border-green-600 text-sm font-elegant font-medium rounded-lg transition-all duration-200"
                                                                >
                                                                    ✓ Confirmer
                                                                </button>
                                                                <button 
                                                                    onClick={() => updateReservationStatus(reservation.id_reservation, 3)}
                                                                    className="flex-1 min-w-0 px-3 py-2 bg-white border border-red-500 text-red-700 hover:bg-red-50 hover:border-red-600 text-sm font-elegant font-medium rounded-lg transition-all duration-200"
                                                                >
                                                                    ✗ Annuler
                                                                </button>
                                                            </>
                                                        )}
                                                        {parseInt(statusId) === 2 && (
                                                            <button 
                                                                onClick={() => updateReservationStatus(reservation.id_reservation, 4)}
                                                                className="w-full px-3 py-2 bg-white border border-blue-500 text-blue-700 hover:bg-blue-50 hover:border-blue-600 text-sm font-elegant font-medium rounded-lg transition-all duration-200"
                                                            >
                                                                🏠 Commencer séjour
                                                            </button>
                                                        )}
                                                        {parseInt(statusId) === 4 && (
                                                            <button 
                                                                onClick={() => updateReservationStatus(reservation.id_reservation, 5)}
                                                                className="w-full px-3 py-2 bg-white border border-gray-500 text-gray-700 hover:bg-gray-50 hover:border-gray-600 text-sm font-elegant font-medium rounded-lg transition-all duration-200"
                                                            >
                                                                ✓ Terminer séjour
                                                            </button>
                                                        )}
                                                        {(parseInt(statusId) === 3 || parseInt(statusId) === 5) && (
                                                            <div className="w-full text-center py-2 text-gray-500 text-sm font-elegant">
                                                                
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )
                    ))}
                </div>

                {/* Si aucune réservation */}
                {reservations.length === 0 && !message && (
                    <div className="text-center py-20">
                        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-12 max-w-md mx-auto">
                            <div className="p-4 bg-amber-50 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-luxury font-light text-gray-600 mb-1">Aucune réservation</h3>
                            <p className="text-gray-400 font-elegant text-sm">Les réservations de votre hôtel apparaîtront ici</p>
                        </div>
                    </div>
                )}

                {/* Modal de paiement épuré */}
                {showPaymentModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-xl p-8 w-full max-w-md">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-luxury font-light text-gray-800">Paiement pour confirmation</h3>
                                <button
                                    onClick={() => setShowPaymentModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <form
                                onSubmit={async (e) => {
                                    e.preventDefault();
                                    const amount = e.target.amount.value;
                                    const modePayment = e.target.mode_payment.value;
                                    const ref = e.target.ref.value;
                                    
                                    try {
                                        const response = await fetch('http://localhost:5000/api/payments/reservation', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                id_reservation: selectedReservation,
                                                amount: parseFloat(amount),
                                                id_mode_payement: parseInt(modePayment),
                                                ref: ref
                                            })
                                        });
                                        
                                        if (response.ok) {
                                            setMessage('Paiement effectué et réservation confirmée');
                                            setMessageType('success');
                                            window.location.reload();
                                        } else {
                                            setMessage('Erreur lors du paiement');
                                            setMessageType('error');
                                        }
                                    } catch {
                                        setMessage('Erreur réseau');
                                        setMessageType('error');
                                    }
                                    setShowPaymentModal(false);
                                }}
                                className="space-y-4"
                            >
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Montant
                                    </label>
                                    <input 
                                        name="amount" 
                                        type="number" 
                                        placeholder="Montant" 
                                        required 
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Mode de paiement
                                    </label>
                                    <select 
                                        name="mode_payment" 
                                        required 
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                    >
                                        <option value="">Mode de paiement</option>
                                        <option value="1">Virement bancaire</option>
                                        <option value="2">Carte bancaire</option>
                                        <option value="3">Espèces</option>
                                        <option value="4">Chèque</option>
                                        <option value="5">Mobile money</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Référence (optionnel)
                                    </label>
                                    <input 
                                        name="ref" 
                                        placeholder="Référence" 
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                    />
                                </div>
                                
                                <div className="flex space-x-4 mt-6">
                                    <button 
                                        type="submit" 
                                        className="flex-1 py-3 bg-white border border-green-500 text-green-700 hover:bg-green-50 hover:border-green-600 font-elegant font-medium rounded-xl transition-all duration-200"
                                    >
                                        ✓ Confirmer paiement
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowPaymentModal(false)}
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

export default ShowReservations;