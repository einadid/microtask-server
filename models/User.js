const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    photoURL: {
        type: String,
        default: 'https://i.ibb.co/default-avatar.png'
    },
    role: {
        type: String,
        enum: ['worker', 'buyer', 'admin'],
        default: 'worker'
    },
    coin: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);