const User = require("../models/user.js");
const Listing = require("../models/listning.js");
const Booking = require("../models/booking.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            return res.status(400).json({ success: false, error: "Username or Email already registered" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = new User({
            username,
            email,
            password: hashedPassword
        });
        
        await newUser.save();
        
        // Sign token
        const token = jwt.sign(
            { id: newUser._id, username: newUser.username },
            process.env.JWT_SECRET || "fallbacksecret",
            { expiresIn: "7d" }
        );
        
        // Set cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });
        
        res.status(201).json({
            success: true,
            user: {
                _id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                wishlist: newUser.wishlist
            }
        });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};

module.exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, error: "Invalid username or password" });
        }
        
        // Sign token
        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET || "fallbacksecret",
            { expiresIn: "7d" }
        );
        
        // Set cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });
        
        res.json({
            success: true,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                wishlist: user.wishlist
            }
        });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};

module.exports.logout = (req, res) => {
    res.clearCookie("token");
    res.json({ success: true, message: "Logged you out successfully" });
};

module.exports.toggleWishlist = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(req.user._id);
        const index = user.wishlist.indexOf(id);
        let wishlisted = false;
        
        if (index === -1) {
            user.wishlist.push(id);
            wishlisted = true;
        } else {
            user.wishlist.splice(index, 1);
        }
        
        await user.save();
        res.json({ success: true, wishlisted, wishlist: user.wishlist });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};

module.exports.wishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate("wishlist");
        res.json({ success: true, wishlist: user.wishlist });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};

module.exports.profile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate("wishlist");
        const myListings = await Listing.find({ owner: req.user._id });
        const bookings = await Booking.find({ user: req.user._id }).populate("listing");
        res.json({
            success: true,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                wishlist: user.wishlist
            },
            myListings,
            bookings
        });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};

// Helper route to get current user info on app load (critical for React SPA)
module.exports.getCurrentUser = async (req, res) => {
    if (req.user) {
        res.json({
            success: true,
            user: {
                _id: req.user._id,
                username: req.user.username,
                email: req.user.email,
                wishlist: req.user.wishlist
            }
        });
    } else {
        res.json({ success: true, user: null });
    }
};
