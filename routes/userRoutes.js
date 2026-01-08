const express = require('express');
const router = express.Router();
const User = require('../models/User');
const verifyToken = require('../middleware/verifyToken');

// Create/Save User
router.post('/', async (req, res) => {
    try {
        const { email } = req.body;
        
        // Check if user already exists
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

// Get User by Email
router.get('/:email', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.params.email });
        res.json(user);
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

module.exports = router;