const Doctor = require('../models/Doctor');

exports.getAvailableDoctors = async (req, res) => {
    const { specialization, name, day } = req.query;
    const query = {};

    if (specialization) {
        query.specialization = { $regex: specialization, $options: 'i' };
    }

    if (name) {
        query.name = { $regex: name, $options: 'i' };
    }

    if (day) {
        query['availability_schedule.day'] = day;
    }

    try {
        const doctors = await Doctor.find(query);
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (doctor) {
            res.json(doctor);
        } else {
            res.status(404).json({ message: 'Doctor not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
