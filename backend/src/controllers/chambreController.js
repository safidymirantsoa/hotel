const ChambreService = require('../services/ChambreService');

async function getRoomsByHotel(req, res){
    try {
       const rooms = await ChambreService.getRoomsByHotel(req.params.hotelId);
       res.json(rooms); 
       
    } catch (err) {
        res.status(500).json({ error: 'Erreur lors de la récupération des chambres' });
    }
}
async function getDetailsRooms(req, res) {
    try {
        const roomsId = req.params.roomsId;
        const details = await ChambreService.getDetailsRooms(roomsId);
        res.json(details);
    } catch (err) {
        res.status(500).json({ error: 'Erreur lors de la récupération des détails de la chambre' });
    }
}
async function getAllChambre_clientNowByHotel(req, res) {
    try {
        const hotelId = req.params.hotelId;
        const chambreClients = await ChambreService.getAllChambre_clientNowByHotel(hotelId);
        res.json(chambreClients);
    } catch (err) {
        res.status(500).json({ error: 'Erreur lors de la récupération des chambres clients' });
    }
}
module.exports = { getRoomsByHotel, getDetailsRooms, getAllChambre_clientNowByHotel };
