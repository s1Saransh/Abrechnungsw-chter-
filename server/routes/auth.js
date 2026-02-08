const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Apartment = require('../models/Apartment');
const auth = require('../middleware/auth');

// @route   POST api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', async (req, res) => {
    const { username, email, password, role, apartmentId } = req.body;

    try {
        // Check if user with email already exists
        let userByEmail = await User.findOne({ email });
        if (userByEmail) {
            return res.status(400).json({ message: 'E-Mail wird bereits verwendet' });
        }

        // Check if user with username already exists
        let userByUsername = await User.findOne({ username });
        if (userByUsername) {
            return res.status(400).json({ message: 'Benutzername wird bereits verwendet' });
        }

        // Validate Secret Code
        const { secretCode } = req.body;
        let expectedSecret = '';

        if (role === 'admin') expectedSecret = process.env.ADMIN_SECRET;
        else if (role === 'property_manager') expectedSecret = process.env.MANAGER_SECRET;
        else if (role === 'tenant') expectedSecret = process.env.TENANT_SECRET;

        // If a secret is configured for the role, check it
        if (expectedSecret && secretCode !== expectedSecret) {
            return res.status(400).json({ message: 'Ungültiger Registrierungscode für diese Rolle.' });
        }

        user = new User({
            username,
            email,
            password,
            role
        });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();

        // If tenant selected an apartment, assign it
        if (apartmentId && role === 'tenant') {
            await Apartment.findByIdAndUpdate(
                apartmentId,
                { $set: { tenant: user.id } }
            );
        }

        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret_key_change_me',
            { expiresIn: 360000 },
            (err, token) => {
                if (err) throw err;
                res.json({ token });
            }
        );
    } catch (err) {
        console.error('Register Error:', err);
        res.status(500).send('Server error');
    }
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token (accepts email or username)
// @access  Public
router.post('/login', async (req, res) => {
    const { email, username, password } = req.body;
    const identifier = email || username;

    try {
        // Try to find user by email or username
        let user = await User.findOne({
            $or: [{ email: identifier }, { username: identifier }]
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret_key_change_me',
            { expiresIn: 360000 },
            (err, token) => {
                if (err) throw err;
                res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
            }
        );
    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).send('Server error');
    }
});

// @route   GET api/auth/user
// @desc    Get logged in user
// @access  Private
router.get('/user', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/auth/forgot-password
// @desc    Request password reset
// @access  Public
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        // Always return success to prevent email enumeration
        // In production, you would send an email with a reset link
        if (user) {
            // TODO: Generate reset token and send email
            // For now, just log that a reset was requested
            console.log(`Password reset requested for: ${email}`);
        }

        res.json({ message: 'Wenn ein Konto mit dieser E-Mail existiert, wurde eine E-Mail gesendet.' });
    } catch (err) {
        console.error('Forgot Password Error:', err);
        res.status(500).send('Server error');
    }
});

module.exports = router;
