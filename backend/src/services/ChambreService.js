const ChambreModel = require('../models/chambre');
const picModel = require('../models/pic');
const reservationModel =  require('../models/reservation');
const chambreclientModel = require('../models/chambre_client');
const paymentService = require('./PaymentService');

async function getRoomsByHotel(hotelId) {
    const rooms = await ChambreModel.getRoomsbyHotel(hotelId);
    const activeLocations = await chambreclientModel.getAllChambre_clientNowByHotel(hotelId);
    
    const occupiedRooms = new Map();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    activeLocations.forEach(location => {
        const startDate = new Date(location.start_date);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = location.end_date ? new Date(location.end_date) : null;
        if (endDate) endDate.setHours(0, 0, 0, 0);
        
        const isActiveToday = startDate <= today && (!endDate || endDate >= today);
        
        if (isActiveToday) {
            const existing = occupiedRooms.get(location.id_chambre);
            if (!existing || new Date(location.start_date) > new Date(existing.start_date)) {
                occupiedRooms.set(location.id_chambre, location);
            }
        }
    });
    
    const roomsWithStatus = rooms.map(room => {
        const occupation = occupiedRooms.get(room.id_chambre);
        if (occupation) {
            return {
                ...room,
                client_name: occupation.client_name,
                start_date: occupation.start_date,
                end_date: occupation.end_date,
                isOccupied: true
            };
        }
        return {
            ...room,
            isOccupied: false
        };
    });
    
    return roomsWithStatus;
}

async function getDetailsRooms(roomsId){
    const pics = await picModel.getPics(roomsId); 
    const roomsArr = await ChambreModel.getDetailsRooms(roomsId);
    const room = roomsArr[0] || null; 
    const reservations = await reservationModel.getAllReservationsbyChambre(roomsId);
    const chambreClients = await chambreclientModel.getChambre_clientNow(roomsId);
 
    return { room, pics, reservations, chambreClients };
 }
 async function getAllChambre_clientNowByHotel(hotelId) {
    const chambreClients = await chambreclientModel.getAllChambre_clientNowByHotel(hotelId);
    
    const chambreClientsWithPayments = await Promise.all(
        chambreClients.map(async (chambreClient) => {
            try {
                const paymentChambre = await paymentService.getPaymentChambrebyId(chambreClient.id_chambre_client);
                const chambreDetails = await chambreclientModel.getChambre_clientbyId(chambreClient.id_chambre_client);
                
                let paymentReservation = { amount: 0 };
                if (chambreDetails.id_reservation) {
                    paymentReservation = await paymentService.getPaymentReservationbyId(chambreClient.id_reservation);
                }
                
                const startDate = new Date(chambreClient.start_date);
                const endDate = chambreClient.end_date ? new Date(chambreClient.end_date) : new Date();
                const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
                const totalPrice = parseFloat(chambreClient.chambre_price) * nights;
                
                const paymentChambreAmount = parseFloat(paymentChambre?.amount) || 0;
                const paymentReservationAmount = parseFloat(paymentReservation?.amount) || 0;
                const totalPaid = paymentChambreAmount + paymentReservationAmount;
                
                return {
                    ...chambreClient,
                    payment_chambre: paymentChambreAmount,
                    resaId: chambreDetails.id_reservation,
                    payment_reservation: paymentReservationAmount,   // Number
                    total_paid: totalPaid,                          // Number (addition correcte)
                    total_price: totalPrice,
                    nights: nights,
                    remaining_balance: totalPrice - totalPaid
                };
            } catch (error) {
                console.error(`Erreur lors du calcul des paiements pour chambre_client ${chambreClient.id_chambre_client}:`, error);
                return {
                    ...chambreClient,
                    payment_chambre: 0,
                    payment_reservation: 0,
                    total_paid: 0,
                    total_price: 0,
                    nights: 0,
                    remaining_balance: 0
                };
            }
        })
    );
    
    return chambreClientsWithPayments;
}
module.exports = { getRoomsByHotel, getDetailsRooms, getAllChambre_clientNowByHotel };