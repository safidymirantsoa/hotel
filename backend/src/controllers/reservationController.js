const reservationService = require('../services/ReservationService');

function sendError(res, err, fallback) {
  console.error('[ReservationController]', err);
  res.status(500).json({
    error: fallback,
    detail: err && err.message ? err.message : 'Erreur inconnue'
  });
}

async function getAllReservations(req, res){
  try {
    const reservation = await reservationService.getAllReservations(req.params.hotelId);
    res.json(reservation);
  } catch (err) {
    sendError(res, err, 'Erreur lors de la récupération des réservations');
  }
}

async function getReservationbyDate(req, res){
  try {
    const reservation = await reservationService.getReservationbyDate(req.body);
    res.json(reservation);
  } catch (err) {
    sendError(res, err, 'Erreur lors de la récupération des réservations');
  }
}

async function createNewReservation(req,res){
  try {
    const newReservation = await reservationService.createNewReservation(req.body);
    res.status(201).json(newReservation);
  } catch (err) {
    sendError(res, err, 'Erreur lors de la création de la réservation');
  }
}

async function acceptedReservation(req, res){
  try {
    const reservation = await reservationService.acceptedReservation(req.params.reservationId);
    res.status(201).json(reservation);
  } catch (err) {
    sendError(res, err, 'Erreur lors de la validation de la réservation');
  }
}

async function cancelReservation(req, res){
  try {
    const reservation = await reservationService.cancelReservation(req.params.reservationId);
    res.status(200).json(reservation);
  } catch (err) {
    sendError(res, err, 'Erreur lors de l\'annulation de la réservation');
  }
}

async function beginReservation(req, res){
  try {
    const reservation = await reservationService.beginReservation(req.params.reservationId);
    res.status(200).json(reservation);
  } catch (err) {
    sendError(res, err, 'Erreur lors du début du séjour avec réservation');
  }
}

async function beginRent(req, res){
  try {
    const rent = await reservationService.beginRent(req.body);
    res.status(201).json(rent);
  } catch (err) {
    sendError(res, err, 'Erreur lors du début de la location sans réservation');
  }
}

async function endRent(req, res){
  try {
    const rent = await reservationService.endRent(req.params.rentId);
    res.status(201).json(rent);
  } catch (err) {
    sendError(res, err, 'Erreur lors de la fin de la location sans réservation');
  }
}

async function getAllreservationByHotel(req, res){
  try {
    const reservations = await reservationService.getAllreservationByHotel(req.params.hotelId);
    res.status(200).json(reservations);
  } catch (err) {
    sendError(res, err, 'Erreur lors de la récupération de l\'hôtel');
  }
}

module.exports = {
  getAllReservations,
  getReservationbyDate,
  createNewReservation,
  acceptedReservation,
  cancelReservation,
  beginReservation,
  beginRent,
  endRent,
  getAllreservationByHotel
};