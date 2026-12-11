
const express = require("express");
const { hostOnly } = require("../middleware/hostMiddleware");
const router = express.Router();

const {
  createListing,
  getAllListings,
  getMyListings,
  getMyInactiveListings,
  getSingleListing,
  updateListing,
  deleteListing,
  restoreListing,
} = require("../controllers/listingController");

const { protect } = require("../middleware/authMiddleware");

// PUBLIC ROUTES
router.get("/", getAllListings);

// PROTECTED HOST ROUTES
router.get("/my-listings", protect, hostOnly, getMyListings);

router.get(
  "/my-inactive-listings",
  protect,
  hostOnly,
  getMyInactiveListings
);

router.post("/", protect, hostOnly, createListing);
router.patch("/:id/restore", protect, hostOnly, restoreListing);
router.put("/:id", protect, hostOnly, updateListing);
router.delete("/:id", protect, hostOnly, deleteListing);

// SINGLE LISTING ROUTE - KEEP LAST
router.get("/:id", getSingleListing);

module.exports = router;
