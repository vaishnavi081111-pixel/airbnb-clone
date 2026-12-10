
const express = require("express");
const { hostOnly } = require("../middleware/hostMiddleware");
const router = express.Router();

const {
  createListing,
  getAllListings,
  getMyListings,
  getSingleListing,
  updateListing,
  deleteListing,
} = require("../controllers/listingController");

const { protect } = require("../middleware/authMiddleware");

// PUBLIC ROUTES
router.get("/", getAllListings);

// PROTECTED ROUTES
router.get("/my-listings", protect, hostOnly, getMyListings);

// SINGLE LISTING ROUTE
router.get("/:id", getSingleListing);

router.post("/", protect, hostOnly, createListing);
router.put("/:id", protect, hostOnly, updateListing);
router.delete("/:id", protect, hostOnly, deleteListing);

module.exports = router;
