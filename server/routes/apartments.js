const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Apartment = require('../models/Apartment');
const Building = require('../models/Building');
const User = require('../models/User');

// @route   GET /api/apartments
// @desc    Get apartments (optionally filtered by building)
// @access  Public (for registration) or Private (for admin view)
router.get('/', async (req, res) => {
    try {
        let query = {};

        // Filter by building if buildingId provided
        if (req.query.buildingId) {
            const mongoose = require('mongoose');
            if (!mongoose.Types.ObjectId.isValid(req.query.buildingId)) {
                return res.status(400).json({ message: 'Invalid Building ID' });
            }
            query.building = req.query.buildingId;
        }

        // Optionally filter to show only unassigned apartments for registration
        if (req.query.available === 'true') {
            query.tenant = null;
        }

        const apartments = await Apartment.find(query)
            .populate('building', 'name address')
            .populate('tenant', 'username email')
            .sort({ createdAt: -1 });

        res.json(apartments);
    } catch (err) {
        console.error('Get Apartments Error:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/apartments
// @desc    Create a new apartment
// @access  Private (Admin only)
router.post('/', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Nur Administratoren können Wohnungen erstellen' });
    }

    const { name, buildingId, miteigentumsanteil } = req.body;

    try {
        // Verify building exists
        const building = await Building.findById(buildingId);
        if (!building) {
            return res.status(404).json({ message: 'Gebäude nicht gefunden' });
        }

        const newApartment = new Apartment({
            name,
            building: buildingId,
            miteigentumsanteil: miteigentumsanteil || 0
        });

        const savedApartment = await newApartment.save();

        // Populate and return
        const populatedApartment = await Apartment.findById(savedApartment._id)
            .populate('building', 'name address')
            .populate('tenant', 'username email');

        res.json(populatedApartment);
    } catch (err) {
        console.error('Create Apartment Error:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/apartments/:id
// @desc    Get apartment by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const apartment = await Apartment.findById(req.params.id)
            .populate('building', 'name address')
            .populate('tenant', 'username email');

        if (!apartment) {
            return res.status(404).json({ message: 'Wohnung nicht gefunden' });
        }

        res.json(apartment);
    } catch (err) {
        console.error('Get Apartment Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Wohnung nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/apartments/:id
// @desc    Update an apartment
// @access  Private (Admin only)
router.put('/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Nur Administratoren können Wohnungen bearbeiten' });
    }

    const { name, buildingId, miteigentumsanteil, tenantId } = req.body;

    try {
        let apartment = await Apartment.findById(req.params.id);

        if (!apartment) {
            return res.status(404).json({ message: 'Wohnung nicht gefunden' });
        }

        const updateFields = {};
        if (name) updateFields.name = name;
        if (buildingId) updateFields.building = buildingId;
        if (miteigentumsanteil !== undefined) updateFields.miteigentumsanteil = miteigentumsanteil;
        if (tenantId !== undefined) updateFields.tenant = tenantId || null;

        apartment = await Apartment.findByIdAndUpdate(
            req.params.id,
            { $set: updateFields },
            { new: true }
        )
            .populate('building', 'name address')
            .populate('tenant', 'username email');

        res.json(apartment);
    } catch (err) {
        console.error('Update Apartment Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Wohnung nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/apartments/:id
// @desc    Delete an apartment
// @access  Private (Admin only)
router.delete('/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Nur Administratoren können Wohnungen löschen' });
    }

    try {
        const apartment = await Apartment.findById(req.params.id);

        if (!apartment) {
            return res.status(404).json({ message: 'Wohnung nicht gefunden' });
        }

        await Apartment.findByIdAndDelete(req.params.id);

        res.json({ message: 'Wohnung gelöscht' });
    } catch (err) {
        console.error('Delete Apartment Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Wohnung nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/apartments/:id/assign
// @desc    Assign a tenant to an apartment
// @access  Private
router.post('/:id/assign', auth, async (req, res) => {
    const { tenantId } = req.body;

    try {
        let apartment = await Apartment.findById(req.params.id);

        if (!apartment) {
            return res.status(404).json({ message: 'Wohnung nicht gefunden' });
        }

        // Check if apartment is already assigned
        if (apartment.tenant && req.user.role !== 'admin') {
            return res.status(400).json({ message: 'Diese Wohnung ist bereits vergeben' });
        }

        apartment = await Apartment.findByIdAndUpdate(
            req.params.id,
            { $set: { tenant: tenantId } },
            { new: true }
        )
            .populate('building', 'name address')
            .populate('tenant', 'username email');

        res.json(apartment);
    } catch (err) {
        console.error('Assign Apartment Error:', err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
