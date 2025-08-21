const pool = require('../config/db');

async function getRoomsbyHotel(hotelId) {
    const result = await pool.query(
        'SELECT c.*,r.id_reservation, r.start_date, r.end_date, r.client_id, cl.name AS client_name FROM chambre c LEFT JOIN LATERAL (SELECT * FROM reservation r2 WHERE r2.id_chambre = c.id_chambre AND r2.end_date >= CURRENT_DATE ORDER BY r2.start_date ASC LIMIT 1) r ON true LEFT JOIN client cl ON r.client_id = cl.id_client WHERE c.id_hotel = $1;',
        [hotelId]
    );
    return result.rows;
}
async function getDetailsRooms(chambreId){
    const result = await pool.query(
        'SELECT * FROM chambre c WHERE id_chambre=$1',
        [chambreId]
    );
    return result.rows;
}

module.exports = { getRoomsbyHotel, getDetailsRooms };