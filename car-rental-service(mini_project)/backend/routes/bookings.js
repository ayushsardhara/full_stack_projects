const express = require('express');
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const auth = require('../middleware/auth');

const router = express.Router();

// Create booking
router.post('/', auth, async (req, res) => {
  try {
    const { carId, startDate, endDate } = req.body;
    if (!carId || !startDate || !endDate) return res.status(400).json({ message: 'All fields required' });

    const car = await Car.findById(carId);
    if (!car) return res.status(404).json({ message: 'Car not found' });

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: 'Invalid date range' });
    }

    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const totalPrice = days * car.pricePerDay;

    const booking = await Booking.create({
      user: req.user.userId,
      car: car._id,
      startDate: start,
      endDate: end,
      totalPrice,
      status: 'confirmed'
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// List current user's bookings
router.get('/me', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.userId }).populate('car');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


