CREATE DATABASE IF NOT EXISTS rental_ps;
USE rental_ps;


CREATE TABLE playstation (
id_ps INT AUTO_INCREMENT PRIMARY KEY,
tipe_ps VARCHAR(50),
status VARCHAR(20)
);


CREATE TABLE rentals (
id INT AUTO_INCREMENT PRIMARY KEY,
nama_pelanggan VARCHAR(100),
id_ps INT,
durasi_jam INT,
harga INT,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (id_ps) REFERENCES playstation(id_ps)
);


INSERT INTO playstation (tipe_ps, status) VALUES
('PS3', 'Tersedia'),
('PS4', 'Tersedia'),
('PS5', 'Tersedia');