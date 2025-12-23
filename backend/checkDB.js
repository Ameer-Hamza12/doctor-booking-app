const mongoose = require('mongoose');
const User = require('./models/User');
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');

async function checkDB() {
    try {
        await mongoose.connect('mongodb://localhost:27017/healthcare_booking');
        console.log('Connected to DB');

        const users = await User.find({}, 'name email role');
        const patients = await Patient.find({});
        const doctors = await Doctor.find({});

        console.log('\n--- USERS ---');
        console.log(users.map(u => ({ name: u.name, email: u.email, role: u.role })));

        console.log('\n--- PATIENTS ---');
        console.log(patients.map(p => ({ user: p.user, name: p.name })));

        console.log('\n--- DOCTORS ---');
        console.log(doctors.map(d => ({ user: d.user, name: d.name })));

        console.log('\nCounts:', {
            users: users.length,
            patients: patients.length,
            doctors: doctors.length
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkDB();
