const paymentService = require('../services/PaymentService');

async function insertPaymentChambre(req, res) {
    try {
        const paymentData = req.body;
        const result = await paymentService.insertPaymentChambre(paymentData);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}
async function insertPaymentReservation(req, res) {
    try {
        const paymentData = req.body;
        const result = await paymentService.insertPaymentReservation(paymentData);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}
async function getPaymentReservationbyId(req, res) {
    try {
        const { id_reservation } = req.params;
        const result = await paymentService.getPaymentReservationbyId(id_reservation);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}
async function getPaymentChambrebyId(req, res) {
    try {
        const { id_chambre_client } = req.params;
        const result = await paymentService.getPaymentChambrebyId(id_chambre_client);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

module.exports = { insertPaymentChambre, insertPaymentReservation, getPaymentReservationbyId, getPaymentChambrebyId };