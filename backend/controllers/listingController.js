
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
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Listing created successfully",
      listing,
    });
  } catch (error) {
    console.error("Create Listing Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create listing",
    });
  }
};

// GET ALL ACTIVE LISTINGS
const getAllListings = async (req, res) => {
  try {
    const listings = await Listing.find({
      isActive: { $ne: false },
    })
      .populate("host", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get Listings Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch listings",
    });
  }
};

// GET SINGLE ACTIVE LISTING
const getSingleListing = async (req, res) => {
  try {
    const listing = await Listing.findOne({
      _id: req.params.id,
      isActive: { $ne: false },
    }).populate("host", "name email");

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found or no longer available",
      });
    }

    return res.status(200).json({
      success: true,
      listing,
    });
  } catch (error) {
    console.error("Get Single Listing Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch listing",
    });
  }
};

// UPDATE LISTING
const updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing || listing.isActive === false) {
      return res.status(404).json({
        success: false,
        message: "Listing not found or inactive",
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

    return res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      listing,
    });
  } catch (error) {
    console.error("Update Listing Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update listing",
    });
  }
};

// GET MY ACTIVE LISTINGS
const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({
      host: req.user._id,
      isActive: { $ne: false },
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get My Listings Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your listings",
    });
  }
};

// GET MY INACTIVE LISTINGS
const getMyInactiveListings = async (req, res) => {
  try {
    const listings = await Listing.find({
      host: req.user._id,
      isActive: false,
    }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get Inactive Listings Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch inactive listings",
    });
  }
};

// SOFT DELETE LISTING
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing || listing.isActive === false) {
      return res.status(404).json({
        success: false,
        message: "Listing not found or already inactive",
      });
    }

    if (listing.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this listing",
      });
    }

    listing.isActive = false;
    await listing.save();

    return res.status(200).json({
      success: true,
      message: "Property deactivated successfully. Booking history is preserved.",
    });
  } catch (error) {
    console.error("Soft Delete Listing Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to deactivate listing",
    });
  }
};

// RESTORE LISTING
const restoreListing = async (req, res) => {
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
        message: "You are not allowed to restore this listing",
      });
    }

    if (listing.isActive !== false) {
      return res.status(400).json({
        success: false,
        message: "This property is already active",
      });
    }

    listing.isActive = true;
    await listing.save();

    return res.status(200).json({
      success: true,
      message: "Property restored successfully",
      listing,
    });
  } catch (error) {
    console.error("Restore Listing Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to restore listing",
    });
  }
};

module.exports = {
  createListing,
  getAllListings,
  getMyListings,
  getMyInactiveListings,
  getSingleListing,
  updateListing,
  deleteListing,
  restoreListing,
};
