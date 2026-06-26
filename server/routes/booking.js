const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utilis/wrapasync.js");
const { isloggedin } = require("../middleware.js");
const bookingsController = require("../controllers/bookings.js");

router.get("/bookings", isloggedin, wrapAsync(bookingsController.index));
router.post("/listings/:id/bookings", isloggedin, wrapAsync(bookingsController.createBooking));

module.exports = router;
