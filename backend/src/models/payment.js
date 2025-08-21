const pool = require('../config/db');

async function insertPaymentChambre({id_reservation, id_chambre_client, amount, id_mode_payement, ref}) {
    const result = await pool.query(
        'INSERT INTO payment_chambre (id_reservation,id_chambre_client, amount, id_mode_payement, ref) VALUES ($1, $2, $3, $4, $5) RETURNING id_payment_chambre',
        [id_reservation, id_chambre_client, amount, id_mode_payement, ref]
    );
    return result.rows[0];
}
async function insertPaymentReservation({id_reservation, amount, id_mode_payement, ref}) {
    const result = await pool.query(
        'INSERT INTO payment_reservation (id_reservation, amount, id_mode_payement, ref) VALUES ($1, $2, $3, $4) RETURNING id_payment_reservation',
        [id_reservation, amount, id_mode_payement, ref]
    );
    return result.rows[0];
}
async function getPaymentReservationbyId({id_reservation}){
    const result= await pool.query(
        'SELECT COALESCE(SUM(amount),0) as amount FROM payment_reservation WHERE id_reservation= $1',
        [id_reservation]
    );
    return result.rows[0];
}
async function getPaymentChambrebyId({id_chambre_client}){
    const result= await pool.query(
        'SELECT COALESCE(SUM(amount),0) as amount FROM payment_chambre WHERE id_chambre_client= $1',
        [id_chambre_client]
    );
    return result.rows[0];
}

module.exports = { insertPaymentChambre, insertPaymentReservation, getPaymentReservationbyId, getPaymentChambrebyId }