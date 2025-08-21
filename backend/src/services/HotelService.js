const hotelModel = require('../models/hotel');

async function fetchAllHotels() {
  return await hotelModel.getAllHotels();
}

async function createHotel(hotelData){
    return await hotelModel.insertHotel(hotelData);
}
async function getHotelById(hotelId) {
  return await hotelModel.getHotelById(hotelId);
}
module.exports = { fetchAllHotels, createHotel, getHotelById };