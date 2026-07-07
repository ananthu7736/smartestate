const { User, Buyer, Seller, Property, PropertyImage, sequelize } = require('../models');

const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'email', 'role', 'status', 'createdAt'],
      include: [
        { model: Buyer, attributes: ['name', 'phone'] },
        { model: Seller, attributes: ['name', 'phone', 'companyName'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    return res.json(users);
  } catch (error) {
    console.error('Fetch users error:', error);
    return res.status(500).json({ message: 'Server error fetching users', error: error.message });
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot deactivate an admin user' });
    }

    user.status = user.status === 'active' ? 'inactive' : 'active';
    await user.save();

    return res.json({ message: `User status changed to ${user.status}`, user });
  } catch (error) {
    console.error('Toggle status error:', error);
    return res.status(500).json({ message: 'Server error changing status', error: error.message });
  }
};

const getPendingProperties = async (req, res) => {
  try {
    const properties = await Property.findAll({
      where: { status: 'pending' },
      include: [
        { model: PropertyImage, as: 'images' },
        { model: Seller, attributes: ['name', 'companyName'] }
      ],
      order: [['createdAt', 'ASC']]
    });
    return res.json(properties);
  } catch (error) {
    console.error('Fetch pending properties error:', error);
    return res.status(500).json({ message: 'Server error fetching pending properties', error: error.message });
  }
};

const approveProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findByPk(id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    property.status = 'approved';
    await property.save();

    // Create persistent notification for the seller
    const { Notification } = require('../models');
    const sellerUser = await Seller.findByPk(property.sellerId);
    if (sellerUser) {
      await Notification.create({
        userId: sellerUser.userId,
        message: `Your listing "${property.title}" has been APPROVED.`,
        type: 'approval',
        link: `/seller/listings`
      });

      // Send real-time socket message
      const { io } = require('../server');
      if (io) {
        io.emit(`notification-${sellerUser.userId}`, {
          message: `Your listing "${property.title}" has been APPROVED.`
        });
      }
    }

    return res.json({ message: 'Property listing approved successfully', property });
  } catch (error) {
    console.error('Approve property error:', error);
    return res.status(500).json({ message: 'Server error approving property', error: error.message });
  }
};

const rejectProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findByPk(id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    property.status = 'rejected';
    await property.save();

    // Create persistent notification for the seller
    const { Notification } = require('../models');
    const sellerUser = await Seller.findByPk(property.sellerId);
    if (sellerUser) {
      await Notification.create({
        userId: sellerUser.userId,
        message: `Your listing "${property.title}" has been REJECTED by moderation.`,
        type: 'rejection',
        link: `/seller/listings`
      });

      // Send real-time socket message
      const { io } = require('../server');
      if (io) {
        io.emit(`notification-${sellerUser.userId}`, {
          message: `Your listing "${property.title}" has been REJECTED.`
        });
      }
    }

    return res.json({ message: 'Property listing rejected successfully', property });
  } catch (error) {
    console.error('Reject property error:', error);
    return res.status(500).json({ message: 'Server error rejecting property', error: error.message });
  }
};

const getAnalytics = async (req, res) => {
  try {
    // 1. Core summary stats
    const totalBuyers = await User.count({ where: { role: 'buyer' } });
    const totalSellers = await User.count({ where: { role: 'seller' } });
    const totalProperties = await Property.count();
    const activeListings = await Property.count({ where: { status: 'approved', availability: 'available' } });

    // 2. Property types counts
    const propertyTypes = await Property.findAll({
      attributes: ['type', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['type']
    });

    const isSqlite = sequelize.options.dialect === 'sqlite';
    const dateFn = isSqlite
      ? [sequelize.fn('strftime', '%Y-%m', sequelize.col('createdAt')), 'month']
      : [sequelize.fn('date_format', sequelize.col('createdAt'), '%Y-%m'), 'month'];

    // 3. User growth stats (simplified by month or recent count)
    const userGrowth = await User.findAll({
      attributes: [
        dateFn,
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['month'],
      order: [['month', 'ASC']],
      limit: 6
    });

    // 4. Monthly listing statistics
    const monthlyListings = await Property.findAll({
      attributes: [
        dateFn,
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['month'],
      order: [['month', 'ASC']],
      limit: 6
    });

    // 5. Recent lists
    const recentProperties = await Property.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [{ model: Seller, attributes: ['name'] }]
    });

    const recentUsers = await User.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'email', 'role', 'status', 'createdAt'],
      include: [
        { model: Buyer, attributes: ['name'] },
        { model: Seller, attributes: ['name'] }
      ]
    });

    return res.json({
      summary: {
        totalBuyers,
        totalSellers,
        totalProperties,
        activeListings
      },
      charts: {
        propertyTypes,
        userGrowth,
        monthlyListings
      },
      recent: {
        recentProperties,
        recentUsers
      }
    });
  } catch (error) {
    console.error('Fetch analytics error:', error);
    return res.status(500).json({ message: 'Server error fetching analytics', error: error.message });
  }
};

module.exports = {
  getUsers,
  toggleUserStatus,
  getPendingProperties,
  approveProperty,
  rejectProperty,
  getAnalytics
};
