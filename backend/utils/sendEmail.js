const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // 1) Create a transporter
    // We'll use Gmail SMTP which is more common for App Passwords
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS, // This is where the Google App Password goes
        },
    });

    // 2) Define the email options
    const mailOptions = {
        from: `HealthSync <${process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
    };

    // 3) Actually send the email
    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`[EMAIL SUCCESS]: Sent to ${options.email} - ID: ${info.messageId}`);
    } catch (error) {
        console.error(`[EMAIL ERROR]: Failed to send to ${options.email}`);
        console.error(`Reason: ${error.message}`);

        if (error.message.includes('Invalid login')) {
            console.error('TIP: Your Google App Password might be incorrect or 2-Step Verification is not enabled.');
        }
    }
};

module.exports = sendEmail;
