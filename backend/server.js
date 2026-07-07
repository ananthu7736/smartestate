const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { connectDB } = require('./config/db');

require('dotenv').config();

const app = express();
const server = http.createServer(app);

// CORS configuration
app.use(cors({
  origin: '*', // For development, allow any origin. Can be tightened for production.
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded property images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Socket.io Setup
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log('Socket client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Socket client disconnected:', socket.id);
  });
});

// Export io so controllers can emit real-time events
module.exports = { io };

// Connect Database and load routes
const startServer = async () => {
  try {
    const sequelizeInstance = await connectDB();
    
    // Import models and seed admin
    const models = require('./models');
    
    // Sync Database
    await sequelizeInstance.sync({ alter: true });
    console.log('Database synchronized successfully.');
    
    // Seed default admin
    const { seedAdmin } = require('./controllers/authController');
    await seedAdmin();

    // Import Routers
    const authRoutes = require('./routes/authRoutes');
    const propertyRoutes = require('./routes/propertyRoutes');
    const adminRoutes = require('./routes/adminRoutes');
    const userActionsRoutes = require('./routes/userActionsRoutes');

    // Route Bindings
    app.use('/api/auth', authRoutes);
    app.use('/api/properties', propertyRoutes);
    app.use('/api/admin', adminRoutes);
    app.use('/api/user-actions', userActionsRoutes);

    // Health check endpoint
    app.get('/api/health', (req, res) => {
      res.json({ status: 'OK', message: 'Smart Real Estate API is running' });
    });

    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

  } catch (error) {
    console.error('Critical database initialization error:', error.message);
    process.exit(1);
  }
};

startServer();
