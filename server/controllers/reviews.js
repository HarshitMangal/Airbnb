const Listing = require("../models/listning.js");
const Review = require("../models/review.js");

module.exports.createReview = async (req, res) => {
    try {
        let listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ success: false, error: "Listing not found" });
        }
        
        // Handle both nested and direct body structures
        const reviewData = req.body.review ? req.body.review : req.body;
        let newReview = new Review(reviewData);
        
        listing.review.push(newReview);
        await listing.save();
        await newReview.save();
        
        res.status(201).json({ success: true, review: newReview });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};

module.exports.destroyReview = async (req, res) => {
    try {
        const { id, reviewId } = req.params;
        await Listing.findByIdAndUpdate(id, { $pull: { review: reviewId } });
        await Review.findByIdAndDelete(reviewId);
        
        res.json({ success: true, message: "Review deleted successfully" });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};
