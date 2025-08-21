// index.js
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

const { handleMessage, initializeNLP } = require('./src/chatbot/nlpController');
initializeNLP().then(() => {
  app.use('/hotels/:hotelId/chat', handleMessage);
});

app.get('/api/hello', (req, res) => {
  res.json({ message: "Bonjour depuis le backend Node.js !" });
});

const { getHotels, addHotel } = require('./src/controllers/hotelController');
app.get('/api/hotels', getHotels);
app.post('/api/hotels/add', addHotel);

const { loginCheck } = require('./src/controllers/loginController');
app.post('/api/login', loginCheck);

const { getRoomsByHotel, getDetailsRooms, getAllChambre_clientNowByHotel } = require('./src/controllers/chambreController');
app.get('/api/hotels/:hotelId/rooms', getRoomsByHotel);
app.get('/api/hotels/:hotelId/rooms/:roomsId', getDetailsRooms);
app.get('/api/hotels/:hotelId/active-locations', getAllChambre_clientNowByHotel);

const { getClients, getClientById, createClient, updateClient } = require('./src/controllers/clientController');
app.get('/api/clients', getClients);
app.get('/api/clients/:id', getClientById);
app.post('/api/client/newclient', createClient);
app.post('/api/clients/update/:id_client', updateClient);

const {createNewReservation, acceptedReservation,cancelReservation, beginReservation, beginRent, endRent, getAllreservationByHotel}= require('./src/controllers/reservationController');
app.get('/api/hotels/:hotelId/reservations', getAllreservationByHotel);
app.post('/api/hotels/:hotelId/newreservation', createNewReservation);
app.get('/api/hotels/:hotelId/acceptedreservation/:reservationId', acceptedReservation);
app.get('/api/hotels/:hotelId/cancelreservation/:reservationId', cancelReservation);
app.get('/api/hotels/:hotelId/beginreservation/:reservationId', beginReservation);
app.post('/api/hotels/:hotelId/newrent', beginRent);
app.get('/api/hotels/:hotelId/endrent/:rentId', endRent);

const { insertPaymentChambre, insertPaymentReservation, getPaymentReservationbyId, getPaymentChambrebyId } = require('./src/controllers/paymentController');
app.post('/api/payments/chambre', insertPaymentChambre);
app.post('/api/payments/reservation', insertPaymentReservation);
app.get('/api/payments/reservation/:id_reservation', getPaymentReservationbyId);  
app.get('/api/payments/chambre/:id_chambre_client', getPaymentChambrebyId);

const { createBudgetType, getBudgetTypeById, getAllBudgetTypes, 
        createBudgetPrevision, getBudgetPrevisionById, getAllBudgetPrevisions, getBudgetPrevisionByHotel,
        createBudgetRealisation, getBudgetRealisationById, getAllBudgetRealisations, getBudgetRealisationByHotel,
        createBudgetInvestissement, getAllInvestissements, getInvestissementById, getInvestissementsByHotel} = require('./src/controllers/budgetController');
app.post('/api/budget/type', createBudgetType);
app.get('/api/budget/type/:id', getBudgetTypeById);
app.get('/api/budget/types', getAllBudgetTypes);

app.post('/api/budget/prevision', createBudgetPrevision);
app.get('/api/budget/prevision/:id', getBudgetPrevisionById);
app.get('/api/budget/previsions', getAllBudgetPrevisions);
app.get('/api/budget/previsions/hotel/:hotelId', getBudgetPrevisionByHotel);

app.post('/api/budget/realisation', createBudgetRealisation);
app.get('/api/budget/realisation/:id', getBudgetRealisationById);
app.get('/api/budget/realisations', getAllBudgetRealisations);
app.get('/api/budget/realisations/hotel/:hotelId', getBudgetRealisationByHotel);

app.post('/api/budget/investissement', createBudgetInvestissement);
app.get('/api/budget/investissement/:id', getInvestissementById);
app.get('/api/budget/investissements', getAllInvestissements);
app.get('/api/budget/investissements/hotel/:hotelId', getInvestissementsByHotel);

app.listen(PORT, () => {
  console.log(` Serveur backend en écoute sur http://localhost:${PORT}`);
})