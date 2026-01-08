const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    buyer_email: {
        type: String,
        required: true
    },
    buyer_name: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    coins_purchased: {
        type: Number,
        required: true
    },
    transactionId: {
        type: String,
        required: true
    },
    payment_date: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);