const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const sequelize = require('./database');
const User = require('./models/User');
const Store = require('./models/Store');
const Rating = require('./models/Rating');

const app = express();

// Basic middleware
app.use(cors());
app.use(express.json());

// Simple auth middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Check admin role
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Register route
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, address } = req.body;
    
    // Basic validation
    if (!name || name.length < 20 || name.length > 60) {
      return res.status(400).json({ message: 'Name must be 20-60 characters' });
    }
    
    if (!password || !/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/.test(password)) {
      return res.status(400).json({ message: 'Password must be 8-16 chars with uppercase and special char' });
    }

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await User.create({ name, email, password, address });
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role }, 
      process.env.JWT_SECRET
    );

    res.json({
      message: 'User created successfully',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login route
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role }, 
      process.env.JWT_SECRET
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, address: user.address }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all stores
app.get('/api/stores', async (req, res) => {
  try {
    const stores = await Store.findAll({
      include: [{
        model: User,
        attributes: ['name']
      }]
    });
    res.json(stores);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create store (admin only)
app.post('/api/stores', auth, adminOnly, async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;
    
    if (!name || name.length < 20 || name.length > 60) {
      return res.status(400).json({ message: 'Store name must be 20-60 characters' });
    }

    const store = await Store.create({ name, email, address, ownerId });
    res.json({ message: 'Store created', store });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit rating
app.post('/api/ratings', auth, async (req, res) => {
  try {
    const { storeId, rating } = req.body;
    const userId = req.user.id;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be 1-5' });
    }

    // Check if user already rated
    let existingRating = await Rating.findOne({ where: { userId, storeId } });
    
    if (existingRating) {
      existingRating.rating = rating;
      await existingRating.save();
      var message = 'Rating updated';
    } else {
      await Rating.create({ userId, storeId, rating });
      var message = 'Rating submitted';
    }

    // Update store average rating
    const ratings = await Rating.findAll({ where: { storeId } });
    const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
    
    await Store.update({ rating: avgRating }, { where: { id: storeId } });

    res.json({ message });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get users (admin only)
app.get('/api/users', auth, adminOnly, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt']
    });
    res.json(users);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create user (admin only)
app.post('/api/users', auth, adminOnly, async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    
    if (!name || name.length < 20 || name.length > 60) {
      return res.status(400).json({ message: 'Name must be 20-60 characters' });
    }

    const user = await User.create({ name, email, password, address, role });
    res.json({ message: 'User created', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Dashboard stats (admin only)
app.get('/api/dashboard', auth, adminOnly, async (req, res) => {
  try {
    const userCount = await User.count();
    const storeCount = await Store.count();
    const ratingCount = await Rating.count();

    res.json({
      users: userCount,
      stores: storeCount,
      ratings: ratingCount
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update password
app.put('/api/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is wrong' });
    }

    user.password = newPassword;
    await user.save();
    
    res.json({ message: 'Password updated' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Define relationships
User.hasMany(Store, { foreignKey: 'ownerId' });
Store.belongsTo(User, { foreignKey: 'ownerId' });
User.hasMany(Rating, { foreignKey: 'userId' });
Rating.belongsTo(User, { foreignKey: 'userId' });
Store.hasMany(Rating, { foreignKey: 'storeId' });
Rating.belongsTo(Store, { foreignKey: 'storeId' });

// Start server
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected');
    
    await sequelize.sync();
    console.log('Database synced');

    // Create admin user if not exists
    const adminExists = await User.findOne({ where: { role: 'admin' } });
    if (!adminExists) {
      await User.create({
        name: 'Admin User Account For System',
        email: 'admin@admin.com',
        password: 'Admin@123',
        address: '123 Admin Street, Admin City',
        role: 'admin'
      });
      console.log('Admin user created: admin@admin.com / Admin@123');
    }

    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });
  } catch (error) {
    console.log('Error starting server:', error);
  }
};

startServer();
