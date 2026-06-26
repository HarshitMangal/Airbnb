const express = require("express");
const router = express.Router();
const wrapAsync = require("../utilis/wrapasync.js");
const { isloggedin } = require("../middleware.js");
const messagesController = require("../controllers/messages.js");

// Get all chat threads for the logged-in user
router.get("/chats", isloggedin, wrapAsync(messagesController.getChats));

// Get chat messages between current user and other user for a specific listing
router.get("/messages/:listingId/:otherUserId", isloggedin, wrapAsync(messagesController.getMessages));

module.exports = router;
