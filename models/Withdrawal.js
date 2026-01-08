const mongoose = require('mongoose');

const withdrawalSchema = new mongoose.Schema({
    worker_email: {
        type: String,
        required: true
    },
    worker_name: {
        type: String,
        required: true
    },
    withdrawal_coin: {
        type: Number,
        required: true,
        min: 200
    },
    withdrawal_amount: {
        type: Number,
        required: true
    },
    payment_system: {
        type: String,
        required: true,
        enum: ['Bkash', 'Rocket', 'Nagad', 'Stripe', 'Other']
    },
    account_number: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'approved'],
        default: 'pending'
    },
    withdraw_date: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('Withdrawal', withdrawalSchema);