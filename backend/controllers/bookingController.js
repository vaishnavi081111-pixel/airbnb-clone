
const Booking = require("../models/Booking");
const Listing = require("../models/Listing");
const Review = require("../models/Review");
// CREATE BOOKING
const createBooking = async (req, res) => {
  try {
    const { listingId, checkIn, checkOut, guestsCount } = req.body;

    if (!listingId || !checkIn || !checkOut || !guestsCount) {
      return res.status(400).json({
        success: false,
        message: "Please provide all booking details",
      });
    }

    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    if (
      isNaN(startDate.getTime()) ||
      isNaN(endDate.getTime()) ||
      startDate >= endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking dates. Check-out must be after check-in.",
      });
    }

    if (!Number.isInteger(guestsCount) || guestsCount < 1) {
      return res.status(400).json({
        success: false,
        message: "Guest count must be a positive whole number",
      });
    }

    // FIND ACTIVE LISTING
    const listing = await Listing.findOne({
      _id: listingId,
      isActive: { $ne: false },
    });

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "This property is no longer available for booking",
      });
    }

    // PREVENT HOST FROM BOOKING OWN PROPERTY
    if (listing.host.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot book your own property",
      });
    }

    // CHECK MAXIMUM GUESTS
    if (guestsCount > listing.maxGuests) {
      return res.status(400).json({
        success: false,
        message: `Maximum allowed guests: ${listing.maxGuests}`,
      });
    }

    // CHECK OVERLAPPING BOOKINGS
    const existingBooking = await Booking.findOne({
      listing: listingId,
      status: "confirmed",
      checkIn: { $lt: endDate },
      checkOut: { $gt: startDate },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: "Property is already booked for these dates",
      });
    }

    // CALCULATE TOTAL PRICE
    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    const numberOfNights = Math.round(
      (endDate - startDate) / millisecondsPerDay
    );

    const totalPrice = numberOfNights * listing.pricePerNight;

    // CREATE BOOKING
    const booking = await Booking.create({
      listing: listing._id,
      guest: req.user._id,
      host: listing.host,
      checkIn: startDate,
      checkOut: endDate,
      guestsCount,
      totalPrice,
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    console.error("Create Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create booking",
    });
  }
};

// GET MY BOOKINGS

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      guest: req.user._id,
    })
      .populate("listing")
      .populate("host", "name email")
      .sort({ createdAt: -1 });

    // Find reviews already submitted for these bookings
    const reviews = await Review.find({
      booking: { $in: bookings.map((booking) => booking._id) },
      guest: req.user._id,
    }).select("booking");

    // Store reviewed booking IDs
    const reviewedBookingIds = new Set(
      reviews.map((review) => review.booking.toString())
    );

    // Add hasReviewed to every booking
    const updatedBookings = bookings.map((booking) => ({
      ...booking.toObject(),
      hasReviewed: reviewedBookingIds.has(booking._id.toString()),
    }));

    return res.status(200).json({
      success: true,
      count: updatedBookings.length,
      bookings: updatedBookings,
    });
  } catch (error) {
    console.error("Get My Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch bookings",
    });
  }
};


// CANCEL BOOKING
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.guest.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to cancel this booking",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled",
      });
    }

    booking.status = "cancelled";

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel booking",
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
};

// GET BOOKINGS FOR HOST
const getHostBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      host: req.user._id,
    })
      .populate("listing")
      .populate("guest", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get Host Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch host bookings",
    });
  }
};
module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
  getHostBookings,
};