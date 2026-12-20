const Booking = require('../models/Booking.js');
const Event = require('../models/Event.js');
const OTP = require('../models/OTP.js');
const { sendOTPEmail, sendBookingEmail } = require('../utils/email.js');


const generateOTP = () => {
    const otp = Math.floor(100000 + Math.random() * 900000); // Generate a 6-digit OTP
    return otp.toString();
}

const sendBookingOTP = async (req, res) => {
    const otp = generateOTP();
    await OTP.findOneAndDelete({ email: req.user.email, action: 'event_booking' });
    await OTP.create({ email: req.user.email, otp, action: 'event_booking' });
    await sendOTPEmail(req.user.email, otp, 'event_booking');
    res.json({ message: 'OTP sent to your email for event booking.' });
};

const bookEvent = async (req, res) => {
    const { eventId, numberOfTickets } = req.body;
    const otpRecord = await OTP.findOne({ email: req.user.email, action: 'event_booking' });
    if (!otpRecord) {
        return res.status(400).json({ message: 'No OTP found. Please request a new OTP.' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
        return res.status(404).json({ message: 'Event not found' });
    }

    if (event.totalSeats <= 0) {
        return res.status(400).json({ message: 'No seats available for this event.' });
    }
    const existingBooking = await Booking.findOne({ user: req.user._id, event: eventId });
    if (existingBooking) {
        return res.status(400).json({ message: 'You have already booked this event.' });
    }

    const booking = await Booking.create({
        userId: req.user._id,
        eventId,
        status: 'pending',
        paymentStatus: 'not_paid',
        amount: event.ticketPrice
    });

    await OTP.deleteMany({ email: req.user.email, action: 'event_booking' });
    res.status(201).json({ message: 'Booking created successfully.', booking });
};

const confirmBooking = async (req, res) => {
    const paymentStatus = req.body.paymentStatus;
    if (!['paid', 'not_paid'].includes(paymentStatus)) {
        return res.status(400).json({ message: 'Invalid payment status. Must be "paid" or "not_paid".' });
    }

    const booking = await Booking.findById(req.params.id).populate('eventId');
    if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
    }

    if(booking.status === 'confirmed') {
        return res.status(400).json({ message: 'Booking is already confirmed.' });
    }

    const event = await Event.findById(booking.eventId._id);
    if (event.totalSeats <= 0) {
        return res.status(400).json({ message: 'No available seats.' });
    }

    booking.status = 'confirmed';
    if(paymentStatus){
        booking.paymentStatus = paymentStatus;
    }
    await booking.save();

    event.totalSeats -= 1;
    await event.save();

    // admin can send email to user after booking is confirmed
    await sendBookingEmail(req.user.email, event.title, booking.id);
    res.status(200).json({ message: 'Booking confirmed successfully.', booking });
};

const getMyBookings = async (req, res) => {
    const bookings = await Booking.find({ userId: req.user._id }).populate('eventId');
    res.status(200).json(bookings);
};

const cancelBooking = async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You are not authorized to cancel this booking.' });
    }

    booking.status = 'cancelled';
    await booking.save();

    if (booking.status === 'confirmed') {
        const event = await Event.findById(booking.eventId._id);
        event.totalSeats += 1;
        await event.save();
    }

    await booking.deleteOne();
    res.status(200).json({ message: 'Booking cancelled successfully.' });
};

module.exports = {
    bookEvent,
    sendBookingOTP,
    getMyBookings,
    confirmBooking,
    cancelBooking
};