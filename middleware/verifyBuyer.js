const User = require('../models/User');

const verifyBuyer = async (req, res, next) => {
    const email = req.decoded.email;
    const user = await User.findOne({ email });
    
    if (user?.role !== 'buyer') {
        return res.status(403).json({ message: 'Forbidden access' });
    }
    next();
};

module.exports = verifyBuyer;