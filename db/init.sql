CREATE DATABASE IF NOT EXISTS rental_ps;
USE rental_ps;


CREATE TABLE playstation (
  id_ps INT AUTO_INCREMENT PRIMARY KEY,
  tipe_ps VARCHAR(50),
  harga_per_jam INT,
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
(1, 'PS3', 5000),
(2, 'PS4', 10000),
(3, 'PS5', 15000);