const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const path = require('path'); // Tambahan untuk menangani file path
const app = express();

app.use(cors());
app.use(express.json());

// BARIS INI PENTING: Supaya index.html bisa dibuka lewat link localhost:3000
app.use(express.static(__dirname));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'mini_elibrary_9' 
});

db.connect(err => {
    if (err) console.log("Gagal koneksi MySQL: " + err.message);
    else console.log(">>> DATABASE TERHUBUNG (MySQL OK)");
});

// ROUTE UTAMA: Menampilkan index.html saat link diklik
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// --- API AUTH & CRUD (Sesuai Gambar Database Anda) ---
app.post('/register', (req, res) => {
    const { username, password, role } = req.body;
    db.query("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", [username, password, role], (err) => {
        if (err) return res.status(500).json({ message: "Gagal: " + err.message });
        res.status(201).json({ message: "Daftar Berhasil!" });
    });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    db.query("SELECT * FROM users WHERE username = ? AND password = ?", [username, password], (err, results) => {
        if (results.length > 0) res.json({ status: "success", user: results[0] });
        else res.status(401).json({ message: "Gagal Login!" });
    });
});

app.get('/books', (req, res) => {
    db.query("SELECT * FROM buku", (err, results) => res.json(results));
});

app.post('/books', (req, res) => {
    const { judul, penulis, stok } = req.body;
    db.query("INSERT INTO buku (judul, penulis, stok) VALUES (?, ?, ?)", [judul, penulis, stok], () => {
        res.json({ message: "Buku Ditambah!" });
    });
});

app.delete('/books/:id', (req, res) => {
    db.query("DELETE FROM buku WHERE id_buku = ?", [req.params.id], () => res.json({ message: "Dihapus!" }));
});

app.post('/pinjam', (req, res) => {
    const { id_user, id_buku } = req.body;
    db.query("UPDATE buku SET stok = stok - 1 WHERE id_buku = ? AND stok > 0", [id_buku], (err, result) => {
        if (result && result.affectedRows > 0) {
            db.query("INSERT INTO peminjaman (id_user, id_buku, tgl_pinjam, status) VALUES (?, ?, NOW(), 'dipinjam')");
            res.json({ message: "Booking Berhasil!" });
        } else res.status(400).json({ message: "Stok Habis!" });
    });
});

// TAMPILAN TERMINAL DENGAN LINK YANG BISA DIKLIK
app.listen(3000, () => {
    console.log('\x1b[36m%s\x1b[0m', '--------------------------------------------');
    console.log('\x1b[32m%s\x1b[0m', '>>> SERVER BERHASIL JALAN!');
    console.log('\x1b[33m%s\x1b[0m', '>>> KLIK LINK DI BAWAH UNTUK LIHAT OUTPUT:');
    console.log('    http://localhost:3000'); 
    console.log('\x1b[36m%s\x1b[0m', '--------------------------------------------');
});