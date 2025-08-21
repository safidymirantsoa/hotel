const pool = require('../config/db');

async function getAllHotels() {
  const result = await pool.query('SELECT id_hotel, name FROM hotel');
  return result.rows;
}

async function insertHotel({name, nb_chambre, decri, location}) {
  const result = await pool.query(
    'INSERT INTO hotel (name, nb_chambre, decri, location) VALUES ($1, $2, $3, $4) RETURNING id_hotel',
    [name, nb_chambre, decri, location]
  );
  return result.rows[0];
}
async function getHotelById(hotelId) {
  
  try {
      const query = `
          SELECT 
              id_hotel, 
              name, 
              nb_chambre, 
              decri, 
              ST_X(location) as longitude, 
              ST_Y(location) as latitude,
              ST_AsText(location) as location_text
          FROM hotel 
          WHERE id_hotel = $1
      `;
      
      console.log('Requête SQL:', query);
      const result = await pool.query(query, [hotelId]);
      
      if (result.rows.length > 0) {
          const hotel = result.rows[0];
          console.log('Données brutes récupérées:', hotel);
          
          hotel.location = {
              longitude: parseFloat(hotel.longitude),
              latitude: parseFloat(hotel.latitude)
          };
          
          console.log('Hôtel avec coordonnées formatées:', hotel);
          return hotel;
      }
      
      console.log('Aucun hôtel trouvé avec cet ID');
      return null;
      
  } catch (error) {
      console.error('Erreur lors de la récupération de l\'hôtel:', error);
      throw error;
  }
}

module.exports = { getAllHotels, insertHotel, getHotelById };