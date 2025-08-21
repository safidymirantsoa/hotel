const pool = require("../config/db");
const trainNLP = require("./nlp");
const chambreService = require("../services/ChambreService");
const clientService = require('../services/ClientService');
const reservationService = require('../services/ReservationService');
const budgetService = require('../services/BudgetService');
const hotelService =  require('../services/HotelService');
const LocationService = require('../services/LocationService');
let nlpManager;

async function initializeNLP() {
  nlpManager = await trainNLP();
}

async function handleMessage(req, res) {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message requis' });

  const response = await nlpManager.process('fr', message);
  
  const intent = response.intent;
  if( intent === 'place.ask') {
    try {
      const hotelId = req.params.hotelId;
      const query = 'SELECT * FROM hotel WHERE id_hotel = $1';
      const result = await pool.query(query, [hotelId]);
      if (result.rows.length > 0) {
        res.json({ answer: `L'hôtel ${result.rows[0].name} est situé à ${result.rows[0].decri}.` });
      } else {
        res.json({ answer: 'Aucun hôtel trouvé avec cet ID.' });
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'hôtel:', error);
      res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  }
  else if(intent === 'realisation.ask'){
    try {
      const hotelId = req.params.hotelId;
      const budgetRealisations = await budgetService.getBudgetRealisationByHotel(hotelId);
      const budgetTypes = await budgetService.getAllBudgetTypes();

      if (budgetRealisations.length === 0) {
        res.json({ answer: "Aucune réalisation de budget trouvée pour cet hôtel." });
        return;
      }

      const modeMap = { 1: 'Espèces', 2: 'Virement', 3: 'Carte', 4: 'Chèque' };

      const html = `
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.4">
          <h2 style="margin:0 0 8px;color:#1f3b77;font-size:18px;">Réalisation(s) budgétaire(s)</h2>
          <div style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden">
            ${budgetRealisations.map(r => {
              const type = budgetTypes.find(t => t.id_type === r.id_type);
              const typeLib = type ? type.libelle : 'Type inconnu';
              const amount = Number(r.amount || 0).toLocaleString('fr-FR');
              const motif = r.motif || 'N/A';
              const date = new Date(r.date).toLocaleDateString('fr-FR');
              const mode = modeMap[r.id_mode_payement] || `Mode ${r.id_mode_payement || 'N/A'}`;
              return `
                <div style="padding:10px 14px;border-bottom:1px solid #edf2f7">
                  <div style="font-weight:600;color:#1a202c;">#${r.id_budget_realisation} – ${typeLib}</div>
                  <div><strong>Montant:</strong> ${amount} MGA</div>
                  <div><strong>Motif:</strong> ${motif}</div>
                  <div><strong>Mode paiement:</strong> ${mode}</div>
                  <div><strong>Date:</strong> ${date}</div>
                </div>`;
            }).join('')}
          </div>
        </div>
      `.trim();

      res.json({ answer: html, format: 'html' });
    } catch (error) {
      console.error('Erreur realisation.ask:', error);
      res.status(500).json({ answer: 'Erreur interne lors de la récupération des réalisations.' });
    }
  }
  else if(intent === 'room.details'){
    try {
      const hotelId = req.params.hotelId;
      const parsed = extractChambre(message, response.entities);
      if(!parsed.chambre) {
        res.json({ answer: "Veuillez donner le numéro de la chambre." });
        return;
      }
      const chambres = await chambreService.getRoomsByHotel(hotelId);
      const chambre = chambres.find(c => String(c.num).toLowerCase() === String(parsed.chambre).toLowerCase());
      if (!chambre) {
        const list = chambres.map(c => c.num).join(', ');
        res.json({ answer: `Chambre inconnue. Disponibles: ${list}` });
        return;
      }
      const details = await chambreService.getDetailsRooms(chambre.id_chambre);
      res.json({
        answer: `Voici la chambre ${details.room.num}: ${details.room.description} ,dédiée pour ${details.room.capacity} personne(s) situé au ${details.room.floor}ère étage au prix de ${details.room.price} MGA .`
      });
    } catch (e) {
      console.error(e);
      res.json({ answer: `Erreur: ${e.message}` });
    }
  }else if( intent === 'reservation.list') {
    try {
      const hotelId = req.params.hotelId;
      const parsed = extractChambre(message, response.entities);
      if(!parsed.chambre) {
        res.json({ answer: "Veuillez donner le numéro de la chambre." });
        return;
      }
      const chambres = await chambreService.getRoomsByHotel(hotelId);
      const chambre = chambres.find(c => String(c.num).toLowerCase() === String(parsed.chambre).toLowerCase());
      if (!chambre) {
        const list = chambres.map(c => c.num).join(', ');
        res.json({ answer: `Chambre inconnue. Disponibles: ${list}` });
        return;
      }
      const details = await chambreService.getDetailsRooms(chambre.id_chambre);
      const reservationsFormatted = details.reservations.map(r => {
        const startDate = new Date(r.start_date).toLocaleDateString('fr-FR');
        const endDate = new Date(r.end_date).toLocaleDateString('fr-FR');
        return `Réservation n°${r.id_reservation} du ${startDate} au ${endDate}`;
      });
      
      res.json({
        answer: `Réservations pour la chambre ${details.room.num}: ${reservationsFormatted.length > 0 ? reservationsFormatted.join(', ') : 'Aucune réservation actuelle.'}`
      });
    } catch (e) {
      console.error(e);
      res.json({ answer: `Erreur: ${e.message}` });
    }
  } else if( intent === 'room.ask'){
    try{
        const hotelId = req.params.hotelId;
        const result= await chambreService.getRoomsByHotel(hotelId);
        if(result.length > 0){
            const roomsList = result.map(room => `Chambre ${room.num} avec un prix de ${room.price} MGA`).join(', ');
            res.json({ answer: `Les chambres disponibles sont: ${roomsList}` });
        } else {
            res.json({ answer: 'Aucune chambre disponible pour cet hôtel.' });
        }
    } catch (error) {
        console.error('Erreur lors de la récupération des chambres:', error);
        res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  }
  else if (intent === 'reservation.create') {
    try {
      const hotelId = req.params.hotelId;
      const parsed = extractReservationData(message, response.entities);

      if (!parsed.chambre || !parsed.dateDebut) {
        res.json({ answer: "Précisez la chambre et la date d'arrivée (AAAA-MM-JJ)." });
        return;
      }
 
      const chambres = await chambreService.getRoomsByHotel(hotelId);
      const chambre = chambres.find(c => String(c.num).toLowerCase() === String(parsed.chambre).toLowerCase());
      if (!chambre) {
        const list = chambres.map(c => c.num).join(', ');
        res.json({ answer: `Chambre inconnue. Disponibles: ${list}` });
        return;
      }

      if (!parsed.nomClient) {
        res.json({ answer: "Au nom de quel client souhaitez-vous réserver ?" });
        return;
      }
      const clients = await clientService.getClients();
      const normalize = s => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

      const target = normalize(parsed.nomClient);
      const matches = clients.filter(c => {
        const clientName = normalize(c.name || '');
        return clientName.includes(target) || target.includes(clientName);
      });

      if (matches.length === 0) {
        res.json({ answer: `Client "${parsed.nomClient}" introuvable. Donnez nom et prénom exacts ou créez le client.` });
        return;
      }
      if (matches.length > 1) {
        const opts = matches.slice(0, 5).map(c => c.name).join(', ');
        res.json({ answer: `Plusieurs clients trouvés: ${opts}. Lequel ?` });
        return;
      }

    const id_client = matches[0].id_client;

      const resaPayload = {
        id_chambre: chambre.id_chambre,
        start_date: parsed.dateDebut,
        end_date: parsed.dateFin || addDays(parsed.dateDebut, 1),
        client_id: id_client
      };

      const newReservation = await reservationService.createNewReservation(resaPayload);

      res.json({
        answer: `Réservation créée (n° ${newReservation.reservation.id_reservation}) pour ${parsed.nomClient}, chambre ${chambre.num} du ${resaPayload.start_date} au ${resaPayload.end_date}.`
      });
    } catch (e) {
      console.error(e);
      res.json({ answer: `Erreur: ${e.message}` });
    }
  }
  else if(intent === 'rent.create')
    {
    try {
      const hotelId = req.params.hotelId;
      const parsed = extractReservationData(message, response.entities);
        if (!parsed.chambre || !parsed.dateDebut) 
        {
          res.json({ answer: "Précisez la chambre et la date de début." });
          return;
        }
      const chambres = await chambreService.getRoomsByHotel(hotelId);
      const chambre = chambres.find(c => String(c.num).toLowerCase() === String(parsed.chambre).toLowerCase());
        if(!chambre) 
        {
          const list = chambres.map(c => c.num).join(', ');
          res.json({ answer: `Chambre inconnue. Disponibles: ${list}` });
          return;
        }
        if (!parsed.nomClient) {
          res.json({ answer: "Au nom de quel client souhaitez-vous louer la chambre ?" });
          return;
        }
      const clients = await clientService.getClients();
      const normalize = s => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
      const target = normalize(parsed.nomClient);
      const matches = clients.filter(c => {
        const clientName = normalize(c.name || '');
        return clientName.includes(target) || target.includes(clientName);
      });
        if (matches.length === 0) {
          res.json({ answer: `Client "${parsed.nomClient}" introuvable. Donnez nom et prénom exacts ou créez le client.` });
          return;
        }
        if (matches.length > 1) {
          const opts = matches.slice(0, 5).map(c => c.name).join(', ');
          res.json({ answer: `Plusieurs clients trouvés: ${opts}. Lequel ?` });
          return;
        }
      const id_client = matches[0].id_client;
      const rentPayload = {
        id_chambre: chambre.id_chambre,
        id_client: id_client,
        start_date: parsed.dateDebut,
        limit_date: parsed.dateFin || addDays(parsed.dateDebut, 1),
        end_date: parsed.dateFin || addDays(parsed.dateDebut, 1),
      };
      const newRent = await rentService.createNewRent(rentPayload);
      res.json({
        answer: `Location créée (n° ${newRent.rent.id_rent}) pour ${parsed.nomClient}, chambre ${chambre.num} du ${rentPayload.start_date} au ${rentPayload.end_date}.`
      });
    } catch (error) {
      console.error(e);
      res.json({ answer: `Erreur: ${e.message}` });
    }
  }
  else if(intent === 'client.ask'){
    try{
      const parsed = extractClientName(message, response.entities);
      if(!parsed) {
        res.json({ answer: "Veuillez donner le nom du client." });
        return;
      }
      const clients = await clientService.getClients();
      const normalize = s => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
      const target = normalize(parsed);
      const matches = clients.filter(c => {
        const clientName = normalize(c.name || '');
        return clientName.includes(target) || target.includes(clientName);
      });
      if (matches.length === 0) {
        res.json({ answer: `Client "${parsed}" introuvable. Donnez nom et prénom exacts ou créez le client.` });
        return;
      }
      if (matches.length > 1) {
        const opts = matches.slice(0, 5).map(c => c.name).join(', ');
        res.json({ answer: `Plusieurs clients trouvés: ${opts}. Lequel ?` });
        return;
      }
      const client = matches[0];
      const details = await clientService.getClientById(client.id_client);
      res.json({ answer: `Détails du client: ${details.name}, email: ${details.email}, phone number: ${details.phone}, address: ${details.address}` });

    }catch(error){
      console.error(e);
      res.json({ answer: `Erreur: ${e.message}` });
    }
  }
  else if( intent === 'itinerary.ask' ){
    try {
      const hotelId = req.params.hotelId;
      const hotel = await hotelService.getHotelById(hotelId);
      
      if (!hotel) {
        res.json({ answer: "Hôtel introuvable." });
        return;
      }

      // Extraction des coordonnées
      let coords = null;
      if (hotel.location && hotel.location.longitude !== undefined && hotel.location.latitude !== undefined) {
        coords = {
          longitude: parseFloat(hotel.location.longitude),
          latitude: parseFloat(hotel.location.latitude)
        };
      }
      
      if (!coords || isNaN(coords.latitude) || isNaN(coords.longitude)) {
        res.json({ 
          answer: `L'hôtel ${hotel.name} est situé à : ${hotel.decri}. Coordonnées GPS non disponibles.` 
        });
        return;
      }

      // Géocodage inverse pour obtenir ville et région
      const locationInfo = await LocationService.reverseGeocode(coords.latitude, coords.longitude);

      // HTML COMPACT avec marqueur rouge corrigé
      const htmlResponse = `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 100%; margin: 0; background: linear-gradient(135deg, #fef3c7 0%, #ffffff 100%); border: 2px solid #d97706; border-radius: 12px; padding: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          
          <!-- En-tête compact -->
          <div style="text-align: center; margin-bottom: 16px;">
            <h2 style="color: #d97706; margin: 0; font-size: 20px; font-weight: bold;">📍 ${hotel.name}</h2>
            <div style="width: 40px; height: 2px; background: #d97706; margin: 8px auto;"></div>
            <p style="color: #6b7280; font-size: 13px; margin: 0;">Localisation et itinéraire</p>
          </div>
          
          <!-- Informations en grid compact -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; margin-bottom: 12px; font-size: 13px;">
            <div style="display: flex; align-items: center; padding: 8px; background: white; border-radius: 8px; border-left: 3px solid #d97706;">
              <span style="margin-right: 6px;">🏙️</span>
              <div><strong>Ville:</strong> ${locationInfo.ville}</div>
            </div>
            <div style="display: flex; align-items: center; padding: 8px; background: white; border-radius: 8px; border-left: 3px solid #d97706;">
              <span style="margin-right: 6px;">🗺️</span>
              <div><strong>Région:</strong> ${locationInfo.region}</div>
            </div>
            <div style="display: flex; align-items: center; padding: 8px; background: white; border-radius: 8px; border-left: 3px solid #d97706;">
              <span style="margin-right: 6px;">🌍</span>
              <div><strong>Pays:</strong> ${locationInfo.pays}</div>
            </div>
            <div style="display: flex; align-items: center; padding: 8px; background: white; border-radius: 8px; border-left: 3px solid #d97706;">
              <span style="margin-right: 6px;">📍</span>
              <div><strong>GPS:</strong> ${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)}</div>
            </div>
          </div>
          
          <!-- Description compacte -->
          <div style="background: rgba(251,191,36,0.1); border-radius: 8px; padding: 10px; margin-bottom: 12px; font-size: 13px;">
            <div style="display: flex; align-items: flex-start;">
              <span style="margin-right: 6px;">📝</span>
              <div><strong>Description:</strong> ${hotel.decri}</div>
            </div>
          </div>
          
          <div style="background: white; border-radius: 10px; padding: 10px; margin-bottom: 12px;">
            <h3 style="color: #d97706; margin: 0 0 8px 0; font-size: 16px; text-align: center;">🗺️ Carte Interactive</h3>
            <div style="position: relative; width: 100%; height: 200px; border-radius: 8px; overflow: hidden; border: 2px solid #d97706;">
              <iframe 
                src="https://www.openstreetmap.org/export/embed.html?bbox=${coords.longitude-0.008},${coords.latitude-0.008},${coords.longitude+0.008},${coords.latitude+0.008}&layer=mapnik&marker=${coords.latitude},${coords.longitude}"
                width="100%" 
                height="100%" 
                style="border: none;"
                title="Localisation de ${hotel.name}"
                loading="lazy">
              </iframe>
              
              <a href="https://www.openstreetmap.org/?mlat=${coords.latitude}&mlon=${coords.longitude}&zoom=16" 
                 target="_blank" 
                 style="position: absolute; top: 8px; right: 8px; background: rgba(0,0,0,0.8); color: white; padding: 6px 10px; border-radius: 6px; text-decoration: none; font-size: 11px; font-weight: bold; z-index: 20;">
                🔗 Ouvrir en grand
              </a>
            </div>
          </div>
          
          <!-- Navigation compacte -->
          <div style="background: #e0f2fe; border-radius: 10px; padding: 12px; margin-bottom: 12px;">
            <h3 style="color: #01579b; margin: 0 0 8px 0; font-size: 14px; text-align: center;">🧭 Navigation GPS</h3>
            <div style="display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;">
              <a href="https://www.google.com/maps/dir/?api=1&destination=${coords.latitude},${coords.longitude}" 
                 target="_blank" 
                 style="background: #4285f4; color: white; padding: 8px 12px; border-radius: 20px; text-decoration: none; font-weight: bold; display: inline-flex; align-items: center; gap: 4px; font-size: 12px; transition: transform 0.2s;" 
                 onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                🗺️ Google Maps
              </a>
              <a href="https://waze.com/ul?ll=${coords.latitude},${coords.longitude}&navigate=yes" 
                 target="_blank" 
                 style="background: #00d4ff; color: white; padding: 8px 12px; border-radius: 20px; text-decoration: none; font-weight: bold; display: inline-flex; align-items: center; gap: 4px; font-size: 12px; transition: transform 0.2s;" 
                 onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                🚗 Waze
              </a>
              <a href="https://maps.apple.com/?q=${coords.latitude},${coords.longitude}&dirflg=d" 
                 target="_blank" 
                 style="background: #007aff; color: white; padding: 8px 12px; border-radius: 20px; text-decoration: none; font-weight: bold; display: inline-flex; align-items: center; gap: 4px; font-size: 12px; transition: transform 0.2s;" 
                 onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                🍎 Apple Plans
              </a>
            </div>
          </div>
          
          <!-- Coordonnées GPS compactes -->
          <div style="background: rgba(59, 130, 246, 0.1); border: 1px solid #3b82f6; border-radius: 8px; padding: 10px; text-align: center;">
            <h4 style="color: #1e40af; margin: 0 0 6px 0; font-size: 14px;">📱 Coordonnées GPS Exactes</h4>
            <div style="background: white; border-radius: 6px; padding: 8px; font-family: 'Courier New', monospace; font-size: 12px;">
              <div style="color: #059669; margin-bottom: 3px;">
                <strong>Latitude:</strong> ${coords.latitude.toFixed(6)}
              </div>
              <div style="color: #dc2626;">
                <strong>Longitude:</strong> ${coords.longitude.toFixed(6)}
              </div>
            </div>
          </div>
          
        </div>
      `;

      res.json({ 
        answer: htmlResponse, 
        format: 'html' 
      });

    } catch (error) {
      console.error('Erreur itinerary.ask:', error);
      res.json({ answer: `Erreur: ${error.message}` });
    }
  }
  else{ 
      res.json({
        intent: response.intent,
        answer: response.answer,
        score: response.score
      });
  }
}

function addDays(dateString, days) {
  const d = new Date(dateString);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function toIsoDate(str) {
  if (!str) return undefined;
  const s = String(str).trim().replace(/\//g, '-');
  const parts = s.split('-').map(p => p.padStart(2, '0'));
  if (parts[0].length === 4) return `${parts[0]}-${parts[1]}-${parts[2]}`; // AAAA-MM-JJ
  const [d, m, y] = parts; // JJ-MM-AAAA
  return `${y}-${m}-${d}`;
}

function extractChambre(message, entities) {
  const data = {};
  const chambrePattern = /(?:la\s+)?chambre\s*(?:n[°o]|num[eé]ro|#)?\s*([A-Za-z0-9]+)/i;
  const chambreMatch = message.match(chambrePattern);
  if (chambreMatch) {
    data.chambre = chambreMatch[1];
  }
  console.log('Message analysé:', message);
  console.log('Données extraites:', data);
  
  return data;
}

function extractClientName(message, entities) {
  const clientPattern = /(?:sur|sur le client|de|client|concernant le client|concernant)\s+([A-Za-zÀ-ÖØ-öø-ÿ' -]{2,})/i;
  const match = message.match(clientPattern);
  if (match) {
    return match[1].trim().replace(/\s+/g, ' ');
  }
  return null;
}

function extractReservationData(message, entities) {
  const data = {};

  const chambrePattern = /(?:la\s+)?chambre\s*(?:n[°o]|num[eé]ro|#)?\s*([A-Za-z0-9]+)/i;
  const duPattern = /du\s+(\d{4}[-/]\d{2}[-/]\d{2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})\s+(?:au|à|a)\s+(\d{4}[-/]\d{2}[-/]\d{2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})/i;
  const datePatternMany = /(\d{4}[-/]\d{2}[-/]\d{2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})/g;

  const clientPatterns = [
    /(?:au nom de|pour le compte de|pour)\s+([A-Za-zÀ-ÖØ-öø-ÿ' -]{2,}?)(?=\s+(?:pour\s+)?(?:la\s+)?chambre)/i,
    /(?:pour)\s+([A-Za-zÀ-ÖØ-öø-ÿ' -]{2,})\s*$/i,
    /(?:\d{4}[-/]\d{2}[-/]\d{2}|\d{1,2}[-/]\d{1,2}[-/]\d{4}).*?(?:pour)\s+([A-Za-zÀ-ÖØ-öø-ÿ' -]{2,}?)(?:\s|$)/i
  ];

  const chambreMatch = message.match(chambrePattern);
  if (chambreMatch) {
    data.chambre = chambreMatch[1];
  }

  const duMatch = message.match(duPattern);
  if (duMatch) {
    data.dateDebut = toIsoDate(duMatch[1]);
    data.dateFin = toIsoDate(duMatch[2]);
  } else {
    const dates = [...(message.match(datePatternMany) || [])];
    if (dates.length > 0) {
      data.dateDebut = toIsoDate(dates[0]);
      if (dates.length > 1) {
        data.dateFin = toIsoDate(dates[1]);
      }
    }
  }

  for (const pattern of clientPatterns) {
    const match = message.match(pattern);
    if (match) {
      data.nomClient = match[1].trim().replace(/\s+/g, ' ');
      break;
    }
  }
  console.log('Message analysé:', message);
  console.log('Données extraites:', data);
  
  return data;
}

module.exports = {
  initializeNLP,
  handleMessage, 
  extractClientName,
  extractChambre,
  extractReservationData
};
