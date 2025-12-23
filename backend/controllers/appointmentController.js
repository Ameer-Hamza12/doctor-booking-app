const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const User = require('../models/User');
const { startOfMinute, addHours, isBefore } = require('date-fns');
const sendEmail = require('../utils/sendEmail');

exports.bookAppointment = async (req, res) => {
    const { doctorId, patientId, appointmentDate, notes } = req.body;

    try {
        // 1. Check if doctor exists and populate user to get email
        const doctor = await Doctor.findById(doctorId).populate('user');
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        // 2. Check if patient exists
        const patient = await Patient.findById(patientId);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        // 3. Double-booking check
        const existingAppointment = await Appointment.findOne({
            doctor: doctorId,
            appointment_date: appointmentDate,
            status: { $ne: 'cancelled' }
        });

        if (existingAppointment) {
            return res.status(400).json({ message: 'Doctor is already booked for this time slot' });
        }

        const appointment = await Appointment.create({
            doctor: doctorId,
            patient: patientId,
            appointment_date: appointmentDate,
            notes,
            status: 'pending' // Initial status
        });

        // 4. Send Emails (Non-blocking)
        // Email to Patient
        sendEmail({
            email: patient.email,
            subject: 'Appointment Booking Pending',
            message: `Your appointment with Dr. ${doctor.name} on ${new Date(appointmentDate).toLocaleString()} is pending. Please complete your payment using JazzCash/EasyPaisa to confirm your slot.`
        }).catch(err => console.error('Patient email failed', err));

        // Email to Doctor
        const approvalLink = `http://localhost:5000/api/appointments/approve/${appointment._id}`;
        sendEmail({
            email: doctor.user.email,
            subject: 'New Appointment Request - ACTION REQUIRED',
            message: `You have a new appointment request from ${patient.name} for ${new Date(appointmentDate).toLocaleString()}.\n\nIf you have received the payment, click the link below to CONFIRM this appointment:\n${approvalLink}`
        }).catch(err => console.error('Doctor email failed', err));

        res.status(201).json(appointment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.approveAppointmentViaEmail = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate('doctor')
            .populate('patient');

        if (!appointment) {
            return res.send('<h1>Error</h1><p>Appointment not found.</p>');
        }

        if (appointment.status === 'confirmed') {
            return res.send('<h1>Already Confirmed</h1><p>This appointment has already been confirmed.</p>');
        }

        appointment.status = 'confirmed';
        await appointment.save();

        // Notify Patient
        sendEmail({
            email: appointment.patient.email,
            subject: 'Appointment CONFIRMED - HealthSync',
            message: `Great news! Your appointment with Dr. ${appointment.doctor.name} on ${new Date(appointment.appointment_date).toLocaleString()} has been officially CONFIRMED. We look forward to seeing you!`
        }).catch(err => console.error('Final confirmation email failed', err));

        res.send(`
            <div style="font-family: sans-serif; text-align: center; padding: 50px;">
                <h1 style="color: #059669;">Success!</h1>
                <p style="font-size: 18px;">Appointment for <strong>${appointment.patient.name}</strong> has been confirmed.</p>
                <p>A confirmation email has been sent to the patient.</p>
            </div>
        `);
    } catch (error) {
        res.status(500).send(`<h1>Error</h1><p>${error.message}</p>`);
    }
};

exports.getAppointmentDetails = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate('doctor')
            .populate('patient');
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
        res.json(appointment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

        // Handle status workflow
        const oldStatus = appointment.status;
        const { status, notes, appointment_date } = req.body;

        if (status) appointment.status = status;
        if (notes) appointment.notes = notes;
        if (appointment_date) appointment.appointment_date = appointment_date;

        const updatedAppointment = await appointment.save();

        // Trigger email on confirmation (Non-blocking)
        if (oldStatus !== 'confirmed' && status === 'confirmed') {
            (async () => {
                const patient = await Patient.findById(appointment.patient);
                const doctor = await Doctor.findById(appointment.doctor);
                sendEmail({
                    email: patient.email,
                    subject: 'Appointment Confirmed',
                    message: `Your appointment with Dr. ${doctor.name} is confirmed for ${new Date(appointment.appointment_date).toLocaleString()}`
                }).catch(err => console.error('Confirmation email failed', err));
            })();
        }

        res.json(updatedAppointment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

        // 24-hour cancellation rule
        const now = new Date();
        const appointmentTime = new Date(appointment.appointment_date);
        const hoursDifference = (appointmentTime - now) / (1000 * 60 * 60);

        if (hoursDifference < 24) {
            return res.status(400).json({ message: 'Appointments can only be cancelled at least 24 hours before scheduled time' });
        }

        appointment.status = 'cancelled';
        await appointment.save();

        res.json({ message: 'Appointment cancelled successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getPatientHistory = async (req, res) => {
    try {
        const appointments = await Appointment.find({ patient: req.params.id })
            .populate('doctor')
            .sort('-appointment_date');
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getDoctorAppointments = async (req, res) => {
    try {
        // Find the doctor profile associated with the user
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor profile not found' });
        }

        const appointments = await Appointment.find({ doctor: doctor._id })
            .populate('patient')
            .sort('-appointment_date');
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
