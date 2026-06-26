const express = require("express");
const router = express.Router();
const wrapAsync = require("../utilis/wrapasync.js");
const { isloggedin } = require("../middleware.js");
const listingsController = require("../controllers/listings.js");
const multer  = require('multer');
const { storage } = require("../cloudconfig.js");
const upload = multer({ storage });

router.route("/")
    .get(wrapAsync(listingsController.index))
    .post(isloggedin, upload.single("image"), wrapAsync(listingsController.createListing));

// Route to fetch Mapbox token dynamically (avoids hardcoding in client commits)
router.get("/map-token", (req, res) => {
    res.json({ success: true, token: process.env.MAP_TOKEN });
});

router.route("/:id")
    .get(wrapAsync(listingsController.showListing))
    .put(isloggedin, upload.single("image"), wrapAsync(listingsController.updateListing))
    .delete(isloggedin, wrapAsync(listingsController.destroyListing));

module.exports = router;
