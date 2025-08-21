const HotelService = require('../services/HotelService');

async function getHotels(req, res) {
  try {
    const hotels = await HotelService.fetchAllHotels();
    res.json(hotels);
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la récupération des hôtels' });
  }
}

async function addHotel(req,res) {
    try {
        const hotel = await HotelService.createHotel(req.body);
        res.status(201).json(hotel);
    } catch (err) {
        res.status(500).json({ error: 'Erreur lors de l\'insertion des hôtels' });
    }
}
module.exports = { getHotels, addHotel };