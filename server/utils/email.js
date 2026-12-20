const nodemailer = require("nodemailer");

const dotenv = require("dotenv");
dotenv.config();

const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});


// OTP generate for Registration and Login
const sendOTPEmail = async (email, otp, type) => {
    try {
        let subject = "";
        let message = "";

        if (type === "account_verification") {
            subject = "YDTix - Account Verification OTP";
            message = "Use this OTP to verify your YDTix account.";
        }
        else if (type === "event_booking") {
            subject = "YDTix - Event Booking OTP";
            message = "Use this OTP to verify your event booking.";
        }

        const mailOptions = {
            from: `"YDTix" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: subject,

            html: `
                <div style="font-family: Arial; padding: 20px; text-align: center;">
                    <h1 style="color: #6d4aff;">YDTix</h1>

                    <h2>OTP Verification</h2>

                    <p>${message}</p>

                    <h1 style="color: #6d4aff; letter-spacing: 8px;">
                        ${otp}
                    </h1>

                    <p style="color: red;">
                        This OTP expires in 5 minutes.
                    </p>

                    <p>Do not share your OTP with anyone.</p>

                    <hr>

                    <p>Thank you for choosing YDTix!</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        console.log(`OTP email sent to ${email} for ${type}`);

    } catch (err) {
        console.error("Error sending OTP email:", err);
    }
};



//OTP generate for Event Booking
const sendBookingEmail = async (email, booking) => {
    try {
        const mailOptions = {
            from: `"YDTix" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "YDTix - Event Booking Confirmation",

            html: `
                <div style="font-family: Arial; padding: 20px; text-align: center;">

                    <h1 style="color: #6d4aff;">YDTix</h1>

                    <h2 style="color: green;">Booking Confirmed!</h2>

                    <p>Your event booking has been successfully confirmed.</p>

                    <hr>

                    <h3>Booking Details</h3>

                    <p><b>Event Name:</b> ${booking.eventName}</p>

                    
                    <hr>

                    <p>Thank you for booking with YDTix!</p>

                    <p style="color: gray;">
                        Enjoy your event. See you there!
                    </p>

                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        console.log(`Booking confirmation email sent to ${email}`);

    } catch (err) {
        console.error("Error sending booking confirmation email:", err);
    }
};

module.exports = {
    sendOTPEmail,
    sendBookingEmail
};