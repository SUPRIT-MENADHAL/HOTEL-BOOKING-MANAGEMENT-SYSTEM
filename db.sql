CREATE DATABASE IF NOT EXISTS hotel_db;
USE hotel_db;

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS hotels;

CREATE TABLE hotels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  city VARCHAR(100) NOT NULL,
  address VARCHAR(255)
);

CREATE TABLE rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hotel_id INT NOT NULL,
  room_type VARCHAR(50) NOT NULL,
  price_per_night DECIMAL(9,2) NOT NULL,
  total_rooms INT DEFAULT 10,
  available_rooms INT DEFAULT 10,
  FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
);

CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_id INT NOT NULL,
  guest_name VARCHAR(200) NOT NULL,
  guest_phone VARCHAR(30),
  checkin DATE NOT NULL,
  checkout DATE NOT NULL,
  rooms_booked INT NOT NULL DEFAULT 1,
  booking_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

INSERT INTO hotels (name, city, address) VALUES
('Blue Horizon', 'Mysore', 'MG Road, Mysore'),
('Grand Palace', 'Bangalore', 'Brigade Road, Bangalore'),
('Vishnu Residency', 'Chennai', 'T Nagar, Chennai'),
('Sunshine Inn', 'Hyderabad', 'Banjara Hills, Hyderabad');

INSERT INTO rooms (hotel_id, room_type, price_per_night, total_rooms, available_rooms) VALUES
(1, 'Single', 1200.00, 20, 20),
(1, 'Double', 1800.00, 10, 10),
(2, 'Single', 1500.00, 15, 15),
(2, 'Suite', 4000.00, 5, 5),
(3, 'Single', 1500.00, 15, 15),
(3, 'Double', 4000.00, 5, 5),
(4, 'Single', 1500.00, 15, 15),
(4, 'Suite', 4000.00, 5, 5);
