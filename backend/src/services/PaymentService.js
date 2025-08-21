const paymentModel = require('../models/payment');
const chambreModel = require('../models/chambre');
const reservationService = require('./ReservationService');
const reservationModel = require('../models/reservation'); 

async function insertPaymentChambre(paymentData) {
    console.log('=== DEBUT insertPaymentChambre ===');
    console.log('Données reçues:', paymentData);
    
    if (!paymentData.id_chambre_client) {
        throw new Error('id_chambre_client is required for payment chambre');
    }
    
    try {
        const existingPaymentChambre = await paymentModel.getPaymentChambrebyId({
            id_chambre_client: paymentData.id_chambre_client
        });
        console.log('Paiements chambre existants:', existingPaymentChambre);
        
        let existingPaymentReservation = { amount: 0 };
        if (paymentData.id_reservation) {
            existingPaymentReservation = await paymentModel.getPaymentReservationbyId({
                id_reservation: paymentData.id_reservation
            });
            console.log('Paiements réservation existants:', existingPaymentReservation);
        }
        
        const prixSejour = await reservationService.prixSejour(paymentData.id_chambre_client);
        console.log('Prix total du séjour:', prixSejour);
        const totalPaymentsExistants = parseFloat(existingPaymentChambre.amount || 0) + 
                                     parseFloat(existingPaymentReservation.amount || 0);
        console.log('Total paiements existants:', totalPaymentsExistants);
        
        const nouveauTotal = totalPaymentsExistants + parseFloat(paymentData.amount);
        console.log('Nouveau total avec ce paiement:', nouveauTotal);
        
        if (nouveauTotal > prixSejour) {
            throw new Error(`Payment exceeds the required amount. Required: ${prixSejour}, Already paid: ${totalPaymentsExistants}, Trying to pay: ${paymentData.amount}`);
        }
        
        const payment = await paymentModel.insertPaymentChambre(paymentData);
        console.log('Paiement inséré:', payment);
        
        console.log('=== FIN insertPaymentChambre ===');
        return payment;
        
    } catch (error) {
        console.error('Erreur dans insertPaymentChambre:', error);
        throw error;
    }
}

async function insertPaymentReservation(paymentData) {
    console.log('=== DEBUT insertPaymentReservation ===');
    console.log('Données reçues:', paymentData);
    
    if (!paymentData.id_reservation) {
        throw new Error('id_reservation is required for payment reservation');
    }
    
    const payment = await paymentModel.insertPaymentReservation(paymentData);
    console.log('Paiement inséré:', payment);
    
    const reservationDetails = await reservationModel.getReservationById(paymentData.id_reservation);
    if (!reservationDetails) {
        throw new Error('Reservation not found');
    }
    console.log('Détails réservation:', reservationDetails);
    
    const chambreDetails = await chambreModel.getDetailsRooms(reservationDetails.id_chambre);
    if (!chambreDetails || chambreDetails.length === 0) {
        throw new Error('Chambre not found');
    }
    console.log('Détails chambre:', chambreDetails[0]);
    
    const priceOneNight = parseFloat(chambreDetails[0].price);
    console.log(`Prix par nuit: ${priceOneNight}`);
    
    const existingPayment = await paymentModel.getPaymentReservationbyId({id_reservation: paymentData.id_reservation});
    console.log('Total des paiements:', existingPayment.amount);
    
    if (existingPayment.amount >= priceOneNight) {
        console.log('CONDITIONS REMPLIES - Confirmation de la réservation');
        await reservationService.acceptedReservation(paymentData.id_reservation);
    } else {
        console.log(`PAIEMENT INSUFFISANT - Reçu: ${existingPayment.amount}, Requis: ${priceOneNight}`);
    }
    console.log('=== FIN insertPaymentReservation ===');
    return payment;
}

async function getPaymentReservationbyId(id_reservation) {
    return await paymentModel.getPaymentReservationbyId({ id_reservation });
}

async function getPaymentChambrebyId(id_chambre_client) {
    return await paymentModel.getPaymentChambrebyId({ id_chambre_client });
}

module.exports= { insertPaymentChambre, insertPaymentReservation, getPaymentReservationbyId, getPaymentChambrebyId};