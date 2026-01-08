const User = require('../models/User');

const verifyAdmin = async (req, res, next) => {
    const email = req.decoded.email;
    const user = await User.findOne({ email });
    
    if (user?.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden access' });
    }
    next();
};

module.exports = verifyAdmin;