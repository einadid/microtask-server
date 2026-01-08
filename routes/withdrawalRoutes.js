const express = require('express');
const router = express.Router();
const Withdrawal = require('../models/Withdrawal');
const User = require('../models/User');
const Notification = require('../models/Notification');
const verifyToken = require('../middleware/verifyToken');

// Create withdrawal request
router.post('/', verifyToken, async (req, res) => {
    try {
        const withdrawal = new Withdrawal(req.body);
        const result = await withdrawal.save();
        res.status(201).json({ insertedId: result._id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all pending withdrawals (for admin)
router.get('/pending', verifyToken, async (req, res) => {
    try {
        const withdrawals = await Withdrawal.find({ status: 'pending' })
            .sort({ withdraw_date: -1 });
        res.json(withdrawals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Approve withdrawal
router.patch('/approve/:id', verifyToken, async (req, res) => {
    try {
        const { worker_email, withdrawal_coin } = req.body;

        // Update withdrawal status
        await Withdrawal.findByIdAndUpdate(req.params.id, {
            status: 'approved'
        });

        // Reduce coins from worker
        await User.findOneAndUpdate(
            { email: worker_email },
            { $inc: { coin: -withdrawal_coin } }
        );

        // Create notification for worker
        const notification = new Notification({
            message: `Your withdrawal request of ${withdrawal_coin} coins has been approved!`,
            toEmail: worker_email,
            actionRoute: '/dashboard/withdrawals',
            time: new Date()
        });
        await notification.save();

        res.json({ modifiedCount: 1 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


module.exports = router;