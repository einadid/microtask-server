const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Payment = require('../models/Payment');
const verifyToken = require('../middleware/verifyToken');
const verifyAdmin = require('../middleware/verifyAdmin');

// Create/Save User
router.post('/', async (req, res) => {
    try {
        const { email } = req.body;
        
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.json({ message: 'User already exists', insertedId: null });
        }

        const user = new User(req.body);
        const result = await user.save();
        res.status(201).json({ insertedId: result._id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all users (for admin)
router.get('/', verifyToken, async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get User by Email
router.get('/:email', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.params.email });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get Top 6 Workers
router.get('/top-workers', async (req, res) => {
    try {
        const topWorkers = await User.find({ role: 'worker' })
            .sort({ coin: -1 })
            .limit(6)
            .select('name email photoURL coin');
        
        res.json(topWorkers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get User Role
router.get('/role/:email', verifyToken, async (req, res) => {
    try {
        const user = await User.findOne({ email: req.params.email });
        res.json({ role: user?.role });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get admin stats
router.get('/admin-stats', verifyToken, async (req, res) => {
    try {
        const totalWorkers = await User.countDocuments({ role: 'worker' });
        const totalBuyers = await User.countDocuments({ role: 'buyer' });
        
        const users = await User.find();
        const totalCoins = users.reduce((sum, user) => sum + (user.coin || 0), 0);

        const payments = await Payment.find();
        const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);

        res.json({
            totalWorkers,
            totalBuyers,
            totalCoins,
            totalPayments
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update user role
router.patch('/role/:id', verifyToken, async (req, res) => {
    try {
        const { role } = req.body;
        const result = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true }
        );
        res.json({ modifiedCount: result ? 1 : 0 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete user
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ deletedCount: 1 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add coin to user
router.patch('/add-coin/:email', verifyToken, async (req, res) => {
    try {
        const { coin } = req.body;
        const result = await User.findOneAndUpdate(
            { email: req.params.email },
            { $inc: { coin: coin } },
            { new: true }
        );
        res.json({ modifiedCount: result ? 1 : 0 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Reduce coin from user
router.patch('/reduce-coin/:email', verifyToken, async (req, res) => {
    try {
        const { coin } = req.body;
        const result = await User.findOneAndUpdate(
            { email: req.params.email },
            { $inc: { coin: -coin } },
            { new: true }
        );
        res.json({ modifiedCount: result ? 1 : 0 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;