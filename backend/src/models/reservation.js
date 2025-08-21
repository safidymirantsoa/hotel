const pool= require('../config/db');

async function getAllReservations(hotelId){
    const result= await pool.query('SELECT * FROM reservation r JOIN chambre c ON r.id_chambre = c.id_chambre WHERE c.id_hotel = $1', [hotelId]);
    return result.rows;
}
async function getReservationById(reservationId) {
    const result = await pool.query(
        'SELECT * FROM reservation WHERE id_reservation = $1',
        [reservationId]
    );
    return result.rows[0];
}
async function getReservationbyDate({datedebut, dateFin, id_chambre}) {
    const result = await pool.query(
        `SELECT r.*
         FROM reservation r
         JOIN (
            SELECT id_reservation, MAX(id_reservation_status) AS last_status_id
            FROM reservation_status
            GROUP BY id_reservation
         ) rs_last ON r.id_reservation = rs_last.id_reservation
         JOIN reservation_status rs ON rs.id_reservation_status = rs_last.last_status_id
         WHERE r.id_chambre= $3 AND r.start_date >= $1 AND r.end_date <= $2
         AND (rs.id_status = 2 OR rs.id_status = 4)`,
        [datedebut, dateFin, id_chambre]
    );
    return result.rows;
}
async function insertReservation({id_chambre, start_date, end_date, client_id}){
    const result = await pool.query(
        'INSERT INTO reservation (id_chambre, start_date, end_date, client_id) VALUES ($1, $2, $3, $4) RETURNING id_reservation',
        [id_chambre, start_date, end_date, client_id]
    );
    return result.rows[0];
}
async function insertReservationStatus({id_reservation, id_status}){
    const result = await pool.query(
        'INSERT INTO reservation_status (id_reservation, id_status) VALUES ($1, $2) RETURNING id_reservation',
        [id_reservation, id_status]
    );
    return result.rows[0];
}
async function getAllReservationsbyChambre(chambreId){
    const result= await pool.query(
        'SELECT * FROM reservation r JOIN reservation_status rs ON rs.id_reservation = r.id_reservation WHERE r.id_chambre=$1 and rs.id_status = 2;',
        [chambreId]
    );
    return result.rows;
}
async function getAllreservationByHotel(hotelId){
    const result = await pool.query(
        `SELECT r.*, rs.id_status, 
                c.num as chambre_num, c.type as chambre_type, c.price as chambre_price,
                cl.name as client_name, cl.email as client_email, cl.phone as client_phone
         FROM reservation r 
         JOIN (
            SELECT rs1.id_status, rs1.id_reservation 
            FROM reservation_status rs1
            INNER JOIN (
                SELECT id_reservation, MAX(id_reservation_status) as maxId 
                FROM reservation_status 
                GROUP BY id_reservation
            ) rs2 ON rs1.id_reservation_status = rs2.maxId
         ) rs ON rs.id_reservation = r.id_reservation 
         JOIN chambre c ON r.id_chambre = c.id_chambre 
         JOIN client cl ON r.client_id = cl.id_client
         WHERE c.id_hotel = $1
         ORDER BY r.start_date DESC`,
        [hotelId]
    );
    return result.rows; 
}
module.exports = { getAllReservations, getReservationbyDate, insertReservation, insertReservationStatus, 
    getAllReservationsbyChambre, getAllreservationByHotel, getReservationById};