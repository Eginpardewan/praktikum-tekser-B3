require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const app = express();

/* =======================
   DATABASE CONNECTION
======================= */
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Connected to MySQL Database');
  }
});

/* =======================
   APP CONFIG
======================= */
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

/* =======================
   READ DATA
======================= */
app.get('/', (req, res) => {
  const rentalQuery = `
    SELECT rentals.id,
           rentals.nama_pelanggan,
           playstation.tipe_ps,
           rentals.durasi_jam,
           rentals.harga
    FROM rentals
    JOIN playstation ON rentals.id_ps = playstation.id_ps
  `;

  const psQuery = `
    SELECT id_ps, tipe_ps
    FROM playstation
  `;

  db.query(psQuery, (err, psResult) => {
    if (err) return res.send('Gagal ambil PS');

    db.query(rentalQuery, (err, rentalResult) => {
      if (err) return res.send('Gagal ambil rental');

      res.render('index', {
        data: rentalResult,
        playstations: psResult
      });
    });
  });
});


/* =======================
   CREATE DATA
======================= */
app.post('/add', (req, res) => {
  const { nama_pelanggan, id_ps, durasi_jam, harga } = req.body;

  const query = `
    INSERT INTO rentals (nama_pelanggan, id_ps, durasi_jam, harga)
    VALUES (?, ?, ?, ?)
  `;

  db.query(query, [nama_pelanggan, id_ps, durasi_jam, harga], err => {
    if (err) {
      return res.send('Gagal menambah data');
    }
    res.redirect('/');
  });
});

/* =======================
   DELETE DATA
======================= */
app.get('/delete/:id', (req, res) => {
  const { id } = req.params;

  db.query(
    'DELETE FROM rentals WHERE id = ?',
    [id],
    err => {
      if (err) {
        return res.send('Gagal menghapus data');
      }
      res.redirect('/');
    }
  );
});

/* =======================
   EDIT FORM (READ BY ID)
======================= */
app.get('/edit/:id', (req, res) => {
  const { id } = req.params;

  const rentalQuery = `
    SELECT id,
           nama_pelanggan,
           id_ps,
           durasi_jam,
           harga
    FROM rentals
    WHERE id = ?
  `;

  const psQuery = `
    SELECT id_ps, tipe_ps
    FROM playstation
  `;

  db.query(rentalQuery, [id], (err, rentalResult) => {
    if (err || rentalResult.length === 0) {
      return res.send('Data tidak ditemukan');
    }

    db.query(psQuery, (err, psResult) => {
      if (err) {
        return res.send('Gagal mengambil data PlayStation');
      }

      res.render('edit', {
        rental: rentalResult[0],
        playstations: psResult
      });
    });
  });
});


/* =======================
   UPDATE DATA
======================= */
app.post('/edit/:id', (req, res) => {
  const { id } = req.params;
  const { nama_pelanggan, id_ps, durasi_jam, harga } = req.body;

  const query = `
    UPDATE rentals
    SET nama_pelanggan = ?,
        id_ps = ?,
        durasi_jam = ?,
        harga = ?
    WHERE id = ?
  `;

  db.query(
    query,
    [nama_pelanggan, id_ps, durasi_jam, harga, id],
    err => {
      if (err) {
        return res.send('Gagal update data');
      }
      res.redirect('/');
    }
  );
});

/* =======================
   TOTAL PENDAPATAN
======================= */
app.get('/pendapatan', (req, res) => {
  const totalQuery = `
    SELECT SUM(harga) AS total_pendapatan
    FROM rentals
  `;

  const detailQuery = `
    SELECT rentals.nama_pelanggan,
           playstation.tipe_ps,
           rentals.durasi_jam,
           rentals.harga
    FROM rentals
    JOIN playstation ON rentals.id_ps = playstation.id_ps
    ORDER BY rentals.created_at DESC
  `;

  db.query(totalQuery, (err, totalResult) => {
    if (err) return res.send('Gagal mengambil total pendapatan');

    db.query(detailQuery, (err, detailResult) => {
      if (err) return res.send('Gagal mengambil detail pendapatan');

      res.render('pendapatan', {
        total: totalResult[0].total_pendapatan || 0,
        detail: detailResult
      });
    });
  });
});

/* =======================
   RUN SERVER
======================= */
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`App running on port ${PORT}`);
});
