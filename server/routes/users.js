const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Apartment = require('../models/Apartment');

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Nur Administratoren haben Zugriff' });
    }
    next();
};

// @route   GET /api/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/', auth, isAdmin, async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        console.error('Get Users Error:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/users
// @desc    Create a new user (admin creates user)
// @access  Private (Admin only)
router.post('/', auth, isAdmin, async (req, res) => {
    const { username, email, password, role, apartmentId } = req.body;

    try {
        // Check if user exists
        let existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({ message: 'Benutzer existiert bereits' });
        }

        const user = new User({
            username,
            email,
            password,
            role: role || 'tenant'
        });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();

        // If apartmentId is provided and user is a tenant, assign apartment
        if (apartmentId && role === 'tenant') {
            await Apartment.findByIdAndUpdate(
                apartmentId,
                { $set: { tenant: user._id } }
            );
        }

        const savedUser = await User.findById(user._id).select('-password');
        res.json(savedUser);
    } catch (err) {
        console.error('Create User Error:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private (Admin only)
router.get('/:id', auth, isAdmin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'Benutzer nicht gefunden' });
        }
        res.json(user);
    } catch (err) {
        console.error('Get User Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Benutzer nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/users/:id
// @desc    Update a user
// @access  Private (Admin only)
router.put('/:id', auth, isAdmin, async (req, res) => {
    const { username, email, role, password, apartmentId } = req.body;

    try {
        let user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'Benutzer nicht gefunden' });
        }

        const updateFields = {};
        if (username) updateFields.username = username;
        if (email) updateFields.email = email;
        if (role) updateFields.role = role;

        if (password) {
            const salt = await bcrypt.genSalt(10);
            updateFields.password = await bcrypt.hash(password, salt);
        }

        user = await User.findByIdAndUpdate(
            req.params.id,
            { $set: updateFields },
            { new: true }
        ).select('-password');

        // Handle apartment assignment for tenants
        if (role === 'tenant') {
            // Remove user from any previously assigned apartments
            await Apartment.updateMany(
                { tenant: req.params.id },
                { $set: { tenant: null } }
            );

            // Assign to new apartment if provided
            if (apartmentId) {
                await Apartment.findByIdAndUpdate(
                    apartmentId,
                    { $set: { tenant: req.params.id } }
                );
            }
        } else {
            // If role changed from tenant, remove from apartments
            await Apartment.updateMany(
                { tenant: req.params.id },
                { $set: { tenant: null } }
            );
        }

        res.json(user);
    } catch (err) {
        console.error('Update User Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Benutzer nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/users/:id
// @desc    Delete a user
// @access  Private (Admin only)
router.delete('/:id', auth, isAdmin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'Benutzer nicht gefunden' });
        }

        // Don't allow deleting yourself
        if (user._id.toString() === req.user.id) {
            return res.status(400).json({ message: 'Sie können sich nicht selbst löschen' });
        }

        // Remove user from any assigned apartments
        await Apartment.updateMany(
            { tenant: user._id },
            { $set: { tenant: null } }
        );

        await User.findByIdAndDelete(req.params.id);

        res.json({ message: 'Benutzer gelöscht' });
    } catch (err) {
        console.error('Delete User Error:', err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Benutzer nicht gefunden' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
