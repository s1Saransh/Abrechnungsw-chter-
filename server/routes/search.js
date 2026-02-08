const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Building = require('../models/Building');
const Apartment = require('../models/Apartment');
const Bill = require('../models/Bill');
const Document = require('../models/Document');

// @route   GET /api/search
// @desc    Global search across Users, Buildings, Apartments, Documents
// @access  Private
router.get('/', auth, async (req, res) => {
    const query = req.query.q;
    if (!query || query.length < 2) {
        return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }

    try {
        const regex = new RegExp(query, 'i'); // Case-insensitive regex

        // Parallel Search
        const [users, buildings, apartments, documents] = await Promise.all([
            // Search Users (username, email)
            User.find({
                $or: [{ username: regex }, { email: regex }]
            }).select('username email role').limit(5).lean(),

            // Search Buildings (name, street, city)
            Building.find({
                $or: [{ name: regex }, { 'address.street': regex }, { 'address.city': regex }]
            }).select('name address').limit(5).lean(),

            // Search Apartments (name) - populate building for context
            Apartment.find({
                name: regex
            }).populate('building', 'name').select('name building').limit(5).lean(),

            // Search Documents (documentName, originalName)
            Document.find({
                $or: [{ documentName: regex }, { originalName: regex }]
            }).limit(5).lean()
        ]);

        const results = {
            users,
            buildings,
            apartments,
            documents
        };

        res.json(results);
    } catch (err) {
        console.error('Search Error:', err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
