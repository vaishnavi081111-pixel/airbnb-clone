
const Review = require("../models/Review");
const Booking = require("../models/Booking");

// CREATE REVIEW
const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    // Validate required fields
    if (!bookingId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: "Booking, rating and comment are required",
      });
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (typeof comment !== "string" || comment.trim().length < 5 || comment.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment must contain 5 to 1000 characters",
      });
    }

    // Find booking
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Check booking ownership
    if (booking.guest.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only review your own bookings",
      });
    }

    // Check booking status
    if (booking.status !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Cancelled bookings cannot be reviewed",
      });
    }

    // Check whether checkout has passed
    if (new Date() < booking.checkOut) {
      return res.status(400).json({
        success: false,
        message: "You can review this property after checkout",
      });
    }

    // Check duplicate review
    const existingReview = await Review.findOne({
      booking: bookingId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this booking",
      });
    }

    // Create review
    const review = await Review.create({
      listing: booking.listing,
      booking: booking._id,
      guest: booking.guest,
      host: booking.host,
      rating: Number(rating),
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review,
    });
  } catch (error) {
    // Handle duplicate booking review index
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this booking",
      });
    }

    console.error("Create Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while submitting review",
    });
  }
};

// GET REVIEWS FOR A PROPERTY
const getListingReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      listing: req.params.listingId,
    })
      .populate("guest", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching reviews",
    });
  }
};

module.exports = {
  createReview,
  getListingReviews,
};
