const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Buyer = sequelize.define('Buyer', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    preferences: {
      type: DataTypes.TEXT, // JSON string of property types they prefer (e.g. ["Apartment", "House"])
      allowNull: true
    },
    budgetMin: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      defaultValue: 0
    },
    budgetMax: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      defaultValue: 100000000
    },
    locationInterests: {
      type: DataTypes.TEXT, // JSON string of cities/states of interest
      allowNull: true
    }
  });

  return Buyer;
};
