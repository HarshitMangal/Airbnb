const jwt = require("jsonwebtoken");
const User = require("./models/user.js");

module.exports.isloggedin = async (req, res, next) => {
    const token = req.cookies ? req.cookies.token : null;
    if (!token) {
        return res.status(401).json({ success: false, error: "You must be signed in first" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallbacksecret");
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({ success: false, error: "User not found or session invalid" });
        }
        req.user = user;
        next();
    } catch (err) {
        res.clearCookie("token");
        return res.status(401).json({ success: false, error: "Session expired, please sign in again" });
    }
};

module.exports.saveRediectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};