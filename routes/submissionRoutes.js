const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const Task = require('../models/Task');
const User = require('../models/User');
const Notification = require('../models/Notification');
const verifyToken = require('../middleware/verifyToken');

// Create new submission
router.post('/', verifyToken, async (req, res) => {
    try {
        const { task_id, worker_email } = req.body;

        // Check if worker already submitted this task
        const existingSubmission = await Submission.findOne({
            task_id,
            worker_email
        });

        if (existingSubmission) {
            return res.status(400).json({ message: 'You have already submitted this task' });
        }

        // Create submission
        const submission = new Submission(req.body);
        const result = await submission.save();

        // Decrease required_workers count
        await Task.findByIdAndUpdate(task_id, {
            $inc: { required_workers: -1 }
        });

        // Create notification for buyer
        const notification = new Notification({
            message: `${req.body.worker_name} submitted work for "${req.body.task_title}"`,
            toEmail: req.body.buyer_email,
            actionRoute: '/dashboard/buyer-home',
            time: new Date()
        });
        await notification.save();

        res.status(201).json({ insertedId: result._id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get worker stats
router.get('/worker-stats/:email', verifyToken, async (req, res) => {
    try {
        const email = req.params.email;

        const totalSubmissions = await Submission.countDocuments({ worker_email: email });
        const pendingSubmissions = await Submission.countDocuments({
            worker_email: email,
            status: 'pending'
        });

        const approvedSubmissions = await Submission.find({
            worker_email: email,
            status: 'approved'
        });

        const totalEarnings = approvedSubmissions.reduce(
            (sum, sub) => sum + sub.payable_amount,
            0
        );

        res.json({
            totalSubmissions,
            pendingSubmissions,
            totalEarnings
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get approved submissions for worker
router.get('/approved/:email', verifyToken, async (req, res) => {
    try {
        const submissions = await Submission.find({
            worker_email: req.params.email,
            status: 'approved'
        }).sort({ submitted_date: -1 });

        res.json(submissions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get worker submissions with pagination
router.get('/worker/:email', verifyToken, async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (page - 1) * limit;

        const submissions = await Submission.find({ worker_email: req.params.email })
            .sort({ submitted_date: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalCount = await Submission.countDocuments({
            worker_email: req.params.email
        });

        res.json({ submissions, totalCount });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});






// Get pending submissions for buyer's tasks
router.get('/buyer-pending/:email', verifyToken, async (req, res) => {
    try {
        const submissions = await Submission.find({
            buyer_email: req.params.email,
            status: 'pending'
        }).sort({ submitted_date: -1 });

        res.json(submissions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Approve submission
router.patch('/approve/:id', verifyToken, async (req, res) => {
    try {
        const { worker_email, payable_amount, buyer_name, task_title } = req.body;

        // Update submission status
        await Submission.findByIdAndUpdate(req.params.id, {
            status: 'approved'
        });

        // Add coins to worker
        await User.findOneAndUpdate(
            { email: worker_email },
            { $inc: { coin: payable_amount } }
        );

        // Create notification for worker
        const notification = new Notification({
            message: `You earned ${payable_amount} coins from ${buyer_name} for completing "${task_title}"`,
            toEmail: worker_email,
            actionRoute: '/dashboard/worker-home',
            time: new Date()
        });
        await notification.save();

        res.json({ modifiedCount: 1 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Reject submission
router.patch('/reject/:id', verifyToken, async (req, res) => {
    try {
        const { task_id, worker_email, buyer_name, task_title } = req.body;

        // Update submission status
        await Submission.findByIdAndUpdate(req.params.id, {
            status: 'rejected'
        });

        // Increase required_workers count
        await Task.findByIdAndUpdate(task_id, {
            $inc: { required_workers: 1 }
        });

        // Create notification for worker
        const notification = new Notification({
            message: `Your submission for "${task_title}" was rejected by ${buyer_name}`,
            toEmail: worker_email,
            actionRoute: '/dashboard/my-submissions',
            time: new Date()
        });
        await notification.save();

        res.json({ modifiedCount: 1 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});



module.exports = router;