const express = require('express');
const Car = require('../models/Car');
const auth = require('../middleware/auth');

const router = express.Router();

// List available cars
router.get('/', async (req, res) => {
  try {
    const cars = await Car.find({});
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get car by id
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Not found' });
    res.json(car);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create car (owner or admin)
router.post('/', auth, async (req, res) => {
  try {
    if (!['admin', 'owner'].includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    const payload = {
      make: typeof req.body.make === 'string' ? req.body.make.trim() : req.body.make,
      model: typeof req.body.model === 'string' ? req.body.model.trim() : req.body.model,
      year: req.body.year,
      pricePerDay: req.body.pricePerDay,
      location: typeof req.body.location === 'string' ? req.body.location.trim() : req.body.location,
      description: typeof req.body.description === 'string' ? req.body.description.trim() : req.body.description,
      images: Array.isArray(req.body.images) ? req.body.images : undefined,
      isAvailable: typeof req.body.isAvailable === 'boolean' ? req.body.isAvailable : undefined,
      owner: req.user.userId,
    };
    const car = await Car.create(payload);
    res.status(201).json(car);
  } catch (err) {
    res.status(400).json({ message: 'Invalid data' });
  }
});

// Update car (owner or admin)
router.put('/:id', auth, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Not found' });
    if (!(req.user.role === 'admin' || String(car.owner) === req.user.userId)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const updates = {};
    if (typeof req.body.make !== 'undefined') updates.make = typeof req.body.make === 'string' ? req.body.make.trim() : req.body.make;
    if (typeof req.body.model !== 'undefined') updates.model = typeof req.body.model === 'string' ? req.body.model.trim() : req.body.model;
    if (typeof req.body.year !== 'undefined') updates.year = req.body.year;
    if (typeof req.body.pricePerDay !== 'undefined') updates.pricePerDay = req.body.pricePerDay;
    if (typeof req.body.location !== 'undefined') updates.location = typeof req.body.location === 'string' ? req.body.location.trim() : req.body.location;
    if (typeof req.body.description !== 'undefined') updates.description = typeof req.body.description === 'string' ? req.body.description.trim() : req.body.description;
    if (typeof req.body.isAvailable !== 'undefined') updates.isAvailable = req.body.isAvailable;
    if (Array.isArray(req.body.images)) updates.images = req.body.images;

    Object.assign(car, updates);
    await car.save();
    if (!car) return res.status(404).json({ message: 'Not found' });
    res.json(car);
  } catch (err) {
    res.status(400).json({ message: 'Invalid data' });
  }
});

// Delete car (owner or admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Not found' });
    if (!(req.user.role === 'admin' || String(car.owner) === req.user.userId)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await car.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// List my cars (owner)
router.get('/mine/list', auth, async (req, res) => {
  try {
    if (!['admin', 'owner'].includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    const cars = await Car.find({ owner: req.user.userId });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


