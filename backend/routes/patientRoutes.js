const express = require('express');
const router = express.Router();
const { getPatientHistory } = require('../controllers/appointmentController');
const { getPatientProfile } = require('../controllers/patientController');
const { protect } = require('../middleware/auth');

router.get('/profile', protect, getPatientProfile);
router.get('/:id/appointments', protect, getPatientHistory);

module.exports = router;
