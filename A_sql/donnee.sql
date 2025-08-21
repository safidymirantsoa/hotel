INSERT INTO admin_users (username, password, email) VALUES
('admin', 'admin', 'admin@example.com');

INSERT INTO hotel (name, nb_chambre, decri, location) VALUES
('Hotel Belle Vue', 20, 'Hotel avec vue panoramique sur la mer.', ST_SetSRID(ST_MakePoint(47.5107, -18.8792), 4326)),
('Palace Tana', 35, 'Hotel de luxe au cœur d Antananarivo.', ST_SetSRID(ST_MakePoint(47.5162, -18.9102), 4326)),
('EcoLodge Ranomafana', 15, 'Hebergement eco-responsable proche du parc national.', ST_SetSRID(ST_MakePoint(47.4568, -21.2545), 4326));

-- Chambres pour Hotel 1 (id_hotel = 1)
INSERT INTO chambre (id_hotel, num, capacity, description, floor, type, price) VALUES
(1, '101', 2, 'Chambre double avec balcon.', 1, 'Double', 45000.00),
(1, '102', 1, 'Chambre simple avec salle de bain privee.', 1, 'Simple', 35000.00),
(1, '201', 3, 'Suite familiale avec vue sur mer.', 2, 'Suite', 80000.00);

-- Chambres pour Hotel 2 (id_hotel = 2)
INSERT INTO chambre (id_hotel, num, capacity, description, floor, type, price) VALUES
(2, '301', 2, 'Chambre moderne avec petit-dejeuner inclus.', 3, 'Double', 60000.00),
(2, '302', 4, 'Appartement avec cuisine.', 3, 'Appartement', 120000.00);

-- Chambres pour Hotel 3 (id_hotel = 3)
INSERT INTO chambre (id_hotel, num, capacity, description, floor, type, price) VALUES
(3, 'A1', 2, 'Chalet en bois proche de la nature.', 0, 'Bungalow', 50000.00),
(3, 'A2', 1, 'Petite chambre ecologique.', 0, 'Simple', 30000.00);

INSERT INTO client (name, email, phone, address) VALUES
('Rasolofomanana Jean', 'jean.rasolo@example.com', '+261341234567', 'Lot II F 45 Antananarivo'),
('Andriamanana Soa', 'soa.andriamanana@example.com', '+261330987654', 'Ambodivona, Tana'),
('Rakotoarivelo Hery', 'hery.rakoto@example.com', '+261320111222', 'Fianarantsoa, quartier Andrainjato');

-- INSERT INTO chambre_client (id_chambre, id_client, start_date, limit_date, end_date) VALUES
-- (1, 1, '2025-07-20', '2025-07-25', '2025-07-24'),
-- (2, 2, '2025-07-22', '2025-07-26', NULL),  -- le client n’est pas encore parti
-- (3, 3, '2025-07-18', '2025-07-21', '2025-07-21');

INSERT INTO status (status_name) VALUES
('En attente'),       -- Réservation en cours de traitement
('Confirmée'),        -- Réservation validée
('Annulée'),          -- Réservation annulée
('En cours de séjour'), -- Le client est actuellement dans la chambre
('Terminée');         -- Le client est parti, séjour terminé

INSERT INTO mode_payment (libelle) VALUES
('virement bancaire'),
('carte bancaire'),
('espèces'),
('chèque'),
('mobile money');


INSERT INTO budget_type (libelle) VALUES
('Fonctionnement'),
('Marketing'),
('Maintenance'),
('Salaires'),
('Investissements');
INSERT INTO budget_prevision (id_hotel, id_type, amount, id_mode_payement, dateDebut, dateFin) VALUES 
  (1, 1, 4500000.00, 2, '2025-07-01', '2025-07-31'),
  (1, 2, 1000000.00, 3, '2025-07-01', '2025-07-31'),
  (1, 3, 3000000.00, 2, '2025-07-01', '2025-07-31'),
  (2, 1, 3800000.00, 2, '2025-07-01', '2025-07-31'),
  (2, 4, 1200000.00, 1, '2025-07-01', '2025-07-31'),
  (3, 1, 5000000.00, 3, '2025-07-01', '2025-07-31'),

  (1, 1, 4700000.00, 2, '2025-08-01', '2025-08-31'),
  (2, 2, 1500000.00, 3, '2025-08-01', '2025-08-31'),
  (3, 3, 3100000.00, 1, '2025-08-01', '2025-08-31'),
  (3, 4, 900000.00, 2, '2025-08-01', '2025-08-31');
INSERT INTO budget_realisation (id_hotel, id_type, amount, motif, id_mode_payement, date) VALUES 
  (1, 1, 4600000.00, 'Paiement des charges de fonctionnement', 2, '2025-07-15'),
  (1, 2, 950000.00, 'Campagne pub locale', 3, '2025-07-20'),
  (2, 4, 1250000.00, 'Petits travaux de plomberie', 1, '2025-07-10'),
  (3, 1, 5100000.00, 'Achats divers', 3, '2025-07-18'),
  (1, 3, 2950000.00, 'Salaires juillet', 2, '2025-07-28'),
  (3, 3, 3200000.00, 'Paiement salaires août', 1, '2025-08-28');
INSERT INTO investissement (id_hotel, description, amount, date) VALUES 
  (1, 'Achat nouveau groupe électrogène', 12500000.00, '2025-07-05'),
  (2, 'Installation dun nouveau système de sécurité', 6500000.00, '2025-07-22'),
  (3, 'Rénovation piscine extérieure', 10200000.00, '2025-08-02');
