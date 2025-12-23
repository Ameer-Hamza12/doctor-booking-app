const Patient = require('../models/Patient');

exports.getPatientProfile = async (req, res) => {
    try {
        const patient = await Patient.findOne({ user: req.user._id });
        if (!patient) return res.status(404).json({ message: 'Patient profile not found' });
        res.json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
