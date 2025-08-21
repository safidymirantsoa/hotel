const reservationModel = require('../models/reservation');
const chambreModel = require('../models/chambre_client');
const chambreBasicModel = require('../models/chambre');

async function prixSejour(chambre_clientId){
    console.log('=== DEBUT prixSejour ===');
    console.log('chambre_clientId:', chambre_clientId);
    
    const chambreClient = await chambreModel.getChambre_clientbyId(chambre_clientId);
    if (!chambreClient) {
        throw new Error('No stay found for this chambre_clientId');
    }
    console.log('Données chambre_client:', chambreClient);
    
    const startDate = new Date(chambreClient.start_date);
    const endDate = chambreClient.end_date ? new Date(chambreClient.end_date) : new Date();
    const duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    console.log('Durée du séjour:', duration, 'jours');
    
    const chambreDetails = await chambreBasicModel.getDetailsRooms(chambreClient.id_chambre);
    if (!chambreDetails || chambreDetails.length === 0) {
        throw new Error('Chambre details not found');
    }
    
    const chambrePrice = parseFloat(chambreDetails[0].price);
    console.log('Prix par nuit:', chambrePrice);
    
    if (!chambrePrice || chambrePrice <= 0) {
        throw new Error('Invalid room price');
    }
    
    const totalPrice = chambrePrice * duration;
    console.log('Prix total calculé:', totalPrice);
    console.log('=== FIN prixSejour ===');
    
    return totalPrice;
}

async function getAllReservations(hotelId){
    return await reservationModel.getAllReservations(hotelId);
}

async function createNewReservation(resaData){
    const existingResa = await reservationModel.getReservationbyDate({
        datedebut: resaData.start_date,
        dateFin: resaData.end_date,
        id_chambre: resaData.id_chambre
    });
    if (existingResa.length > 0) {
        throw new Error('Il existe déjà une réservation sur cette période.');
    }
    const existingRent = await chambreModel.getchambre_clientbyDate({
        id_chambre: resaData.id_chambre,
        start_date: resaData.start_date,
        end_date: resaData.end_date
    });
    if (existingRent.length > 0) {
        throw new Error('Il existe déjà une location sur cette période.');
    }
    
    const reservation = await reservationModel.insertReservation(resaData);
    const resaStatus = await reservationModel.insertReservationStatus({
        id_reservation: reservation.id_reservation,
        id_status: 1
    });
    return {reservation, resaStatus};
}

async function acceptedReservation(reservationId){
    const resaStatus = await reservationModel.insertReservationStatus({
        id_reservation: reservationId,
        id_status: 2
    });
    return resaStatus;
}

async function cancelReservation(reservationId){
    const resaStatus = await reservationModel.insertReservationStatus({
        id_reservation: reservationId,
        id_status: 3
    });
    return resaStatus;
}

async function beginReservation(reservationId){
    const resaStatus = await reservationModel.insertReservationStatus({
        id_reservation: reservationId,
        id_status: 4
    });
    return resaStatus;
}

async function beginRent(rentData) {
    const existingRent = await chambreModel.getchambre_clientbyDate({
        id_chambre: rentData.id_chambre,
        start_date: rentData.start_date,
        end_date: rentData.end_date
    });
    if (existingRent.length > 0) {
        throw new Error('Il existe déjà une location sur cette période.');
    }
    const existingResa = await reservationModel.getReservationbyDate({
        datedebut: rentData.start_date,
        dateFin: rentData.end_date,
        id_chambre: rentData.id_chambre
    });
    if (existingResa.length > 0) {
        const clientHasReservation = existingResa.some(
            resa => resa.client_id === rentData.id_client
        );
        if (!clientHasReservation) {
            throw new Error('Il existe déjà une réservation sur cette période pour un autre client.');
        }
    }
    const rent = await chambreModel.insertChambre_client(rentData);
    return rent;
}

async function endRent(rentData){
    const rent = await chambreModel.leaveLocation(rentData);
    return rent;
}

async function getAllreservationByHotel(hotelId){
    return await reservationModel.getAllreservationByHotel(hotelId);
}
async function getClientbyName(name){
    return await reservationModel.getClientbyName(name);
}
module.exports = {getAllReservations, createNewReservation, acceptedReservation, 
                cancelReservation, beginReservation, beginRent, endRent, prixSejour, 
                getAllreservationByHotel, getClientbyName};