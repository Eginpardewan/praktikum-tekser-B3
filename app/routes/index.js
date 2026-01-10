const express = require('express');
const router = express.Router();
const mysql = require('mysql2');

/* =======================
   DATABASE CONNECTION
======================= */
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

/* =======================
   READ DATA (HOME)
======================= */
router.get('/', (req, res) => {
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
    if (err) {
      console.error(err);
      return res.send('Gagal mengambil data PlayStation');
    }

    db.query(rentalQuery, (err, rentalResult) => {
      if (err) {
        console.error(err);
        return res.send('Gagal mengambil data Rental');
      }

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
router.post('/add', (req, res) => {
  const { nama_pelanggan, id_ps, durasi_jam, harga } = req.body;

  const query = `
    INSERT INTO rentals (nama_pelanggan, id_ps, durasi_jam, harga)
    VALUES (?, ?, ?, ?)
  `;

  db.query(query, [nama_pelanggan, id_ps, durasi_jam, harga], err => {
    if (err) {
      console.error(err);
      return res.send('Gagal menambah data');
    }
    res.redirect('/');
  });
});

/* =======================
   DELETE DATA
======================= */
router.get('/delete/:id', (req, res) => {
  db.query(
    'DELETE FROM rentals WHERE id = ?',
    [req.params.id],
    err => {
      if (err) {
        console.error(err);
        return res.send('Gagal menghapus data');
      }
      res.redirect('/');
    }
  );
});

/* =======================
   EDIT FORM
======================= */
router.get('/edit/:id', (req, res) => {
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

  db.query(rentalQuery, [req.params.id], (err, rentalResult) => {
    if (err || rentalResult.length === 0) {
      console.error(err);
      return res.send('Data tidak ditemukan');
    }

    db.query(psQuery, (err, psResult) => {
      if (err) {
        console.error(err);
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
   TOTAL PENDAPATAN
======================= */
router.get('/pendapatan', (req, res) => {
  const totalQuery = `
    SELECT SUM(harga) AS total_pendapatan
    FROM rentals
  `;

  const perPsQuery = `
    SELECT playstation.tipe_ps,
           SUM(rentals.harga) AS total
    FROM rentals
    JOIN playstation ON rentals.id_ps = playstation.id_ps
    GROUP BY playstation.tipe_ps
  `;

  db.query(totalQuery, (err, totalResult) => {
    if (err) {
      console.error(err);
      return res.send('Gagal mengambil total pendapatan');
    }

    db.query(perPsQuery, (err, psResult) => {
      if (err) {
        console.error(err);
        return res.send('Gagal mengambil pendapatan per PS');
      }

      res.render('pendapatan', {
        total: totalResult[0].total_pendapatan || 0,
        perPs: psResult
      });
    });
  });
});

/* =======================
   UPDATE DATA
======================= */
router.post('/edit/:id', (req, res) => {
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
    [nama_pelanggan, id_ps, durasi_jam, harga, req.params.id],
    err => {
      if (err) {
        console.error(err);
        return res.send('Gagal update data');
      }
      res.redirect('/');
    }
  );
});

module.exports = router;
