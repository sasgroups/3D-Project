const express = require('express');
const db = require('../config/db');
const router = express.Router();

/// POST / – create rack
router.post('/', async (req, res) => {
    const { name, row_count, col_count } = req.body;   // renamed
    if (!name || !row_count || !col_count) {
        return res.status(400).json({ error: 'Name, row_count and col_count are required' });
    }
    try {
        const [result] = await db.query(
            'INSERT INTO racks (name, row_count, col_count) VALUES (?, ?, ?)',
            [name, row_count, col_count]
        );
        const [newRack] = await db.query('SELECT * FROM racks WHERE id = ?', [result.insertId]);
        res.status(201).json(newRack[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET / – get all racks
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM racks ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /:id – delete rack
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM racks WHERE id = ?', [req.params.id]);
        res.json({ message: 'Rack deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;