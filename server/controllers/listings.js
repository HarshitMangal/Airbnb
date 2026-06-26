const Listing = require("../models/listning.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
    let { category, search } = req.query;
    let query = {};
    if (category) {
        query.category = category;
    }
    if (search) {
        query.$or = [
            { location: { $regex: search, $options: "i" } },
            { country: { $regex: search, $options: "i" } },
            { title: { $regex: search, $options: "i" } }
        ];
    }
    const allListings = await Listing.find(query);
    res.json({ success: true, listings: allListings });
};

module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id).populate("review").populate("owner");
    if (!listing) {
        return res.status(404).json({ success: false, error: "Listing not found" });
    }
    res.json({ success: true, listing });
};

module.exports.createListing = async (req, res) => {
    try {
        let response = await geocodingClient.forwardGeocode({
            query: req.body.location || req.body.listing.location,
            limit: 1,
        }).send();
        
        let url = req.file ? req.file.path : "https://images.unsplash.com/photo-1507525428034-b723cf961d3e";
        let filename = req.file ? req.file.filename : "listingimage";
        
        // Handle both raw body and nested body format
        const listingData = req.body.listing ? req.body.listing : req.body;
        const newListing = new Listing(listingData);
        newListing.owner = req.user._id;
        newListing.image = { url, filename };
        newListing.geometry = response.body.features[0] ? response.body.features[0].geometry : { type: "Point", coordinates: [77.209, 28.613] };

        let savedlisting = await newListing.save();
        res.status(201).json({ success: true, listing: savedlisting });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};

module.exports.updateListing = async (req, res) => {
    try {
        const { id } = req.params;
        const listingData = req.body.listing ? req.body.listing : req.body;
        
        if (req.file) {
            listingData.image = {
                url: req.file.path,
                filename: req.file.filename
            };
        }
        
        const updatedListing = await Listing.findByIdAndUpdate(id, { ...listingData }, { new: true });
        res.json({ success: true, listing: updatedListing });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};

module.exports.destroyListing = async (req, res) => {
    try {
        const { id } = req.params;
        await Listing.findByIdAndDelete(id);
        res.json({ success: true, message: "Listing deleted successfully" });
    } catch (e) {
        res.status(400).json({ success: false, error: e.message });
    }
};
