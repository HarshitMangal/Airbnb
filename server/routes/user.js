const express = require("express");
const router = express.Router();
const wrapAsync = require("../utilis/wrapasync.js");
const { isloggedin, saveRediectUrl } = require("../middleware.js");
const usersController = require("../controllers/users.js");

router.post("/signup", wrapAsync(usersController.signup));
router.post("/login", saveRediectUrl, wrapAsync(usersController.login));
router.post("/logout", usersController.logout);

router.get("/current-user", usersController.getCurrentUser);
router.get("/profile", isloggedin, wrapAsync(usersController.profile));

router.post("/listings/:id/wishlist", isloggedin, wrapAsync(usersController.toggleWishlist));
router.get("/wishlist", isloggedin, wrapAsync(usersController.wishlist));

module.exports = router;
