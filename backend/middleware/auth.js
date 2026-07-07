const jwt = require('jsonwebtoken');
const { User, Buyer, Seller, Admin } = require('../models');

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, token missing' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'smart_estate_jwt_secret_key_2026_xyz');

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({ message: 'This account has been deactivated' });
    }

    req.user = user;

    // Attach role profile to request object
    if (user.role === 'buyer') {
      const buyer = await Buyer.findOne({ where: { userId: user.id } });
      req.buyer = buyer;
    } else if (user.role === 'seller') {
      const seller = await Seller.findOne({ where: { userId: user.id } });
      req.seller = seller;
    } else if (user.role === 'admin') {
      const admin = await Admin.findOne({ where: { userId: user.id } });
      req.admin = admin;
    }

    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role '${req.user ? req.user.role : 'guest'}' does not have permission to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, restrictTo };
