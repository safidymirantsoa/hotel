const pool = require('../config/db');

async function getPics(chambreId){
    const result = await pool.query(
        'SELECT image_url FROM chambre_images WHERE id_chambre=$1',
        [chambreId]
    );
    return result.rows;
}
async function getPicsHotel(hotelId){
    const result = await pool.query(
        'SELECT image_url FROM hotel_images WHERE id_hotel=$1',
        [hotelId]
    );
    return result.rows;
}
module.exports = { getPics, getPicsHotel };