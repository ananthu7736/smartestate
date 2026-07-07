const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, Buyer, Seller, Admin } = require('../models');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'smart_estate_jwt_secret_key_2026_xyz', {
    expiresIn: '30d'
  });
};

const register = async (req, res) => {
  try {
    const { email, password, role, name, phone, companyName } = req.body;

    if (!email || !password || !role || !name) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    if (!['buyer', 'seller'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Choose buyer or seller' });
    }

    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create core user
    const user = await User.create({
      email,
      password: hashedPassword,
      role
    });

    // Create profile
    if (role === 'buyer') {
      await Buyer.create({
        userId: user.id,
        name,
        phone,
        preferences: JSON.stringify([]),
        locationInterests: JSON.stringify([])
      });
    } else if (role === 'seller') {
      await Seller.create({
        userId: user.id,
        name,
        phone,
        companyName
      });
    }

    return res.status(201).json({
      id: user.id,
      email: user.email,
      role: user.role,
      token: generateToken(user.id)
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({ message: 'Your account is deactivated' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    let profileName = 'User';
    if (user.role === 'buyer') {
      const buyer = await Buyer.findOne({ where: { userId: user.id } });
      profileName = buyer ? buyer.name : 'Buyer';
    } else if (user.role === 'seller') {
      const seller = await Seller.findOne({ where: { userId: user.id } });
      profileName = seller ? seller.name : 'Seller';
    } else if (user.role === 'admin') {
      const admin = await Admin.findOne({ where: { userId: user.id } });
      profileName = admin ? admin.name : 'Admin';
    }

    return res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      name: profileName,
      token: generateToken(user.id)
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = req.user;
    let profileData = {};

    if (user.role === 'buyer') {
      profileData = req.buyer;
    } else if (user.role === 'seller') {
      profileData = req.seller;
    } else if (user.role === 'admin') {
      profileData = req.admin;
    }

    return res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      profile: profileData
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return res.status(500).json({ message: 'Server error fetching profile', error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = req.user;
    const { name, phone, preferences, budgetMin, budgetMax, locationInterests, companyName } = req.body;

    if (user.role === 'buyer') {
      const buyer = req.buyer;
      if (name) buyer.name = name;
      if (phone !== undefined) buyer.phone = phone;
      if (preferences) buyer.preferences = JSON.stringify(preferences);
      if (budgetMin !== undefined) buyer.budgetMin = budgetMin;
      if (budgetMax !== undefined) buyer.budgetMax = budgetMax;
      if (locationInterests) buyer.locationInterests = JSON.stringify(locationInterests);
      await buyer.save();
      return res.json({ message: 'Buyer profile updated successfully', profile: buyer });
    } else if (user.role === 'seller') {
      const seller = req.seller;
      if (name) seller.name = name;
      if (phone !== undefined) seller.phone = phone;
      if (companyName !== undefined) seller.companyName = companyName;
      await seller.save();
      return res.json({ message: 'Seller profile updated successfully', profile: seller });
    } else if (user.role === 'admin') {
      const admin = req.admin;
      if (name) admin.name = name;
      await admin.save();
      return res.json({ message: 'Admin profile updated successfully', profile: admin });
    }

    return res.status(400).json({ message: 'Unsupported role for profile update' });
  } catch (error) {
    console.error('Profile update error:', error);
    return res.status(500).json({ message: 'Server error updating profile', error: error.message });
  }
};

// Seeder to create default Admin and other default accounts
const seedAdmin = async () => {
  try {
    const adminEmail = 'admin@smartestate.com';
    const existing = await User.findOne({ where: { email: adminEmail } });
    if (!existing) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      const user = await User.create({
        email: adminEmail,
        password: hashedPassword,
        role: 'admin'
      });
      await Admin.create({
        userId: user.id,
        name: 'System Admin',
        isSuper: true
      });
      console.log('Seeded default admin account: admin@smartestate.com / admin123');
    }
  } catch (error) {
    console.error('Admin seeding error:', error.message);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  seedAdmin
};
