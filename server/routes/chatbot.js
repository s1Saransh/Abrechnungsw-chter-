const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Bill = require('../models/Bill');

const { chatWithDatabase } = require('../services/gemini');

// @route   POST api/chatbot/ask
// @desc    Ask a question to the chatbot
// @access  Private (Admin)
router.post('/ask', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'property_manager') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const { message, history } = req.body;
        if (!message) return res.status(400).json({ message: 'Question is required' });

        // Map frontend history (role: 'user'/'assistant') to Gemini format (role: 'user'/'model')
        const geminiHistory = (history || []).map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));

        const response = await chatWithDatabase(message, geminiHistory);
        res.json({ response });

    } catch (err) {
        console.error('Chatbot error:', err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
