const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');

// GET all donations
router.get('/', async (req, res) => {
  try {
    const donations = await Donation.find().sort({ date: -1 });
    res.json(donations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET total donations amount
router.get('/total', async (req, res) => {
  try {
    const result = await Donation.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);
    
    const total = result.length > 0 ? result[0].totalAmount : 0;
    res.json({ totalAmount: total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST new donation
router.post('/', async (req, res) => {
  try {
    const donation = new Donation({
      name: req.body.name,
      amount: req.body.amount,
      message: req.body.message
    });

    const newDonation = await donation.save();
    res.status(201).json(newDonation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;