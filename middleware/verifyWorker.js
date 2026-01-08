const User = require('../models/User');

const verifyWorker = async (req, res, next) => {
    const email = req.decoded.email;
    const user = await User.findOne({ email });
    
    if (user?.role !== 'worker') {
        return res.status(403).json({ message: 'Forbidden access' });
    }
    next();
};

module.exports = verifyWorker;