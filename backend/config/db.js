const { Sequelize } = require("sequelize");
const mysql = require("mysql2/promise");
const path = require("path");

// Load .env file
require("dotenv").config({
  path: path.join(__dirname, "..", ".env"),
});

console.log("=================================");
console.log("DB_HOST :", process.env.DB_HOST);
console.log("DB_PORT :", process.env.DB_PORT);
console.log("DB_USER :", process.env.DB_USER);
console.log("DB_PASS :", process.env.DB_PASS ? "Loaded" : "Not Loaded");
console.log("DB_NAME :", process.env.DB_NAME);
console.log("=================================");

let sequelizeInstance = null;

const connectDB = async () => {
  if (sequelizeInstance) return sequelizeInstance;

  try {
    // Create database if it doesn't exist
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
    });

    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`
    );

    await connection.end();

    // Connect Sequelize
    sequelizeInstance = new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASS,
      {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 3306,
        dialect: "mysql",
        logging: false,
      }
    );

    await sequelizeInstance.authenticate();

    console.log("✅ MySQL Database connected successfully.");

    return sequelizeInstance;
  } catch (error) {
    console.error("❌ MySQL Connection Failed");
    console.error(error);
    process.exit(1);
  }
};

const getSequelize = () => sequelizeInstance;

module.exports = {
  connectDB,
  getSequelize,
};