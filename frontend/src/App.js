import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Connexion from './pages/connexion';
import ShowRooms from './pages/chambres';
import ChambreDetails from './pages/chambreDetail';
import ShowReservations from './pages/reservations';
import ShowClients from './pages/clients';
import ChambreClient from './pages/chambreClient';
import Paiements from './pages/paiements';
import Chatbox from './pages/chatbox';
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Connexion />} />
        <Route path="/chambres" element={<ShowRooms />} />
        <Route path="/chambres/:roomId" element={<ChambreDetails />} />
        <Route path="/reservations" element={<ShowReservations />} />
        <Route path="/clients" element={<ShowClients />} />
        <Route path="/chambre-clients" element={<ChambreClient />} />
        <Route path="/payments" element={<Paiements />} />     
        <Route path="/chatbox" element={<Chatbox />} />
        
      </Routes>
    </Router>
  );
}

export default App;