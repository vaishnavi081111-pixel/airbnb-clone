
const express = require("express");
const { hostOnly } = require("../middleware/hostMiddleware");
const router = express.Router();

const {
  createListing,
  getAllListings,
  getSingleListing,
  updateListing,
  deleteListing,
} = require("../controllers/listingController");

const { protect } = require("../middleware/authMiddleware");

// PUBLIC ROUTES
router.get("/", getAllListings);
router.get("/:id", getSingleListing);

// PROTECTED ROUTES
router.post("/", protect, hostOnly, createListing);
router.put("/:id", protect, hostOnly, updateListing);
router.delete("/:id", protect, hostOnly, deleteListing);

module.exports = router;
