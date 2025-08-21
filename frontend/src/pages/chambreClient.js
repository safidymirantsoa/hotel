import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

function ChambreClient() {
    const [chambreClients, setChambreClients] = useState([]);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedChambreClient, setSelectedChambreClient] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const hotelId = localStorage.getItem('hotelId');
        if (!hotelId) {
            setMessage('Veuillez vous connecter d\'abord.');
            setMessageType('error');
            navigate('/');
            return;
        }

        fetchChambreClients(hotelId);
    }, [navigate]);

    const fetchChambreClients = (hotelId) => {
        fetch(`http://localhost:5000/api/hotels/${hotelId}/active-locations`)    
            .then(res => res.json())
            .then(data => setChambreClients(data))
            .catch(() => {
                setMessage('Erreur lors de la récupération des locations en cours');
                setMessageType('error');
            });
    };

    const calculateStayDuration = (startDate, endDate = null) => {
        const start = new Date(startDate);
        const end = endDate ? new Date(endDate) : new Date();
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const getPaymentStatus = (chambreClient) => {
        const paymentPercentage = (chambreClient.total_paid / chambreClient.total_price) * 100;
        if (paymentPercentage >= 100) return { status: 'paid', color: 'text-green-600', bg: 'bg-green-50 border-green-200' };
        if (paymentPercentage >= 50) return { status: 'partial', color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' };
        return { status: 'unpaid', color: 'text-red-600', bg: 'bg-red-50 border-red-200' };
    };

    const filteredChambreClients = chambreClients.filter(cc => {
        const matchesSearch = cc.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             cc.chambre_num.toString().includes(searchTerm) ||
                             cc.client_email.toLowerCase().includes(searchTerm.toLowerCase());
        
        if (statusFilter === 'all') return matchesSearch;
        
        const paymentStatus = getPaymentStatus(cc);
        return matchesSearch && paymentStatus.status === statusFilter;
    });

    const stats = {
        total: chambreClients.length,
        totalRevenue: chambreClients.reduce((sum, cc) => sum + cc.total_paid, 0),
        totalExpected: chambreClients.reduce((sum, cc) => sum + cc.total_price, 0),
        paidInFull: chambreClients.filter(cc => getPaymentStatus(cc).status === 'paid').length,
        partial: chambreClients.filter(cc => getPaymentStatus(cc).status === 'partial').length,
        unpaid: chambreClients.filter(cc => getPaymentStatus(cc).status === 'unpaid').length
    };

    const handleEndLocation = async (chambreClientId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir terminer cette location ?')) return;
        const hotelId = localStorage.getItem('hotelId');
        try {
            const response = await fetch(`http://localhost:5000/api/hotels/${hotelId}/endrent/${chambreClientId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ endDate: new Date().toISOString().split('T')[0] })
            });
            
            if (response.ok) {
                setMessage('Location terminée avec succès');
                setMessageType('success');
                const hotelId = localStorage.getItem('hotelId');
                fetchChambreClients(hotelId);
                setTimeout(() => {
                    setMessage('');
                    setMessageType('');
                }, 3000);
            } else {
                setMessage('Erreur lors de la fin de location');
                setMessageType('error');
            }
        } catch (error) {
            setMessage('Erreur réseau');
            setMessageType('error');
        }
    };

    const handlePayment = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        const paymentData = {
            id_chambre_client: selectedChambreClient.id_chambre_client,
            id_reservation: selectedChambreClient.resaId || null,
            amount: parseFloat(formData.get('amount')),
            id_mode_payement: parseInt(formData.get('mode_payment')),
            ref: formData.get('ref') || null
        };

        if (!paymentData.amount || paymentData.amount <= 0) {
            setMessage('Veuillez saisir un montant valide');
            setMessageType('error');
            return;
        }

        if (paymentData.amount > selectedChambreClient.remaining_balance) {
            setMessage('Le montant ne peut pas dépasser le solde restant');
            setMessageType('error');
            return;
        }

        if (!paymentData.id_mode_payement) {
            setMessage('Veuillez sélectionner un mode de paiement');
            setMessageType('error');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/payments/chambre', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paymentData)
            });

            if (response.ok) {
                setMessage('Paiement enregistré avec succès');
                setMessageType('success');
                setShowPaymentModal(false);
                setSelectedChambreClient(null);
                
                const hotelId = localStorage.getItem('hotelId');
                fetchChambreClients(hotelId);
                
                setTimeout(() => {
                    setMessage('');
                    setMessageType('');
                }, 3000);
            } else {
                const result = await response.json();
                setMessage(result.error || 'Erreur lors de l\'enregistrement du paiement');
                setMessageType('error');
            }
        } catch (error) {
            setMessage('Erreur réseau - Vérifiez votre connexion');
            setMessageType('error');
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header épuré */}
                <div className="mb-12 text-center">
                    <h1 className="text-3xl font-luxury font-light text-gray-800 mb-2">Locations en cours</h1>
                    <div className="w-16 h-0.5 bg-yellow-400 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-elegant">Gestion élégante de vos locations actives</p>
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 font-elegant">Locations actives</p>
                                <p className="text-2xl font-luxury font-light text-gray-800">{stats.total}</p>
                            </div>
                            <div className="p-2 bg-amber-50 rounded-full">
                                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2M7 21V9a2 2 0 012-2h2" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 font-elegant">Revenus perçus</p>
                                <p className="text-2xl font-luxury font-light text-amber-700">
                                    {stats.totalRevenue.toLocaleString()} Ar
                                </p>
                            </div>
                            <div className="p-2 bg-amber-50 rounded-full">
                                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 font-elegant">Revenus attendus</p>
                                <p className="text-2xl font-luxury font-light text-gray-600">
                                    {stats.totalExpected.toLocaleString()} Ar
                                </p>
                            </div>
                            <div className="p-2 bg-amber-50 rounded-full">
                                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 font-elegant">Taux collecte</p>
                                <p className="text-2xl font-luxury font-light text-green-600">
                                    {Math.round((stats.totalRevenue / stats.totalExpected) * 100)}%
                                </p>
                            </div>
                            <div className="p-2 bg-amber-50 rounded-full">
                                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 012 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filtres et recherche épurés */}
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6 mb-8">
                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0">
                        <div className="flex-1 lg:max-w-md">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Rechercher par client, chambre ou email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                />
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                            >
                                <option value="all">Tous les statuts</option>
                                <option value="paid">Payé intégralement</option>
                                <option value="partial">Partiellement payé</option>
                                <option value="unpaid">Non payé</option>
                            </select>
                            
                            <div className="flex items-center space-x-6">
                                <div className="text-center">
                                    <p className="text-lg font-luxury font-light text-green-600">{stats.paidInFull}</p>
                                    <p className="text-xs text-gray-500 font-elegant">Payé</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-lg font-luxury font-light text-yellow-600">{stats.partial}</p>
                                    <p className="text-xs text-gray-500 font-elegant">Partiel</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-lg font-luxury font-light text-red-600">{stats.unpaid}</p>
                                    <p className="text-xs text-gray-500 font-elegant">Non payé</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Liste des locations épurée */}
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                    {filteredChambreClients.length > 0 ? (
                        <div className="divide-y divide-gray-50">
                            {/* Header du tableau épuré */}
                            <div className="bg-amber-50/30 px-6 py-4">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-sm font-elegant font-medium text-gray-700">
                                    <div className="col-span-2">Chambre</div>
                                    <div className="col-span-3">Client</div>
                                    <div className="col-span-2">Période</div>
                                    <div className="col-span-2">Paiements</div>
                                    <div className="col-span-1">Statut</div>
                                    <div className="col-span-1">Durée</div>
                                    <div className="col-span-1 text-center">Actions</div>
                                </div>
                            </div>
                            
                            {/* Corps du tableau */}
                            {filteredChambreClients.map((cc) => {
                                const paymentStatus = getPaymentStatus(cc);
                                const stayDuration = calculateStayDuration(cc.start_date, cc.end_date);
                                const paymentPercentage = Math.min((cc.total_paid / cc.total_price) * 100, 100);
                                
                                return (
                                    <div key={cc.id_chambre_client} className="px-6 py-4 hover:bg-amber-50/20 transition-colors duration-200">
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                                            {/* Chambre */}
                                            <div className="col-span-2">
                                                <div className="flex items-center">
                                                    <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                    <div>
                                                        <p className="font-elegant font-medium text-gray-800">
                                                            Chambre {cc.chambre_num}
                                                        </p>
                                                        <p className="text-sm text-gray-500 font-elegant">{cc.chambre_type}</p>
                                                        <p className="text-sm text-amber-700 font-elegant">
                                                            {parseFloat(cc.chambre_price).toLocaleString()} Ar/nuit
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Client - Plus large maintenant */}
                                            <div className="col-span-3">
                                                <div className="flex items-center">
                                                    <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                    <div>
                                                        <p className="font-elegant font-medium text-gray-800">
                                                            {cc.client_name}
                                                        </p>
                                                        <p className="text-sm text-gray-500 font-elegant">{cc.client_email}</p>
                                                        {cc.client_phone && (
                                                            <p className="text-sm text-gray-500 font-elegant">{cc.client_phone}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Période */}
                                            <div className="col-span-2">
                                                <div className="flex items-start">
                                                    <div className="w-1 h-4 bg-yellow-400 mr-3 mt-1"></div>
                                                    <div>
                                                        <p className="text-sm text-gray-800 font-elegant">
                                                            <strong>Début:</strong> {new Date(cc.start_date).toLocaleDateString()}
                                                        </p>
                                                        <p className="text-sm text-gray-500 font-elegant">
                                                            <strong>Limite:</strong> {new Date(cc.limit_date).toLocaleDateString()}
                                                        </p>
                                                        {cc.end_date && (
                                                            <p className="text-sm text-green-600 font-elegant">
                                                                <strong>Fin:</strong> {new Date(cc.end_date).toLocaleDateString()}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Paiements */}
                                            <div className="col-span-2">
                                                <div className="flex items-start">
                                                    <div className="w-1 h-4 bg-yellow-400 mr-3 mt-1"></div>
                                                    <div>
                                                        <p className="font-elegant font-semibold text-amber-700">
                                                            {parseFloat(cc.total_paid).toLocaleString()} Ar
                                                        </p>
                                                        <p className="text-sm text-gray-500 font-elegant">
                                                            / {parseFloat(cc.total_price).toLocaleString()} Ar
                                                        </p>
                                                        <p className="text-xs text-gray-400 font-elegant">
                                                            Réserv: {parseFloat(cc.payment_reservation).toLocaleString()} Ar
                                                        </p>
                                                        <p className="text-xs text-gray-400 font-elegant">
                                                            Chambre: {parseFloat(cc.payment_chambre).toLocaleString()} Ar
                                                        </p>
                                                        {cc.remaining_balance > 0 && (
                                                            <p className="text-xs text-red-600 font-elegant">
                                                                Reste: {parseFloat(cc.remaining_balance).toLocaleString()} Ar
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Statut de paiement avec barre */}
                                            <div className="col-span-1">
                                                <span className={`inline-block px-2 py-1 text-xs font-elegant font-medium rounded-full border ${paymentStatus.bg} ${paymentStatus.color}`}>
                                                    {paymentStatus.status === 'paid' && 'Payé'}
                                                    {paymentStatus.status === 'partial' && 'Partiel'}
                                                    {paymentStatus.status === 'unpaid' && 'Non payé'}
                                                </span>
                                                <div className="mt-2">
                                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                                        <div 
                                                            className={`h-2 rounded-full ${
                                                                paymentStatus.status === 'paid' ? 'bg-green-500' :
                                                                paymentStatus.status === 'partial' ? 'bg-yellow-500' : 'bg-red-500'
                                                            }`}
                                                            style={{ width: `${paymentPercentage}%` }}
                                                        ></div>
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-1 text-center font-elegant">
                                                        {Math.round(paymentPercentage)}%
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Durée */}
                                            <div className="col-span-1">
                                                <div className="flex items-center">
                                                    <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                    <div>
                                                        <p className="font-elegant font-medium text-gray-800">
                                                            {stayDuration} jour{stayDuration > 1 ? 's' : ''}
                                                        </p>
                                                        <p className="text-sm text-gray-500 font-elegant">
                                                            {cc.nights} nuit{cc.nights > 1 ? 's' : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Actions épurées */}
                                            <div className="col-span-1 flex justify-center space-x-1">
                                                <button 
                                                    onClick={() => navigate(`/chambres/${cc.id_chambre}`)}
                                                    className="p-2 bg-white border border-blue-300 text-blue-700 hover:bg-blue-50 hover:border-blue-400 text-sm font-elegant font-medium rounded-lg transition-all duration-200"
                                                    title="Voir détails"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                </button>
                                                
                                                {/* Bouton Paiement */}
                                                {cc.remaining_balance > 0 && (
                                                    <button 
                                                        onClick={() => {
                                                            setSelectedChambreClient(cc);
                                                            setShowPaymentModal(true);
                                                        }}
                                                        className="p-2 bg-white border border-green-300 text-green-700 hover:bg-green-50 hover:border-green-400 text-sm font-elegant font-medium rounded-lg transition-all duration-200"
                                                        title="Enregistrer un paiement"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                                        </svg>
                                                    </button>
                                                )}
                                                
                                                {!cc.end_date && (
                                                    <button 
                                                        onClick={() => handleEndLocation(cc.id_chambre_client)}
                                                        className="p-2 bg-white border border-red-300 text-red-700 hover:bg-red-50 hover:border-red-400 text-sm font-elegant font-medium rounded-lg transition-all duration-200"
                                                        title="Terminer la location"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <div className="w-16 h-16 mx-auto mb-4 border-2 border-gray-200 rounded-full flex items-center justify-center">
                                <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2M7 21V9a2 2 0 012-2h2" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-luxury font-light text-gray-600 mb-1">
                                {searchTerm || statusFilter !== 'all' ? 'Aucun résultat' : 'Aucune location en cours'}
                            </h3>
                            <p className="text-gray-400 font-elegant text-sm mb-6">
                                {searchTerm || statusFilter !== 'all' 
                                    ? 'Aucune location ne correspond à vos critères de recherche'
                                    : 'Toutes les chambres sont actuellement libres'
                                }
                            </p>
                            {searchTerm && (
                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        setStatusFilter('all');
                                    }}
                                    className="inline-flex items-center px-4 py-2 bg-white border border-amber-400 text-amber-700 font-elegant font-medium rounded-lg hover:bg-amber-50 hover:border-amber-500 transition-all duration-200"
                                >
                                    Effacer les filtres
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Modal de Paiement épuré */}
                {showPaymentModal && selectedChambreClient && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-xl p-8 w-full max-w-md">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-luxury font-light text-gray-800">
                                    Enregistrer un paiement
                                </h3>
                                <button
                                    onClick={() => {
                                        setShowPaymentModal(false);
                                        setSelectedChambreClient(null);
                                    }}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            {/* Informations de la location */}
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                                <div className="text-sm text-gray-700 font-elegant space-y-1">
                                    <p><strong>Chambre:</strong> {selectedChambreClient.chambre_num} ({selectedChambreClient.chambre_type})</p>
                                    <p><strong>Client:</strong> {selectedChambreClient.client_name}</p>
                                    <p><strong>Montant total:</strong> {parseFloat(selectedChambreClient.total_price).toLocaleString()} Ar</p>
                                    <p><strong>Déjà payé:</strong> {parseFloat(selectedChambreClient.total_paid).toLocaleString()} Ar</p>
                                    <p className="text-red-600"><strong>Reste à payer:</strong> {parseFloat(selectedChambreClient.remaining_balance).toLocaleString()} Ar</p>
                                </div>
                            </div>

                            <form onSubmit={handlePayment} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Montant du paiement
                                    </label>
                                    <input
                                        name="amount"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max={selectedChambreClient.remaining_balance}
                                        placeholder={`Max: ${parseFloat(selectedChambreClient.remaining_balance).toLocaleString()} Ar`}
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
                                        <option value="">--Sélectionnez un mode--</option>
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
                                        type="text"
                                        placeholder="Numéro de transaction, référence..."
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                    />
                                </div>

                                <div className="flex space-x-4 mt-6">
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 bg-white border border-green-500 text-green-700 hover:bg-green-50 hover:border-green-600 font-elegant font-medium rounded-xl transition-all duration-200"
                                    >
                                        ✓ Enregistrer le paiement
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowPaymentModal(false);
                                            setSelectedChambreClient(null);
                                        }}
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

export default ChambreClient;