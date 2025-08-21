const pool = require('../config/db');

async function insertBudgetType({libelle}){
    const result= await pool.query(
        'INSERT INTO budget_type(libelle) VALUES ($1) RETURNING id_type',
        [libelle]
    );
    return result.rows[0];
}
async function getBudgetTypeById(id){
    const result = await pool.query(
        'SELECT * FROM budget_type WHERE id_type = $1',
        [id]
    );
    return result.rows[0];
}
async function getAllBudgetTypes(){
    const result = await pool.query(
        'SELECT * FROM budget_type'
    );
    return result.rows;
}
async function insertBudgetPrevision({id_hotel, id_type, amount, id_mode_payement, dateDebut, dateFin}){
    const result = await pool.query(
        'INSERT INTO budget_prevision (id_hotel, id_type, amount, id_mode_payement, dateDebut, dateFin) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_budget_prevision',
        [id_hotel, id_type, amount, id_mode_payement, dateDebut, dateFin]
    );
    return result.rows[0];
}
async function getBudgetPrevisionByHotel(hotelId){
    const result = await pool.query(
        'SELECT * FROM budget_prevision WHERE id_hotel = $1',
        [hotelId]
    );
    return result.rows;
}
async function getBudgetPrevisionById(id){
    const result = await pool.query(
        'SELECT * FROM budget_prevision WHERE id_budget_prevision = $1',
        [id]
    );
    return result.rows[0];
}
async function getAllBudgetPrevisions(){
    const result = await pool.query(
        'SELECT * FROM budget_prevision GROUP BY id_type'
    );
    return result.rows;
}
async function insertBudgetRealisation({id_hotel, id_type, amount, motif, id_mode_payement, date}){
    const result = await pool.query(
        'INSERT INTO budget_realisation (id_hotel, id_type, amount, motif, id_mode_payement, date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_budget_realisation',
        [id_hotel, id_type, amount, motif, id_mode_payement, date]
    );
    return result.rows[0];
}
async function getBudgetRealisationById(id){
    const result = await pool.query(
        'SELECT * FROM budget_realisation WHERE id_budget_realisation = $1',
        [id]
    );
    return result.rows[0];
}
async function getAllBudgetRealisations(){
    const result = await pool.query(
        'SELECT * FROM budget_realisation GROUP BY id_type'
    );
    return result.rows;
}
async function getBudgetRealisationByHotel(hotelId){
    const result = await pool.query(
        'SELECT * FROM budget_realisation WHERE id_hotel = $1',
        [hotelId]
    );
    return result.rows;
}
async function insertBudgetInvestissement({id_hotel, description, amount, date}){
    const result = await pool.query(
        'INSERT INTO investissement (id_hotel, description, amount, date) VALUES ($1, $2, $3, $4) RETURNING id_investissement',
        [id_hotel, description, amount, date]
    );
    return result.rows[0];
}
async function getInvestissementById(id){
    const result = await pool.query(
        'SELECT * FROM investissement WHERE id_investissement = $1',
        [id]
    );
    return result.rows[0];
}
async function getAllInvestissements(){
    const result = await pool.query(
        'SELECT * FROM investissement'
    );
    return result.rows;
}
async function getInvestissementsByHotelId(hotelId){
    const result = await pool.query(
        'SELECT * FROM investissement WHERE id_hotel = $1',
        [hotelId]
    );
    return result.rows;
}

module.exports = { insertBudgetType, getBudgetTypeById, getAllBudgetTypes, 
    insertBudgetPrevision, getBudgetPrevisionByHotel, getBudgetPrevisionById,getAllBudgetPrevisions, 
    getBudgetRealisationByHotel,insertBudgetRealisation, getBudgetRealisationById, getAllBudgetRealisations,
    insertBudgetInvestissement,getInvestissementById, getAllInvestissements, getInvestissementsByHotelId
};