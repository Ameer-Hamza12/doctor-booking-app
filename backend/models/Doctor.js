const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true }, // Redundant but matches requirements
    specialization: { type: String, required: true },
    availability_schedule: [{
        day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
        slots: [{
            start: String, // e.g., "09:00"
            end: String    // e.g., "12:00"
        }]
    }]
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
