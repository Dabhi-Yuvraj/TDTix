const express = require("express");
const router = express.Router();
const { registerUser, loginUser, varifyotp } = require("../controllers/authController");

// Register route
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/verify-otp", varifyotp);

module.exports = router;