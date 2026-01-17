const mysql = require('mysql2');
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'mini_elibrary_9'
});
db.connect((err) => { if (err) throw err; console.log('Database Connected!'); });
module.exports = db;