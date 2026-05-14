const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const db = new Database(path.join(__dirname, 'votes.db'));

// データベースの初期化
db.prepare(`
    CREATE TABLE IF NOT EXISTS votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        option_name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

app.use(express.json());
app.use(express.static(path.join(__dirname)));

// 投票を受け取る
app.post('/vote', (req, res) => {
    const { option } = req.body;
    if (!option) {
        return res.status(400).json({ error: 'Option is required' });
    }

    try {
        const stmt = db.prepare('INSERT INTO votes (option_name) VALUES (?)');
        stmt.run(option);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

// 集計結果を返す
app.get('/votes', (req, res) => {
    try {
        const stmt = db.prepare('SELECT option_name as option, COUNT(*) as count FROM votes GROUP BY option_name');
        const results = stmt.all();
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
