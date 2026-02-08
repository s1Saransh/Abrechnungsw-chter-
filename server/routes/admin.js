const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Building = require('../models/Building');
const Document = require('../models/Document');
const Bill = require('../models/Bill');

// @route   GET api/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private (Admin only)
router.get('/stats', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Parallel data fetching for performance
        const [
            userCount,
            buildingCount,
            documentCount,
            recentUsers,
            recentDocuments
        ] = await Promise.all([
            User.countDocuments(),
            Building.countDocuments(),
            Document.countDocuments(),
            User.find().sort({ createdAt: -1 }).limit(5).select('username email role createdAt'),
            Document.find().sort({ uploadDate: -1 }).limit(5).populate('tenant', 'username').select('originalName uploadDate tenant')
        ]);

        // Calculate bill stats if needed, for now just counts
        // potentially add "pending reviews" or "anomalies found" count

        const stats = {
            counts: {
                users: userCount,
                buildings: buildingCount,
                documents: documentCount
            },
            recentActivity: {
                users: recentUsers,
                documents: recentDocuments
            }
        };

        res.json(stats);
    } catch (err) {
        console.error('Admin Stats Error:', err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
