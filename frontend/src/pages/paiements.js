import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

function Paiements() {
    const [types, setTypes] = useState([]);
    const [previsions, setPrevisions] = useState([]);
    const [realisations, setRealisations] = useState([]);
    const [investissements, setInvestissements] = useState([]);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [modalType, setModalType] = useState('');
    const [hotelId, setHotelId] = useState(null);
    const [selectedPeriod, setSelectedPeriod] = useState('month');
    const navigate = useNavigate();

    useEffect(() => {
        const storedHotelId = localStorage.getItem('hotelId');
        if (!storedHotelId) {
            navigate('/');
            return;
        }
        
        setHotelId(storedHotelId); 
        fetchData(storedHotelId);
    }, [navigate]); 

    const fetchData = (hotelId) => {
        fetch(`http://localhost:5000/api/budget/types`)
            .then(response => response.json())
            .then(data => setTypes(data))
            .catch(error => console.error('Error fetching budget types:', error));

        fetch(`http://localhost:5000/api/budget/previsions/hotel/${hotelId}`)
            .then(response => response.json())
            .then(data => setPrevisions(data))
            .catch(error => console.error('Error fetching budget previsions:', error));

        fetch(`http://localhost:5000/api/budget/realisations/hotel/${hotelId}`)
            .then(response => response.json())
            .then(data => setRealisations(data))
            .catch(error => console.error('Error fetching budget realisations:', error));

        fetch(`http://localhost:5000/api/budget/investissements/hotel/${hotelId}`)
            .then(response => response.json())
            .then(data => setInvestissements(data))
            .catch(error => console.error('Error fetching budget investissements:', error));
    };

    // Fonction pour obtenir le nom du type de budget
    const getTypeName = (typeId) => {
        const type = types.find(t => t.id_type === typeId);
        return type ? type.libelle : 'Type inconnu';
    };

    // Fonction pour vérifier si une date est dans une période
    const isDateInPeriod = (date, dateDebut, dateFin) => {
        const checkDate = new Date(date);
        const startDate = new Date(dateDebut);
        const endDate = new Date(dateFin);
        return checkDate >= startDate && checkDate <= endDate;
    };

    // Fonction pour obtenir les réalisations correspondant à une prévision
    const getRealisationsForPrevision = (prevision) => {
        return realisations.filter(realisation => 
            realisation.id_type === prevision.id_type &&
            isDateInPeriod(realisation.date, prevision.datedebut, prevision.datefin)
        );
    };

    // Préparer les données pour les graphiques
    const prepareChartData = () => {
        const monthlyData = {};
        
        // Traiter les prévisions
        previsions.forEach(prevision => {
            const date = new Date(prevision.datedebut);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { 
                    month: monthKey, 
                    previsions: 0, 
                    realisations: 0, 
                    investissements: 0,
                    monthLabel: date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'short' })
                };
            }
            monthlyData[monthKey].previsions += parseFloat(prevision.amount);
        });

        // Traiter les réalisations
        realisations.forEach(realisation => {
            const date = new Date(realisation.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { 
                    month: monthKey, 
                    previsions: 0, 
                    realisations: 0, 
                    investissements: 0,
                    monthLabel: date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'short' })
                };
            }
            monthlyData[monthKey].realisations += parseFloat(realisation.amount);
        });

        // Traiter les investissements
        investissements.forEach(investissement => {
            const date = new Date(investissement.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { 
                    month: monthKey, 
                    previsions: 0, 
                    realisations: 0, 
                    investissements: 0,
                    monthLabel: date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'short' })
                };
            }
            monthlyData[monthKey].investissements += parseFloat(investissement.amount);
        });

        return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));
    };

    // Préparer les données pour le graphique en secteurs des types
    const prepareTypeDistribution = () => {
        const typeData = {};
        
        realisations.forEach(realisation => {
            const typeName = getTypeName(realisation.id_type);
            if (!typeData[typeName]) {
                typeData[typeName] = 0;
            }
            typeData[typeName] += parseFloat(realisation.amount);
        });

        return Object.entries(typeData).map(([name, value]) => ({ name, value }));
    };

    const chartData = prepareChartData();
    const typeDistribution = prepareTypeDistribution();
    
    // Couleurs pour les graphiques (palette dorée/ambrée)
    const COLORS = ['#F59E0B', '#EAB308', '#FCD34D', '#FEF3C7', '#FFFBEB', '#92400E'];

    // Trier les prévisions par date de début
    const sortedPrevisions = [...previsions].sort((a, b) => 
        new Date(a.datedebut) - new Date(b.datedebut)
    );

    // Calculer les totaux
    const totalPrevisions = previsions.reduce((sum, item) => sum + parseFloat(item.amount), 0);
    const totalRealisations = realisations.reduce((sum, item) => sum + parseFloat(item.amount), 0);
    const totalInvestissements = investissements.reduce((sum, item) => sum + parseFloat(item.amount), 0);
    const totalDepenses = totalRealisations + totalInvestissements;
    const ecartTotal = totalDepenses - totalPrevisions;

    // Fonction pour gérer l'ajout d'une nouvelle dépense/prévision
    const handleAddExpense = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        if (!hotelId) {
            setMessage('Erreur: ID de l\'hôtel manquant');
            setMessageType('error');
            return;
        }

        const expenseData = {
            id_hotel: parseInt(hotelId),
            amount: parseFloat(formData.get('amount'))
        };

        if (modalType === 'realisation') {
            expenseData.id_type = parseInt(formData.get('type'));
            expenseData.motif = formData.get('motif');
            expenseData.id_mode_payement = parseInt(formData.get('mode_payment'));
            expenseData.date = formData.get('date');
        } else if (modalType === 'investissement') {
            expenseData.description = formData.get('description');
            expenseData.date = formData.get('date');
        } else if (modalType === 'prevision') {
            expenseData.id_type = parseInt(formData.get('type'));
            expenseData.description = formData.get('description');
            expenseData.id_mode_payement = parseInt(formData.get('mode_payment'));
            expenseData.dateDebut = formData.get('dateDebut');
            expenseData.dateFin = formData.get('dateFin');
        }

        try {
            const endpoint = modalType === 'realisation' 
                ? 'http://localhost:5000/api/budget/realisation'
                : modalType === 'investissement'
                ? 'http://localhost:5000/api/budget/investissement'
                : 'http://localhost:5000/api/budget/prevision';

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(expenseData)
            });

            if (response.ok) {
                setMessage(`${modalType === 'prevision' ? 'Prévision' : modalType === 'investissement' ? 'Investissement' : 'Réalisation'} ajouté(e) avec succès`);
                setMessageType('success');
                setShowAddModal(false);
                fetchData(hotelId);
                
                setTimeout(() => {
                    setMessage('');
                    setMessageType('');
                }, 3000);
            } else {
                const result = await response.json();
                setMessage(result.error || 'Erreur lors de l\'ajout');
                setMessageType('error');
            }
        } catch (error) {
            setMessage('Erreur réseau');
            setMessageType('error');
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header épuré */}
                <div className="mb-12 text-center">
                    <h1 className="text-3xl font-luxury font-light text-gray-800 mb-2">Gestion du Budget</h1>
                    <div className="w-16 h-0.5 bg-yellow-400 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-elegant">Suivi élégant de vos prévisions et réalisations</p>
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

                {/* Boutons d'action épurés */}
                <div className="flex justify-center mb-8">
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                        <div className="flex flex-wrap justify-center gap-3">
                            <button
                                onClick={() => { setModalType('prevision'); setShowAddModal(true); }}
                                className="px-4 py-2 bg-white border border-blue-400 text-blue-700 hover:bg-blue-50 hover:border-blue-500 font-elegant font-medium rounded-lg transition-all duration-200"
                            >
                                + Ajouter Prévision
                            </button>
                            <button
                                onClick={() => { setModalType('realisation'); setShowAddModal(true); }}
                                className="px-4 py-2 bg-white border border-green-400 text-green-700 hover:bg-green-50 hover:border-green-500 font-elegant font-medium rounded-lg transition-all duration-200"
                            >
                                + Ajouter Réalisation
                            </button>
                            <button
                                onClick={() => { setModalType('investissement'); setShowAddModal(true); }}
                                className="px-4 py-2 bg-white border border-purple-400 text-purple-700 hover:bg-purple-50 hover:border-purple-500 font-elegant font-medium rounded-lg transition-all duration-200"
                            >
                                + Ajouter Investissement
                            </button>
                        </div>
                    </div>
                </div>

                {/* Statistiques épurées */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 font-elegant">Total Prévu</p>
                                <p className="text-2xl font-luxury font-light text-blue-600">{totalPrevisions.toLocaleString()} Ar</p>
                            </div>
                            <div className="p-2 bg-amber-50 rounded-full">
                                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 font-elegant">Total Réalisé</p>
                                <p className="text-2xl font-luxury font-light text-green-600">{totalRealisations.toLocaleString()} Ar</p>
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
                                <p className="text-sm text-gray-500 font-elegant">Investissements</p>
                                <p className="text-2xl font-luxury font-light text-purple-600">{totalInvestissements.toLocaleString()} Ar</p>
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
                                <p className="text-sm text-gray-500 font-elegant">Écart</p>
                                <p className={`text-2xl font-luxury font-light ${ecartTotal >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                                    {ecartTotal >= 0 ? '+' : ''}{ecartTotal.toLocaleString()} Ar
                                </p>
                            </div>
                            <div className="p-2 bg-amber-50 rounded-full">
                                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Graphiques */}
                {chartData.length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Graphique linéaire - Évolution mensuelle */}
                        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                            <div className="mb-4">
                                <h3 className="text-lg font-luxury font-light text-gray-800 mb-1">Évolution Mensuelle</h3>
                                <div className="w-8 h-0.5 bg-yellow-400 mb-2"></div>
                                <p className="text-sm text-gray-500 font-elegant">Comparaison prévisions vs réalisations</p>
                            </div>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                                    <XAxis 
                                        dataKey="monthLabel" 
                                        stroke="#6b7280"
                                        fontSize={12}
                                        fontFamily="system-ui"
                                    />
                                    <YAxis 
                                        stroke="#6b7280"
                                        fontSize={12}
                                        fontFamily="system-ui"
                                        tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                                    />
                                    <Tooltip 
                                        contentStyle={{ 
                                            backgroundColor: '#ffffff', 
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '12px',
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                        }}
                                        formatter={(value) => [`${value.toLocaleString()} Ar`, '']}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="previsions" 
                                        stroke="#3b82f6" 
                                        strokeWidth={3}
                                        dot={{ fill: '#3b82f6', strokeWidth: 2, r: 5 }}
                                        name="Prévisions"
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="realisations" 
                                        stroke="#10b981" 
                                        strokeWidth={3}
                                        dot={{ fill: '#10b981', strokeWidth: 2, r: 5 }}
                                        name="Réalisations"
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="investissements" 
                                        stroke="#8b5cf6" 
                                        strokeWidth={3}
                                        dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 5 }}
                                        name="Investissements"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Graphique en aires - Cumul des dépenses */}
                        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
                            <div className="mb-4">
                                <h3 className="text-lg font-luxury font-light text-gray-800 mb-1">Répartition des Dépenses</h3>
                                <div className="w-8 h-0.5 bg-yellow-400 mb-2"></div>
                                <p className="text-sm text-gray-500 font-elegant">Vue d'ensemble des flux financiers</p>
                            </div>
                            <ResponsiveContainer width="100%" height={300}>
                                <AreaChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                                    <XAxis 
                                        dataKey="monthLabel" 
                                        stroke="#6b7280"
                                        fontSize={12}
                                        fontFamily="system-ui"
                                    />
                                    <YAxis 
                                        stroke="#6b7280"
                                        fontSize={12}
                                        fontFamily="system-ui"
                                        tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                                    />
                                    <Tooltip 
                                        contentStyle={{ 
                                            backgroundColor: '#ffffff', 
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '12px',
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                        }}
                                        formatter={(value) => [`${value.toLocaleString()} Ar`, '']}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="realisations" 
                                        stackId="1"
                                        stroke="#10b981" 
                                        fill="#10b981" 
                                        fillOpacity={0.3}
                                        name="Réalisations"
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="investissements" 
                                        stackId="1"
                                        stroke="#8b5cf6" 
                                        fill="#8b5cf6" 
                                        fillOpacity={0.3}
                                        name="Investissements"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Graphique en secteurs - Répartition par type */}
                {typeDistribution.length > 0 && (
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6 mb-8">
                        <div className="mb-4">
                            <h3 className="text-lg font-luxury font-light text-gray-800 mb-1">Répartition par Type de Dépense</h3>
                            <div className="w-8 h-0.5 bg-yellow-400 mb-2"></div>
                            <p className="text-sm text-gray-500 font-elegant">Analyse des catégories de réalisations</p>
                        </div>
                        <ResponsiveContainer width="100%" height={400}>
                            <PieChart>
                                <Pie
                                    data={typeDistribution}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={120}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {typeDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: '#ffffff', 
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '12px',
                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                    }}
                                    formatter={(value) => [`${value.toLocaleString()} Ar`, 'Montant']}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Tableau des prévisions avec réalisations épuré */}
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden mb-8">
                    <div className="px-6 py-4 border-b bg-amber-50/30">
                        <h3 className="text-lg font-luxury font-light text-gray-800">
                            Prévisions vs Réalisations
                        </h3>
                        <p className="text-sm text-gray-500 font-elegant mt-1">Détail par période budgétaire</p>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-amber-50/20 border-b">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">Période</th>
                                    <th className="px-6 py-3 text-right text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">Prévu (Ar)</th>
                                    <th className="px-6 py-3 text-left text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">Réalisations</th>
                                    <th className="px-6 py-3 text-right text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">Total Réalisé (Ar)</th>
                                    <th className="px-6 py-3 text-right text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">Écart (Ar)</th>
                                    <th className="px-6 py-3 text-right text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">%</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {sortedPrevisions.map((prevision) => {
                                    const realisationsCorrespondantes = getRealisationsForPrevision(prevision);
                                    const totalRealise = realisationsCorrespondantes.reduce((sum, r) => sum + parseFloat(r.amount), 0);
                                    const ecart = totalRealise - parseFloat(prevision.amount);
                                    const pourcentage = parseFloat(prevision.amount) > 0 ? ((totalRealise / parseFloat(prevision.amount)) * 100) : 0;
                                    
                                    return (
                                        <tr key={prevision.id_budget_prevision} className="hover:bg-amber-50/20 transition-colors duration-200">
                                            <td className="px-6 py-4 text-sm font-elegant font-medium text-gray-900">
                                                <div className="flex items-center">
                                                    <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                    {getTypeName(prevision.id_type)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 font-elegant">
                                                <div>
                                                    <div className="font-medium">
                                                        {new Date(prevision.datedebut).toLocaleDateString('fr-FR')}
                                                    </div>
                                                    <div className="text-gray-500">
                                                        au {new Date(prevision.datefin).toLocaleDateString('fr-FR')}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-right font-elegant font-medium text-blue-600">
                                                {parseFloat(prevision.amount).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900">
                                                {realisationsCorrespondantes.length > 0 ? (
                                                    <div className="space-y-2">
                                                        {realisationsCorrespondantes.map((realisation, index) => (
                                                            <div key={realisation.id_budget_realisation} 
                                                                 className="bg-amber-50 rounded-lg p-3 border-l-4 border-yellow-400">
                                                                <div className="flex justify-between items-start mb-1">
                                                                    <div className="font-elegant font-medium text-gray-800 text-sm">
                                                                        {realisation.motif}
                                                                    </div>
                                                                    <span className="bg-green-100 text-green-800 text-xs font-elegant font-medium px-2 py-1 rounded-full">
                                                                        {parseFloat(realisation.amount).toLocaleString()} Ar
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center text-xs text-gray-500 font-elegant">
                                                                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                                                                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                                    </svg>
                                                                    {new Date(realisation.date).toLocaleDateString('fr-FR', {
                                                                        day: '2-digit',
                                                                        month: 'short',
                                                                        year: 'numeric'
                                                                    })}
                                                                </div>
                                                            </div>
                                                        ))}
                                                        {realisationsCorrespondantes.length > 1 && (
                                                            <div className="pt-2 border-t border-gray-200">
                                                                <div className="text-xs text-gray-600 font-elegant font-medium">
                                                                    Total: {realisationsCorrespondantes.length} réalisation{realisationsCorrespondantes.length > 1 ? 's' : ''}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-center py-4">
                                                        <div className="text-center">
                                                            <div className="w-8 h-8 mx-auto mb-2 border-2 border-gray-200 rounded-full flex items-center justify-center">
                                                                <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                                                                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                                </svg>
                                                            </div>
                                                            <span className="text-gray-400 text-sm font-elegant italic">Aucune réalisation</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-right font-elegant font-medium text-green-600">
                                                {totalRealise > 0 ? totalRealise.toLocaleString() : '-'}
                                            </td>
                                            <td className={`px-6 py-4 text-sm text-right font-elegant font-medium ${
                                                ecart > 0 ? 'text-red-600' : ecart < 0 ? 'text-green-600' : 'text-gray-600'
                                            }`}>
                                                {ecart !== 0 ? `${ecart > 0 ? '+' : ''}${ecart.toLocaleString()}` : '-'}
                                            </td>
                                            <td className={`px-6 py-4 text-sm text-right font-elegant font-medium ${
                                                pourcentage > 100 ? 'text-red-600' : pourcentage > 80 ? 'text-orange-600' : 'text-green-600'
                                            }`}>
                                                {pourcentage > 0 ? `${pourcentage.toFixed(1)}%` : '-'}
                                            </td>
                                        </tr>
                                    );
                                })}
                                
                                {/* Ligne des totaux épurée */}
                                {sortedPrevisions.length > 0 && (
                                    <tr className="bg-amber-50/30 font-elegant font-semibold">
                                        <td className="px-6 py-4 text-sm text-gray-800" colSpan="2">TOTAL PRÉVISIONS</td>
                                        <td className="px-6 py-4 text-sm text-right text-blue-600">
                                            {totalPrevisions.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-800">-</td>
                                        <td className="px-6 py-4 text-sm text-right text-green-600">
                                            {totalRealisations.toLocaleString()}
                                        </td>
                                        <td className={`px-6 py-4 text-sm text-right ${
                                            (totalRealisations - totalPrevisions) > 0 ? 'text-red-600' : 'text-green-600'
                                        }`}>
                                            {((totalRealisations - totalPrevisions) > 0 ? '+' : '') + (totalRealisations - totalPrevisions).toLocaleString()}
                                        </td>
                                        <td className={`px-6 py-4 text-sm text-right ${
                                            totalPrevisions > 0 && (totalRealisations / totalPrevisions * 100) > 100 ? 'text-red-600' : 'text-green-600'
                                        }`}>
                                            {totalPrevisions > 0 ? `${((totalRealisations / totalPrevisions) * 100).toFixed(1)}%` : '-'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Message si aucune prévision */}
                    {sortedPrevisions.length === 0 && (
                        <div className="p-20 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 border-2 border-gray-200 rounded-full flex items-center justify-center">
                                <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-luxury font-light text-gray-600 mb-1">Aucune prévision budgétaire</h3>
                            <p className="text-gray-400 font-elegant text-sm">Commencez par ajouter une prévision</p>
                        </div>
                    )}
                </div>

                {/* Investissements séparés épurés */}
                {investissements.length > 0 && (
                    <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b bg-purple-50/30">
                            <h3 className="text-lg font-luxury font-light text-purple-800">
                                Investissements ({investissements.length})
                            </h3>
                            <p className="text-sm text-gray-500 font-elegant mt-1">Dépenses d'équipement et d'amélioration</p>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-purple-50/20 border-b">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">Description</th>
                                        <th className="px-6 py-3 text-left text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-3 text-right text-xs font-elegant font-medium text-gray-700 uppercase tracking-wider">Montant (Ar)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {investissements.map((investissement) => (
                                        <tr key={investissement.id_investissement} className="hover:bg-purple-50/20 transition-colors duration-200">
                                            <td className="px-6 py-4 text-sm text-gray-900 font-elegant">
                                                <div className="flex items-center">
                                                    <div className="w-1 h-4 bg-yellow-400 mr-3"></div>
                                                    {investissement.description}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 font-elegant">
                                                {new Date(investissement.date).toLocaleDateString('fr-FR')}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-right font-elegant font-medium text-purple-600">
                                                {parseFloat(investissement.amount).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                    <tr className="bg-purple-50/30 font-elegant font-semibold">
                                        <td className="px-6 py-4 text-sm text-purple-800" colSpan="2">TOTAL INVESTISSEMENTS</td>
                                        <td className="px-6 py-4 text-sm text-right text-purple-600">
                                            {totalInvestissements.toLocaleString()}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Modal d'ajout épuré */}
                {showAddModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-xl p-8 w-full max-w-md">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-luxury font-light text-gray-800">
                                    Ajouter {modalType === 'realisation' ? 'une réalisation' : modalType === 'investissement' ? 'un investissement' : 'une prévision'}
                                </h3>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <form onSubmit={handleAddExpense} className="space-y-4">
                                {(modalType === 'realisation' || modalType === 'prevision') && (
                                    <div>
                                        <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Type</label>
                                        <select name="type" required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant">
                                            <option value="">Sélectionnez un type</option>
                                            {types.map(type => (
                                                <option key={type.id_type} value={type.id_type}>{type.libelle}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {modalType === 'realisation' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Motif</label>
                                            <input name="motif" type="text" required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Mode de paiement</label>
                                            <select name="mode_payment" required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant">
                                                <option value="">Sélectionnez un mode</option>
                                                <option value="1">Virement bancaire</option>
                                                <option value="2">Carte bancaire</option>
                                                <option value="3">Espèces</option>
                                                <option value="4">Chèque</option>
                                                <option value="5">Mobile money</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Date</label>
                                            <input name="date" type="date" required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant" />
                                        </div>
                                    </>
                                )}

                                {modalType === 'investissement' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Description</label>
                                            <textarea name="description" required rows="2" className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 resize-none font-elegant"></textarea>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Date</label>
                                            <input name="date" type="date" required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant" />
                                        </div>
                                    </>
                                )}

                                {modalType === 'prevision' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Description</label>
                                            <textarea name="description" rows="2" className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 resize-none font-elegant"></textarea>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Mode de paiement</label>
                                            <select name="mode_payment" required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant">
                                                <option value="">Sélectionnez un mode</option>
                                                <option value="1">Virement bancaire</option>
                                                <option value="2">Carte bancaire</option>
                                                <option value="3">Espèces</option>
                                                <option value="4">Chèque</option>
                                                <option value="5">Mobile money</option>
                                            </select>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Date début</label>
                                                <input name="dateDebut" type="date" required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Date fin</label>
                                                <input name="dateFin" type="date" required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant" />
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div>
                                    <label className="block text-sm font-elegant font-medium text-gray-700 mb-2">Montant (Ar)</label>
                                    <input name="amount" type="number" step="0.01" required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-300 focus:border-amber-400 transition-all duration-200 font-elegant" />
                                </div>

                                <div className="flex space-x-4 mt-6">
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 bg-white border border-green-500 text-green-700 hover:bg-green-50 hover:border-green-600 font-elegant font-medium rounded-xl transition-all duration-200"
                                    >
                                        ✓ Ajouter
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
            </div>
        </div>
    );
}

export default Paiements;