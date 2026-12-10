
const Listing = require("../models/Listing");

// CREATE LISTING
const createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      pricePerNight,
      images,
      propertyType,
      maxGuests,
      bedrooms,
      bathrooms,
      amenities,
    } = req.body;

    if (
      !title ||
      !description ||
      !location?.address ||
      !location?.city ||
      !location?.country ||
      pricePerNight == null ||
      maxGuests == null
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required listing details",
      });
    }

    const listing = await Listing.create({
      title,
      description,
      location,
      pricePerNight,
      images,
      propertyType,
      maxGuests,
      bedrooms,
      bathrooms,
      amenities,
      host: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Listing created successfully",
      listing,
    });
  } catch (error) {
    console.error("Create Listing Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create listing",
    });
  }
};

// GET ALL LISTINGS
const getAllListings = async (req, res) => {
  try {
    const listings = await Listing.find()
      .populate("host", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get Listings Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch listings",
    });
  }
};

// GET SINGLE LISTING
const getSingleListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate("host", "name email");

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    res.status(200).json({
      success: true,
      listing,
    });
  } catch (error) {
    console.error("Get Single Listing Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch listing",
    });
  }
};

// UPDATE LISTING
const updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    if (listing.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this listing",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "location",
      "pricePerNight",
      "images",
      "propertyType",
      "maxGuests",
      "bedrooms",
      "bathrooms",
      "amenities",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        listing[field] = req.body[field];
      }
    });

    await listing.save();

    res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      listing,
    });
  } catch (error) {
    console.error("Update Listing Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update listing",
    });
  }
};

// DELETE LISTING
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    if (listing.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this listing",
      });
    }

    await listing.deleteOne();

    res.status(200).json({
      success: true,
      message: "Listing deleted successfully",
    });
  } catch (error) {
    console.error("Delete Listing Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete listing",
    });
  }
};

module.exports = {
  createListing,
  getAllListings,
  getSingleListing,
  updateListing,
  deleteListing,
};

// GET MY LISTINGS (LOGGED-IN HOST)
const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({
      host: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get My Listings Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch your listings",
    });
  }
};

module.exports = {
  createListing,
  getAllListings,
  getMyListings,
  getSingleListing,
  updateListing,
  deleteListing,
};
