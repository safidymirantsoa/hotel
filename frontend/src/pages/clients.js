import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

function ShowClients() {
    const [clients, setClients] = useState([]);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingClient, setEditingClient] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const hotelId = localStorage.getItem('hotelId');
        if (!hotelId) {
            setMessage('Veuillez vous connecter d\'abord.');
            setMessageType('error');
            navigate('/');
            return;
        }

        fetchClients();
    }, [navigate]);

    const fetchClients = () => {
        fetch('http://localhost:5000/api/clients')
            .then(res => res.json())
            .then(data => setClients(data))
            .catch(() => {
                setMessage('Erreur lors de la récupération des clients');
                setMessageType('error');
            });
    };

    const handleAddClient = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const clientData = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: formData.get('address')
        };

        try {
            const response = await fetch('http://localhost:5000/api/client/newclient', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(clientData)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                setMessage('Client ajouté avec succès');
                setMessageType('success');
                setShowAddModal(false);
                fetchClients();
                e.target.reset();
                setTimeout(() => {
                    setMessage('');
                    setMessageType('');
                }, 3000);
            } else {
                setMessage(result.message || 'Erreur lors de l\'ajout du client');
                setMessageType('error');
            }
        } catch (error) {
            setMessage('Erreur réseau');
            setMessageType('error');
        }
    };

    const handleEditClient = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const clientData = {
            id_client: editingClient.id_client,
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: formData.get('address')
        };

        try {
            const response = await fetch(`http://localhost:5000/api/clients/update/${editingClient.id_client}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(clientData)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                setMessage('Client modifié avec succès');
                setMessageType('success');
                setShowEditModal(false);
                setEditingClient(null);
                fetchClients();
                setTimeout(() => {
                    setMessage('');
                    setMessageType('');
                }, 3000);
            } else {
                setMessage(result.message || 'Erreur lors de la modification du client');
                setMessageType('error');
            }
        } catch (error) {
            setMessage('Erreur réseau');
            setMessageType('error');
        }
    };

    const openEditModal = (client) => {
        setEditingClient(client);
        setShowEditModal(true);
    };

    const filteredClients = clients.filter(client =>
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (client.phone && client.phone.includes(searchTerm))
    );

    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header épuré */}
                <div className="mb-12 text-center">
                    <h1 className="text-3xl font-luxury font-light text-gray-800 mb-2">Clients</h1>
                    <div className="w-16 h-0.5 bg-yellow-400 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-elegant">Gestion élégante de votre clientèle</p>
                </div>
                
                {/* Bouton d'ajout séparé */}
                <div className="flex justify-center mb-8">
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center justify-center px-6 py-3 bg-white border border-yellow-400 text-amber-700 font-elegant font-medium rounded-lg hover:bg-yellow-50 hover:border-yellow-500 transition-all duration-200 shadow-sm"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Ajouter un client
                    </button>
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

                {/* Barre de recherche et statistiques épurée */}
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
                                    placeholder="Rechercher par nom, email ou téléphone..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                />
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-8">
                            <div className="text-center">
                                <p className="text-2xl font-luxury font-light text-amber-700">{clients.length}</p>
                                <p className="text-sm text-gray-500 font-elegant">Total</p>
                            </div>
                            <div className="text-center">
                                <p className="text-2xl font-luxury font-light text-green-600">{filteredClients.length}</p>
                                <p className="text-sm text-gray-500 font-elegant">Résultats</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Liste des clients épurée */}
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                    {filteredClients.length > 0 ? (
                        <div className="divide-y divide-gray-50">
                            <div className="bg-amber-50/30 px-6 py-4">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm font-elegant font-medium text-gray-700">
                                    <div>Client</div>
                                    <div>Contact</div>
                                    <div>Adresse</div>
                                    <div className="text-center">Action</div>
                                </div>
                            </div>
                            
                            {filteredClients.map((client) => (
                                <div key={client.id_client} className="px-6 py-4 hover:bg-amber-50/20 transition-colors duration-200">
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                                        {/* Informations client */}
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10">
                                                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center">
                                                    <span className="text-white font-elegant font-medium text-sm">
                                                        {client.name.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-elegant font-medium text-gray-800">
                                                    {client.name}
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="text-sm text-gray-700 mb-1 font-elegant">
                                                <span className="inline-flex items-center">
                                                    <div className="w-1 h-3 bg-yellow-400 mr-2"></div>
                                                    {client.email}
                                                </span>
                                            </div>
                                            {client.phone && (
                                                <div className="text-sm text-gray-500 font-elegant">
                                                    <span className="inline-flex items-center">
                                                        <div className="w-1 h-3 bg-yellow-400 mr-2"></div>
                                                        {client.phone}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <div className="text-sm text-gray-700 font-elegant">
                                                <span className="inline-flex items-start">
                                                    <div className="w-1 h-3 bg-yellow-400 mr-2 mt-1"></div>
                                                    <span className="max-w-xs truncate">
                                                        {client.address || 'Non spécifiée'}
                                                    </span>
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex justify-center">
                                            <button 
                                                onClick={() => openEditModal(client)}
                                                className="inline-flex items-center px-3 py-2 bg-white border border-amber-300 text-amber-700 font-elegant font-medium rounded-lg hover:bg-amber-50 hover:border-amber-400 transition-all duration-200 text-sm"
                                            >
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                </svg>
                                                Modifier
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <div className="w-16 h-16 mx-auto mb-4 border-2 border-gray-200 rounded-full flex items-center justify-center">
                                <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-luxury font-light text-gray-600 mb-1">
                                {searchTerm ? 'Aucun résultat' : 'Aucun client'}
                            </h3>
                            <p className="text-gray-400 font-elegant text-sm mb-6">
                                {searchTerm 
                                    ? `Aucun client ne correspond à "${searchTerm}"`
                                    : 'Commencez par ajouter votre premier client'
                                }
                            </p>
                            {!searchTerm && (
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="inline-flex items-center px-4 py-2 bg-white border border-yellow-400 text-amber-700 font-elegant font-medium rounded-lg hover:bg-yellow-50 hover:border-yellow-500 transition-all duration-200"
                                >
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                    Ajouter le premier client
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Modal d'ajout épuré */}
                {showAddModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-xl p-8 w-full max-w-lg">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-luxury font-light text-gray-800">Ajouter un client</h3>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            
                            <form onSubmit={handleAddClient} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Nom complet *
                                    </label>
                                    <input
                                        name="name"
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                        placeholder="Ex: Rasolofomanana Jean"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Email *
                                    </label>
                                    <input
                                        name="email"
                                        type="email"
                                        required
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                        placeholder="jean.rasolo@example.com"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Téléphone
                                    </label>
                                    <input
                                        name="phone"
                                        type="tel"
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                        placeholder="+261 34 12 345 67"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Adresse
                                    </label>
                                    <textarea
                                        name="address"
                                        rows="3"
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 resize-none font-elegant"
                                        placeholder="Lot II F 45 Antananarivo"
                                    ></textarea>
                                </div>
                                
                                <div className="flex space-x-4 mt-6">
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 bg-white border border-green-500 text-green-700 hover:bg-green-50 hover:border-green-600 font-elegant font-medium rounded-xl transition-all duration-200"
                                    >
                                        ✓ Créer le client
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-elegant font-medium rounded-xl transition-all duration-200"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Modal de modification épuré */}
                {showEditModal && editingClient && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-xl p-8 w-full max-w-lg">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-luxury font-light text-gray-800">
                                    Modifier le client
                                </h3>
                                <button
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setEditingClient(null);
                                    }}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            
                            <form onSubmit={handleEditClient} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Nom complet *
                                    </label>
                                    <input
                                        name="name"
                                        type="text"
                                        required
                                        defaultValue={editingClient.name}
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                        placeholder="Ex: Rasolofomanana Jean"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Email *
                                    </label>
                                    <input
                                        name="email"
                                        type="email"
                                        required
                                        defaultValue={editingClient.email}
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                        placeholder="jean.rasolo@example.com"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Téléphone
                                    </label>
                                    <input
                                        name="phone"
                                        type="tel"
                                        defaultValue={editingClient.phone || ''}
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant"
                                        placeholder="+261 34 12 345 67"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">
                                        Adresse
                                    </label>
                                    <textarea
                                        name="address"
                                        rows="3"
                                        defaultValue={editingClient.address || ''}
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 resize-none font-elegant"
                                        placeholder="Lot II F 45 Antananarivo"
                                    ></textarea>
                                </div>
                                
                                <div className="flex space-x-4 mt-6">
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 bg-white border border-amber-500 text-amber-700 hover:bg-amber-50 hover:border-amber-600 font-elegant font-medium rounded-xl transition-all duration-200"
                                    >
                                        ✓ Sauvegarder
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowEditModal(false);
                                            setEditingClient(null);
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

export default ShowClients;