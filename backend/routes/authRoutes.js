
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getMe } = require("../controllers/authController");
const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);

module.exports = router;
