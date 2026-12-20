const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middlewares/auth');
const { getAllEvents, getEventById, createEvent, updateEvent, deleteEvent } = require('../controllers/eventController');

// Get all Events
router.get('/', getAllEvents);

// Get Event by ID
router.get('/:id', getEventById);

// create Event (Admin only)
router.post('/', protect, admin, createEvent);

// update Event (Admin only)
router.put('/:id', protect, admin, updateEvent);

// delete Event (Admin only)
router.delete('/:id', protect, admin, deleteEvent);

module.exports = router;