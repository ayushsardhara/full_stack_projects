const express = require('express');
const bcrypt = require('bcryptjs');
const Car = require('../models/Car');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Create admin user - only run once
router.post('/admin', async (req, res) => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'ayushsardhara@gmail.com' });
    if (existingAdmin) {
      return res.status(409).json({ message: 'Admin user already exists' });
    }

    const passwordHash = await bcrypt.hash('ayush', 10);
    const adminUser = await User.create({
      name: 'Ayush Sardhara',
      email: 'ayushsardhara@gmail.com',
      passwordHash: passwordHash,
      role: 'admin'
    });

    res.status(201).json({ 
      message: 'Admin user created successfully',
      user: { id: adminUser._id, name: adminUser.name, email: adminUser.email, role: adminUser.role }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/cars', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    const owner = await User.findOne({ role: 'owner' });
    const ownerId = owner ? owner._id : req.user.userId;

    const samples = [
      { make: 'Toyota', model: 'Corolla', year: 2021, pricePerDay: 45 },
      { make: 'Honda', model: 'Civic', year: 2020, pricePerDay: 48 },
      { make: 'Tesla', model: 'Model 3', year: 2022, pricePerDay: 120 },
    ].map((c) => ({ ...c, owner: ownerId }));

    await Car.insertMany(samples);
    res.json({ inserted: samples.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


