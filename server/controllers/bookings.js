const Listing = require("../models/listning.js");
const Booking = require("../models/booking.js");

module.exports.createBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const listing = await Listing.findById(id);
        if (!listing) {
            return res.status(404).json({ success: false, error: "Listing not found" });
        }
        
        const bookingData = req.body.booking ? req.body.booking : req.body;
        let { startDate, endDate, guests } = bookingData;
        
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({ success: false, error: "Please select valid check-in and check-out dates" });
        }
        
        if (end <= start) {
            return res.status(400).json({ success: false, error: "Check-out date must be after check-in date" });
        }
        
        // Calculate number of nights
        const timeDiff = Math.abs(end.getTime() - start.getTime());
        const nights = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        const totalPrice = listing.price * nights;
        
        const newBooking = new Booking({
            listing: id,
            user: req.user._id,
            startDate: start,
            endDate: end,
            totalPrice,
            guests: guests || 1
        });
        
        await newBooking.save();
        res.status(201).json({ success: true, booking: newBooking });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};

module.exports.index = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id }).populate("listing");
        res.json({ success: true, bookings });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};
