
const express = require("express");

const router = express.Router();

const {
  createBooking,
  getMyBookings,
  cancelBooking,
  getHostBookings,
} = require("../controllers/bookingController");

const { protect } = require("../middleware/authMiddleware");
const { hostOnly } = require("../middleware/hostMiddleware");

// All booking routes require login
router.post("/", protect, createBooking);

router.get("/my-bookings", protect, getMyBookings);

// HOST ROUTE
router.get("/host-bookings", protect, hostOnly, getHostBookings);

router.put("/:id/cancel", protect, cancelBooking);

module.exports = router;
