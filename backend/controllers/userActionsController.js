const { Wishlist, Inquiry, Notification, Property, PropertyImage, Buyer, Seller } = require('../models');

// --- Wishlist Actions ---
const addToWishlist = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const buyerId = req.buyer.id;

    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const [wishlist, created] = await Wishlist.findOrCreate({
      where: { buyerId, propertyId }
    });

    if (!created) {
      return res.status(400).json({ message: 'Property is already in your wishlist' });
    }

    return res.status(201).json({ message: 'Property added to wishlist', wishlist });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    return res.status(500).json({ message: 'Server error adding to wishlist', error: error.message });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const buyerId = req.buyer.id;

    const wishlist = await Wishlist.findOne({ where: { buyerId, propertyId } });
    if (!wishlist) {
      return res.status(404).json({ message: 'Property not found in your wishlist' });
    }

    await wishlist.destroy();
    return res.json({ message: 'Property removed from wishlist' });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    return res.status(500).json({ message: 'Server error removing from wishlist', error: error.message });
  }
};

const getWishlist = async (req, res) => {
  try {
    const buyerId = req.buyer.id;
    const list = await Wishlist.findAll({
      where: { buyerId },
      include: [
        {
          model: Property,
          include: [
            { model: PropertyImage, as: 'images' },
            { model: Seller, attributes: ['name', 'phone', 'companyName'] }
          ]
        }
      ]
    });

    return res.json(list.map(w => w.Property).filter(Boolean));
  } catch (error) {
    console.error('Get wishlist error:', error);
    return res.status(500).json({ message: 'Server error fetching wishlist', error: error.message });
  }
};

// --- Inquiry Actions ---
const sendInquiry = async (req, res) => {
  try {
    const { propertyId, message, name, email, phone } = req.body;

    if (!propertyId || !message || !name || !email) {
      return res.status(400).json({ message: 'Missing required inquiry fields' });
    }

    const property = await Property.findByPk(propertyId, {
      include: [{ model: Seller }]
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const buyerId = req.user.role === 'buyer' ? req.buyer.id : null;

    const inquiry = await Inquiry.create({
      propertyId,
      buyerId,
      message,
      name,
      email,
      phone,
      status: 'pending'
    });

    // Notify the seller
    const seller = property.Seller;
    if (seller) {
      const sellerUserId = seller.userId;
      
      // Save notification to DB
      await Notification.create({
        userId: sellerUserId,
        message: `New inquiry received for "${property.title}" from ${name}.`,
        type: 'inquiry',
        link: `/seller/inquiries`
      });

      // Dispatch socket real-time event
      const { io } = require('../server');
      if (io) {
        io.emit(`notification-${sellerUserId}`, {
          message: `New inquiry for "${property.title}" from ${name}.`
        });
      }
    }

    return res.status(201).json({ message: 'Inquiry submitted successfully', inquiry });
  } catch (error) {
    console.error('Send inquiry error:', error);
    return res.status(500).json({ message: 'Server error submitting inquiry', error: error.message });
  }
};

const getSellerInquiries = async (req, res) => {
  try {
    if (req.user.role !== 'seller') {
      return res.status(403).json({ message: 'Only sellers can access received inquiries' });
    }

    const sellerId = req.seller.id;

    const inquiries = await Inquiry.findAll({
      include: [
        {
          model: Property,
          where: { sellerId },
          attributes: ['id', 'title', 'price']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json(inquiries);
  } catch (error) {
    console.error('Get seller inquiries error:', error);
    return res.status(500).json({ message: 'Server error fetching inquiries', error: error.message });
  }
};

// --- Notification Actions ---
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    return res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    return res.status(500).json({ message: 'Server error fetching notifications', error: error.message });
  }
};

const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findOne({
      where: { id, userId: req.user.id }
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.isRead = true;
    await notification.save();

    return res.json({ message: 'Notification marked as read', notification });
  } catch (error) {
    console.error('Mark read error:', error);
    return res.status(500).json({ message: 'Server error updating notification', error: error.message });
  }
};

module.exports = {
  addToWishlist,
  removeFromWishlist,
  getWishlist,
  sendInquiry,
  getSellerInquiries,
  getNotifications,
  markNotificationRead
};
