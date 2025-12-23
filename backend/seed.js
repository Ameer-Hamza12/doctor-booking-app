require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const connectDB = require('./config/db');

const doctors = [
    {
        name: 'Dr. John Smith',
        email: 'john@example.com',
        password: 'password123',
        specialization: 'Cardiology',
        availability_schedule: [
            { day: 'Monday', slots: [{ start: '09:00', end: '17:00' }] },
            { day: 'Wednesday', slots: [{ start: '09:00', end: '17:00' }] }
        ]
    },
    {
        name: 'Dr. Sarah Wilson',
        email: 'sarah@example.com',
        password: 'password123',
        specialization: 'Pediatrics',
        availability_schedule: [
            { day: 'Tuesday', slots: [{ start: '10:00', end: '18:00' }] },
            { day: 'Thursday', slots: [{ start: '10:00', end: '18:00' }] }
        ]
    },
    {
        name: 'Dr. Michael Chen',
        email: 'michael@example.com',
        password: 'password123',
        specialization: 'Dermatology',
        availability_schedule: [
            { day: 'Friday', slots: [{ start: '08:00', end: '16:00' }] }
        ]
    }
];

const seedData = async () => {
    try {
        await connectDB();

        await User.deleteMany({ role: 'doctor' });
        await Doctor.deleteMany();

        for (const doc of doctors) {
            const user = await User.create({
                name: doc.name,
                email: doc.email,
                password: doc.password,
                role: 'doctor'
            });

            await Doctor.create({
                user: user._id,
                name: doc.name,
                specialization: doc.specialization,
                availability_schedule: doc.availability_schedule
            });
        }

        console.log('Data Seeded!');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();
