const pool = require('../config/db');

async function insertChambre_client({id_chambre, id_client, start_date, limit_date, end_date}){
    const result = await pool.query(
        'INSERT INTO chambre_client (id_chambre, id_client, start_date, limit_date, end_date) VALUES ($1,$2,$3,$4,$5) RETURNING id_chambre_client',
        [id_chambre, id_client, start_date, limit_date, end_date]
    );
    return result.rows[0];
}
async function getchambre_clientbyDate({id_chambre, start_date, end_date}){
    const result = await pool.query(
        'SELECT * FROM chambre_client WHERE id_chambre = $1 AND start_date < $3 AND end_date > $2',
        [id_chambre, start_date, end_date]
    );
    return result.rows;
}
async function getChambre_clientbyId(id_chambre_client){
    const result = await pool.query(
        'SELECT * FROM chambre_client WHERE id_chambre_client = $1',
        [id_chambre_client]
    );
    return result.rows[0];
}
async function leaveLocation({chambre_clientId, endDate}){
    const result= await pool.query(
        'UPDATE chambre_client SET end_date = $1 WHERE id_chambre_client= $2 RETURNING id_chambre_client',
        [endDate, chambre_clientId]
    );
    return result.rows[0];
}
async function getChambre_clientNow(chambreId){
    const result = await pool.query(
        `SELECT cc.*, c.name as client_name, c.email as client_email, c.phone as client_phone, 
                ch.num as chambre_num, ch.type as chambre_type, ch.price as chambre_price
         FROM chambre_client cc 
         JOIN client c ON cc.id_client = c.id_client
         JOIN chambre ch ON cc.id_chambre = ch.id_chambre
         WHERE cc.id_chambre = $1 
         AND cc.start_date <= CURRENT_DATE 
         AND (cc.end_date IS NULL OR cc.end_date >= CURRENT_DATE)
         ORDER BY cc.start_date DESC`,
        [chambreId]
    );
    return result.rows;
}
async function getAllChambre_clientNowByHotel(hotelId){
    const result = await pool.query(
        `SELECT cc.*, c.name as client_name, c.email as client_email, c.phone as client_phone, 
                ch.num as chambre_num, ch.type as chambre_type, ch.price as chambre_price
         FROM chambre_client cc 
         JOIN client c ON cc.id_client = c.id_client
         JOIN chambre ch ON cc.id_chambre = ch.id_chambre
         WHERE ch.id_hotel = $1 
         AND cc.start_date <= CURRENT_DATE 
         AND (cc.end_date IS NULL OR cc.end_date >= CURRENT_DATE)
         ORDER BY cc.start_date DESC`,
        [hotelId]
    );
    return result.rows;
}
async function getAllChambre_clientNow(){
    const result = await pool.query(
        `SELECT cc.*, c.name as client_name, c.email as client_email, c.phone as client_phone, 
                ch.num as chambre_num, ch.type as chambre_type, ch.price as chambre_price,
                h.name as hotel_name
         FROM chambre_client cc 
         JOIN client c ON cc.id_client = c.id_client
         JOIN chambre ch ON cc.id_chambre = ch.id_chambre
         JOIN hotel h ON ch.id_hotel = h.id_hotel
         WHERE cc.start_date <= CURRENT_DATE 
         AND (cc.end_date IS NULL OR cc.end_date >= CURRENT_DATE)
         ORDER BY cc.start_date DESC`
    );
    return result.rows;
}

module.exports = { insertChambre_client, getchambre_clientbyDate, getChambre_clientNow, leaveLocation, getAllChambre_clientNowByHotel, getAllChambre_clientNow,getChambre_clientbyId };