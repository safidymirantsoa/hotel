const pool = require('../config/db');

async function insertClient({name,email,phone, address}){
    const result = await pool.query(
        'INSERT INTO client(name,email,phone,address) VALUES ($1,$2,$3,$4) RETURNING id_client',
        [name, email, phone, address]
    );
    return result.rows[0];
}
async function getAllClient(){
    const result= await pool.query('SELECT * FROM client');
    return result.rows;
}
async function getClientbyId(id_client){
    const result= await pool.query('SELECT * FROM client WHERE id_client=$1', [id_client]);
    return result.rows[0];
} 
async function updateClient({name,email,phone, address, id_client}){
    const result= await pool.query(
        'UPDATE client SET name=$1, email=$2, phone=$3, address=$4 WHERE id_client=$5 RETURNING id_client',
        [name,email,phone, address, id_client]
    );
    return result.rows[0];
}
async function getClientbyName(name){
    const result = await pool.query('SELECT * FROM client WHERE name=$1', [name]);
    return result.rows[0];
}
module.exports= { insertClient, getAllClient, getClientbyId, updateClient, getClientbyName };