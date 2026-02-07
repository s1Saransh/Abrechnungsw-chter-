const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Property = require('../models/Property');
const User = require('../models/User');

// @route   GET /api/properties
// @desc    Get all properties for logged in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        let query = {};

        // Admin and property managers can see all properties
        if (req.user.role === 'admin' || req.user.role === 'property_manager') {
            query = {};
        } else {
            query = { owner: req.user.id };
        }

        const properties = await Property.find(query)
            .populate('owner', 'username email')
            .sort({ createdAt: -1 });

        res.json(properties);
    } catch (err) {
        console.error('Get Properties Error:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/properties
// @desc    Create a new property
// @access  Private
router.post('/', auth, async (req, res) => {
    const { name, unitLocation, miteigentumsanteil, address } = req.body;

    try {
        const newProperty = new Property({
            name,
            unitLocation,
            owner: req.user.id,
            miteigentumsanteil: miteigentumsanteil || 0,
            address: address || {}
        });

        const savedProperty = await newProperty.save();

        // Add property reference to user
        await User.findByIdAndUpdate(
            req.user.id,
            { $push: { properties: savedProperty._id } }
        );

        res.json(savedProperty);
    } catch (err) {
        console.error('Create Property Error:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/properties/:id
// @desc    Get property by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const property = await Property.findById(req.params.id)
            .populate('owner', 'username email');

        if (!property) {
            return res.status(404).json({ message: 'Immobilie nicht gefunden' });
        }

        // Check permission
        if (property.owner._id.toString() !== req.user.id &&
            req.user.role !== 'admin' &&
            req.user.role !== 'property_manager') {
            return res.status(401).json({ message: 'Nicht autorisiert' });
        }

        res.json(property);
    } catch (err) {
        console.error('Get Property Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Immobilie nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/properties/:id
// @desc    Update a property
// @access  Private
router.put('/:id', auth, async (req, res) => {
    const { name, unitLocation, miteigentumsanteil, address } = req.body;

    try {
        let property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({ message: 'Immobilie nicht gefunden' });
        }

        // Check permission
        if (property.owner.toString() !== req.user.id &&
            req.user.role !== 'admin' &&
            req.user.role !== 'property_manager') {
            return res.status(401).json({ message: 'Nicht autorisiert' });
        }

        // Build update object
        const updateFields = {};
        if (name) updateFields.name = name;
        if (unitLocation) updateFields.unitLocation = unitLocation;
        if (miteigentumsanteil !== undefined) updateFields.miteigentumsanteil = miteigentumsanteil;
        if (address) updateFields.address = address;

        property = await Property.findByIdAndUpdate(
            req.params.id,
            { $set: updateFields },
            { new: true }
        ).populate('owner', 'username email');

        res.json(property);
    } catch (err) {
        console.error('Update Property Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Immobilie nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/properties/:id
// @desc    Delete a property
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({ message: 'Immobilie nicht gefunden' });
        }

        // Check permission
        if (property.owner.toString() !== req.user.id &&
            req.user.role !== 'admin' &&
            req.user.role !== 'property_manager') {
            return res.status(401).json({ message: 'Nicht autorisiert' });
        }

        // Remove property reference from user
        await User.findByIdAndUpdate(
            property.owner,
            { $pull: { properties: property._id } }
        );

        await Property.findByIdAndDelete(req.params.id);

        res.json({ message: 'Immobilie gelöscht' });
    } catch (err) {
        console.error('Delete Property Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Immobilie nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
