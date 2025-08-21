CREATE DATABASE holidays_pack;
\c holidays_pack;

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE admin_users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE hotel(
    id_hotel SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    nb_chambre INT NOT NULL,
    decri TEXT,
    location geometry(Point, 4326) NOT NULL
);
CREATE TABLE chambre(
    id_chambre SERIAL PRIMARY KEY,
    id_hotel INT NOT NULL REFERENCES hotel(id_hotel),
    num VARCHAR(10) NOT NULL,
    capacity INT NOT NULL,
    description TEXT,
    floor INT NOT NULL,
    type VARCHAR(50) NOT NULL,
    price NUMERIC(10, 2) NOT NULL
);
CREATE TABLE client(
    id_client SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(15),
    address TEXT
);
CREATE TABLE reservation(
    id_reservation SERIAL PRIMARY KEY,
    id_chambre INT NOT NULL REFERENCES chambre(id_chambre),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    client_id INT NOT NULL REFERENCES client(id_client)
);
CREATE TABLE chambre_client(
    id_chambre_client SERIAL PRIMARY KEY,
    id_chambre INT NOT NULL REFERENCES chambre(id_chambre),
    id_reservation INT REFERENCES reservation(id_reservation),
    id_client INT NOT NULL REFERENCES client(id_client),
    start_date DATE NOT NULL,
    limit_date DATE NOT NULL,
    end_date DATE
);
CREATE TABLE status(
    id_status SERIAL PRIMARY KEY,
    status_name VARCHAR(50) NOT NULL
);
CREATE TABLE reservation_status(
    id_reservation_status SERIAL PRIMARY KEY,
    id_reservation INT NOT NULL REFERENCES reservation(id_reservation),
    id_status INT NOT NULL REFERENCES status(id_status),
    date_changed TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE prix_historique(
    id_prix SERIAL PRIMARY KEY,
    id_chambre INT NOT NULL REFERENCES chambre(id_chambre),
    price NUMERIC(10, 2) NOT NULL,
    date_effective DATE NOT NULL
);
CREATE TABLE hotel_images (
    id_image SERIAL PRIMARY KEY,
    id_hotel INT NOT NULL REFERENCES hotel(id_hotel),
    image_url VARCHAR(255) NOT NULL
);
CREATE TABLE chambre_images (
    id_image SERIAL PRIMARY KEY,
    id_chambre INT NOT NULL REFERENCES chambre(id_chambre),
    image_url VARCHAR(255) NOT NULL
);
CREATE TABLE mode_payment(
    id_mode_payement SERIAL PRIMARY KEY,
    libelle VARCHAR(25) NOT NULL
);
CREATE TABLE payment_reservation (
    id_payment_reservation SERIAL PRIMARY KEY,
    id_reservation INT NOT NULL REFERENCES reservation(id_reservation),
    amount NUMERIC(10, 2) NOT NULL,
    id_mode_payement INT NOT NULL REFERENCES mode_payment(id_mode_payement),
    ref VARCHAR(25),
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE payment_chambre (
    id_payment_chambre SERIAL PRIMARY KEY,
    id_reservation INT,
    id_chambre_client INT NOT NULL REFERENCES chambre_client(id_chambre_client),
    amount NUMERIC(10, 2) NOT NULL,
    id_mode_payement INT NOT NULL REFERENCES mode_payment(id_mode_payement),
    ref VARCHAR(25),
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE budget_type (
    id_type SERIAL PRIMARY KEY,
    libelle VARCHAR(50) NOT NULL
);
CREATE TABLE budget_prevision(
    id_budget_prevision SERIAL PRIMARY KEY,
    id_hotel INT NOT NULL REFERENCES hotel(id_hotel),
    id_type INT NOT NULL REFERENCES budget_type(id_type),
    amount NUMERIC(10, 2) NOT NULL,
    id_mode_payement INT NOT NULL REFERENCES mode_payment(id_mode_payement),
    dateDebut TIMESTAMP,
    dateFin TIMESTAMP
);
CREATE TABLE budget_realisation(
    id_budget_realisation SERIAL PRIMARY KEY,
    id_hotel INT NOT NULL REFERENCES hotel(id_hotel),
    id_type INT NOT NULL REFERENCES budget_type(id_type),
    amount NUMERIC(10, 2) NOT NULL,
    motif VARCHAR(100) NOT NULL,
    id_mode_payement INT NOT NULL REFERENCES mode_payment(id_mode_payement),
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE investissement (
    id_investissement SERIAL PRIMARY KEY,
    id_hotel INT NOT NULL REFERENCES hotel(id_hotel),
    description TEXT NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);




CREATE TABLE hotel_services (
    id_service SERIAL PRIMARY KEY,
    id_hotel INT NOT NULL REFERENCES hotel(id_hotel),
    service_name VARCHAR(50) NOT NULL,
    description TEXT
);
CREATE TABLE employee (
    id_employee SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    position VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(15),
    hotel_id INT NOT NULL REFERENCES hotel(id_hotel)
);

CREATE TABLE hotel_reviews (
    id_review SERIAL PRIMARY KEY,
    id_hotel INT NOT NULL REFERENCES hotel(id_hotel),
    client_id INT NOT NULL REFERENCES client(id_client),
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    review_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

