const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Building = require('../models/Building');
const Apartment = require('../models/Apartment');

// @route   GET /api/buildings
// @desc    Get all buildings (public for registration dropdown)
// @access  Public
router.get('/', async (req, res) => {
    try {
        const buildings = await Building.find()
            .populate('createdBy', 'username')
            .sort({ createdAt: -1 });
        res.json(buildings);
    } catch (err) {
        console.error('Get Buildings Error:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/buildings
// @desc    Create a new building
// @access  Private (Admin only)
router.post('/', auth, async (req, res) => {
    // Check if user is admin
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Nur Administratoren können Gebäude erstellen' });
    }

    const { name, address } = req.body;

    try {
        const newBuilding = new Building({
            name,
            address: address || {},
            createdBy: req.user.id
        });

        const savedBuilding = await newBuilding.save();
        res.json(savedBuilding);
    } catch (err) {
        console.error('Create Building Error:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/buildings/:id
// @desc    Get building by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const building = await Building.findById(req.params.id)
            .populate('createdBy', 'username');

        if (!building) {
            return res.status(404).json({ message: 'Gebäude nicht gefunden' });
        }

        res.json(building);
    } catch (err) {
        console.error('Get Building Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Gebäude nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/buildings/:id
// @desc    Update a building
// @access  Private (Admin only)
router.put('/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Nur Administratoren können Gebäude bearbeiten' });
    }

    const { name, address } = req.body;

    try {
        let building = await Building.findById(req.params.id);

        if (!building) {
            return res.status(404).json({ message: 'Gebäude nicht gefunden' });
        }

        const updateFields = {};
        if (name) updateFields.name = name;
        if (address) updateFields.address = address;

        building = await Building.findByIdAndUpdate(
            req.params.id,
            { $set: updateFields },
            { new: true }
        ).populate('createdBy', 'username');

        res.json(building);
    } catch (err) {
        console.error('Update Building Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Gebäude nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/buildings/:id
// @desc    Delete a building and its apartments
// @access  Private (Admin only)
router.delete('/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Nur Administratoren können Gebäude löschen' });
    }

    try {
        const building = await Building.findById(req.params.id);

        if (!building) {
            return res.status(404).json({ message: 'Gebäude nicht gefunden' });
        }

        // Delete all apartments in this building
        await Apartment.deleteMany({ building: req.params.id });

        await Building.findByIdAndDelete(req.params.id);

        res.json({ message: 'Gebäude und zugehörige Wohnungen gelöscht' });
    } catch (err) {
        console.error('Delete Building Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Gebäude nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
