const pool = require('../config/db');

async function newPrice({ id_chambre, price }){
    const prix = await pool.query(
        'INSERT INTO prix_historique(id_chambre, price, date_effective) VALUES ($1,$2, NOW) RETURNING id_prix',
        [id_chambre, price, date_effective]
    );
    return prix.rows[0];
}
async function updatePriceChambre({id_chambre, price}){
    const result = await pool.query(
        'UPDATE chambre SET price = $2 WHERE id_chambre= $1 RETURNING id_chambre',
        [id_chambre, price]
    );
    return result.rows[0];
}


module.exports = {newPrice, updatePriceChambre};