const express = require('express');
const router = express.Router();
const { getAvailableDoctors, getDoctorById } = require('../controllers/doctorController');

router.get('/available', getAvailableDoctors);
router.get('/:id', getDoctorById);

module.exports = router;
