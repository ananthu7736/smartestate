const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PropertyImage = sequelize.define('PropertyImage', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: false
    }
  });

  return PropertyImage;
};
