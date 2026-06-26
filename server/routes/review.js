const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utilis/wrapasync.js");
const { isloggedin } = require("../middleware.js");
const reviewsController = require("../controllers/reviews.js");

router.post("/", isloggedin, wrapAsync(reviewsController.createReview));
router.delete("/:reviewId", isloggedin, wrapAsync(reviewsController.destroyReview));

module.exports = router;
