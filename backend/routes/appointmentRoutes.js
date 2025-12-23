const express = require('express');
const router = express.Router();
const {
    bookAppointment,
    getAppointmentDetails,
    updateAppointment,
    cancelAppointment,
    getPatientHistory,
    getDoctorAppointments,
    approveAppointmentViaEmail
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, bookAppointment);
router.get('/doctor', protect, authorize('doctor'), getDoctorAppointments);
router.get('/approve/:id', approveAppointmentViaEmail);
router.get('/:id', protect, getAppointmentDetails);
router.put('/:id', protect, updateAppointment);
router.delete('/:id', protect, cancelAppointment);

module.exports = router;
