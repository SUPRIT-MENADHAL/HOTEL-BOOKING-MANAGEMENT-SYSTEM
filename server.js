const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DB_CONFIG = {
  host: 'localhost',
  user: 'root',
  password: 'suppu@733866',   // <<< REPLACE with your MySQL password
  database: 'hotel_db',
  waitForConnections: true,
  connectionLimit: 10
};

let pool;
(async function initDB() {
  try {
    pool = mysql.createPool(DB_CONFIG);
    await pool.query('SELECT 1');
    console.log('Connected to MySQL');
  } catch (err) {
    console.error('DB connection error:', err.message);
    process.exit(1);
  }
})();

app.get('/api/hotels', async (req, res) => {
  try {
    const { city } = req.query;
    let sql = 'SELECT * FROM hotels WHERE 1=1';
    const params = [];
    if (city) { sql += ' AND city = ?'; params.push(city); }
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/rooms', async (req, res) => {
  try {
    const { hotel_id } = req.query;
    let sql = 'SELECT * FROM rooms WHERE 1=1';
    const params = [];
    if (hotel_id) { sql += ' AND hotel_id = ?'; params.push(hotel_id); }
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const { room_id, guest_name, guest_phone, checkin, checkout, rooms_booked } = req.body;
    if (!room_id || !guest_name || !checkin || !checkout) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [roomRows] = await conn.query('SELECT available_rooms FROM rooms WHERE id = ? FOR UPDATE', [room_id]);
      if (roomRows.length === 0) throw new Error('Room not found');
      const available = roomRows[0].available_rooms;
      const need = rooms_booked || 1;
      if (available < need) throw new Error('Not enough rooms available');
      await conn.query(
        'INSERT INTO bookings (room_id, guest_name, guest_phone, checkin, checkout, rooms_booked) VALUES (?, ?, ?, ?, ?, ?)',
        [room_id, guest_name, guest_phone, checkin, checkout, need]
      );
      await conn.query('UPDATE rooms SET available_rooms = available_rooms - ? WHERE id = ?', [need, room_id]);
      await conn.commit();
      res.json({ success: true });
    } catch (err) {
      await conn.rollback();
      res.status(400).json({ error: err.message });
    } finally {
      conn.release();
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/bookings', async (req, res) => {
  try {
    const { phone } = req.query;
    let sql = `SELECT b.*, r.room_type, r.price_per_night, h.name as hotel_name FROM bookings b
               JOIN rooms r ON b.room_id = r.id
               JOIN hotels h ON r.hotel_id = h.id WHERE 1=1`;
    const params = [];
    if (phone) { sql += ' AND b.guest_phone = ?'; params.push(phone); }
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/bookings/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.query('SELECT room_id, rooms_booked FROM bookings WHERE id = ? FOR UPDATE', [id]);
      if (rows.length === 0) throw new Error('Booking not found');
      const { room_id, rooms_booked } = rows[0];
      await conn.query('DELETE FROM bookings WHERE id = ?', [id]);
      await conn.query('UPDATE rooms SET available_rooms = available_rooms + ? WHERE id = ?', [rooms_booked, room_id]);
      await conn.commit();
      res.json({ success: true });
    } catch (err) {
      await conn.rollback();
      res.status(400).json({ error: err.message });
    } finally {
      conn.release();
    }
  } catch (err) { res.status(500).json({ error: err.message }); }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`API server listening on http://localhost:${PORT}`));
