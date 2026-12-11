
const express = require("express");
const router = express.Router();

const {
  createReview,
  getListingReviews,
} = require("../controllers/reviewController");

const { protect } = require("../middleware/authMiddleware");

// Create review (authenticated users only)
router.post("/", protect, createReview);

// Get reviews for a property (public)
router.get("/:listingId", getListingReviews);

module.exports = router;
