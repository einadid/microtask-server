const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const verifyToken = require('../middleware/verifyToken');

// Create payment intent
router.post('/create-payment-intent', verifyToken, async (req, res) => {
    try {
        const { amount } = req.body;

        const paymentIntent = await stripe.paymentIntents.create({
            amount: amount, // in cents
            currency: 'usd',
            payment_method_types: ['card']
        });

        res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Save payment
router.post('/', verifyToken, async (req, res) => {
    try {
        const payment = new Payment(req.body);
        const result = await payment.save();
        res.status(201).json({ insertedId: result._id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get buyer's payment history
router.get('/buyer/:email', verifyToken, async (req, res) => {
    try {
        const payments = await Payment.find({ buyer_email: req.params.email })
            .sort({ payment_date: -1 });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;