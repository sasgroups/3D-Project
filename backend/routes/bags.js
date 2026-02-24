const express = require('express');
const db = require('../config/db');
const router = express.Router();

// GET / (with optional flight filter)
router.get('/', async (req, res) => {
    const { flight } = req.query;
    try {
        let query = `
            SELECT bags.*, racks.name as rack_name, racks.row_count, racks.col_count
            FROM bags
            JOIN racks ON bags.rack_id = racks.id
        `;
        const params = [];
        if (flight) {
            query += ' WHERE bags.flight LIKE ?';
            params.push(`%${flight}%`);
        }
        query += ' ORDER BY bags.created_at DESC';
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



// Assign a bag
router.post('/', async (req, res) => {
    const { bag_id, flight, rack_id, row_pos, col_pos } = req.body;
    if (!bag_id || !flight || !rack_id || row_pos === undefined || col_pos === undefined) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    try {
        // Check if cell is free
        const [existing] = await db.query(
            'SELECT id FROM bags WHERE rack_id = ? AND row_pos = ? AND col_pos = ?',
            [rack_id, row_pos, col_pos]
        );
        if (existing.length > 0) {
            return res.status(409).json({ error: 'Cell already occupied' });
        }

        const [result] = await db.query(
            'INSERT INTO bags (bag_id, flight, rack_id, row_pos, col_pos) VALUES (?, ?, ?, ?, ?)',
            [bag_id, flight, rack_id, row_pos, col_pos]
        );

        const [newBag] = await db.query(`
            SELECT bags.*, racks.name as rack_name
            FROM bags
            JOIN racks ON bags.rack_id = racks.id
            WHERE bags.id = ?
        `, [result.insertId]);

        res.status(201).json(newBag[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a bag
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM bags WHERE id = ?', [req.params.id]);
        res.json({ message: 'Bag deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;