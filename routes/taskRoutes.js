const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Submission = require('../models/Submission');
const User = require('../models/User');
const verifyToken = require('../middleware/verifyToken');

// Get available tasks (required_workers > 0)
router.get('/available', verifyToken, async (req, res) => {
    try {
        const tasks = await Task.find({ required_workers: { $gt: 0 } })
            .sort({ createdAt: -1 });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single task by ID
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get buyer's tasks (sorted by completion date descending)
router.get('/buyer/:email', verifyToken, async (req, res) => {
    try {
        const tasks = await Task.find({ buyer_email: req.params.email })
            .sort({ completion_date: -1 });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get buyer stats
router.get('/buyer-stats/:email', verifyToken, async (req, res) => {
    try {
        const email = req.params.email;

        const totalTasks = await Task.countDocuments({ buyer_email: email });
        
        const tasks = await Task.find({ buyer_email: email });
        const pendingWorkers = tasks.reduce((sum, task) => sum + task.required_workers, 0);

        const approvedSubmissions = await Submission.find({
            buyer_email: email,
            status: 'approved'
        });
        const totalPaid = approvedSubmissions.reduce(
            (sum, sub) => sum + sub.payable_amount,
            0
        );

        res.json({
            totalTasks,
            pendingWorkers,
            totalPaid
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create new task
router.post('/', verifyToken, async (req, res) => {
    try {
        const task = new Task(req.body);
        const result = await task.save();
        res.status(201).json({ insertedId: result._id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update task
router.patch('/:id', verifyToken, async (req, res) => {
    try {
        const result = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        res.json({ modifiedCount: result ? 1 : 0 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete task and refund coins
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const { buyer_email, refund_amount } = req.body;

        // Delete task
        await Task.findByIdAndDelete(req.params.id);

        // Refund coins to buyer
        await User.findOneAndUpdate(
            { email: buyer_email },
            { $inc: { coin: refund_amount } }
        );

        res.json({ deletedCount: 1 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all tasks (for admin)
router.get('/', verifyToken, async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete task (admin)
router.delete('/admin/:id', verifyToken, async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.json({ deletedCount: 1 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;