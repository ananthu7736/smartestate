const { getSequelize } = require('../config/db');
const sequelize = getSequelize();

// Import model definitions
const User = require('./User')(sequelize);
const Buyer = require('./Buyer')(sequelize);
const Seller = require('./Seller')(sequelize);
const Admin = require('./Admin')(sequelize);
const Property = require('./Property')(sequelize);
const PropertyImage = require('./PropertyImage')(sequelize);
const Wishlist = require('./Wishlist')(sequelize);
const Notification = require('./Notification')(sequelize);
const Inquiry = require('./Inquiry')(sequelize);
const Recommendation = require('./Recommendation')(sequelize);

// Core Associations
User.hasOne(Buyer, { foreignKey: 'userId', onDelete: 'CASCADE' });
Buyer.belongsTo(User, { foreignKey: 'userId' });

User.hasOne(Seller, { foreignKey: 'userId', onDelete: 'CASCADE' });
Seller.belongsTo(User, { foreignKey: 'userId' });

User.hasOne(Admin, { foreignKey: 'userId', onDelete: 'CASCADE' });
Admin.belongsTo(User, { foreignKey: 'userId' });

// Seller <-> Property
Seller.hasMany(Property, { foreignKey: 'sellerId', onDelete: 'CASCADE' });
Property.belongsTo(Seller, { foreignKey: 'sellerId' });

// Property <-> PropertyImage
Property.hasMany(PropertyImage, { foreignKey: 'propertyId', as: 'images', onDelete: 'CASCADE' });
PropertyImage.belongsTo(Property, { foreignKey: 'propertyId' });

// Wishlist
Buyer.belongsToMany(Property, { through: Wishlist, foreignKey: 'buyerId' });
Property.belongsToMany(Buyer, { through: Wishlist, foreignKey: 'propertyId' });

Buyer.hasMany(Wishlist, { foreignKey: 'buyerId', onDelete: 'CASCADE' });
Wishlist.belongsTo(Buyer, { foreignKey: 'buyerId' });

Property.hasMany(Wishlist, { foreignKey: 'propertyId', onDelete: 'CASCADE' });
Wishlist.belongsTo(Property, { foreignKey: 'propertyId' });

// Notifications
User.hasMany(Notification, { foreignKey: 'userId', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId' });

// Inquiries
Property.hasMany(Inquiry, { foreignKey: 'propertyId', onDelete: 'CASCADE' });
Inquiry.belongsTo(Property, { foreignKey: 'propertyId' });

Buyer.hasMany(Inquiry, { foreignKey: 'buyerId', onDelete: 'CASCADE' });
Inquiry.belongsTo(Buyer, { foreignKey: 'buyerId' });

// Recommendations
Buyer.hasMany(Recommendation, { foreignKey: 'buyerId', onDelete: 'CASCADE' });
Recommendation.belongsTo(Buyer, { foreignKey: 'buyerId' });

Property.hasMany(Recommendation, { foreignKey: 'propertyId', onDelete: 'CASCADE' });
Recommendation.belongsTo(Property, { foreignKey: 'propertyId' });

module.exports = {
  sequelize,
  User,
  Buyer,
  Seller,
  Admin,
  Property,
  PropertyImage,
  Wishlist,
  Notification,
  Inquiry,
  Recommendation
};
