
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useToast } from "../context/ToastContext";

function AddProperty() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    address: "",
    city: "",
    country: "India",
    pricePerNight: "",
    propertyType: "Apartment",
    maxGuests: 1,
    bedrooms: 1,
    bathrooms: 1,
    image: "",
    amenities: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const availableAmenities = [
    "WiFi",
    "Kitchen",
    "Parking",
    "AC",
    "Pool",
    "TV",
    "Washer",
    "Workspace",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAmenityChange = (amenity) => {
    setFormData((previous) => ({
      ...previous,
      amenities: previous.amenities.includes(amenity)
        ? previous.amenities.filter((item) => item !== amenity)
        : [...previous.amenities, amenity],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.country.trim() ||
      Number(formData.pricePerNight) < 1
    ) {
      setError("Please fill in all required fields correctly.");
      showToast("Please check the required fields.", "error");
      return;
    }

    try {
      setLoading(true);

      const listingData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: {
          address: formData.address.trim(),
          city: formData.city.trim(),
          country: formData.country.trim(),
        },
        pricePerNight: Number(formData.pricePerNight),
        images: formData.image.trim() ? [formData.image.trim()] : [],
        propertyType: formData.propertyType,
        maxGuests: Number(formData.maxGuests),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        amenities: formData.amenities,
      };

      await api.post("/listings", listingData);

      showToast("Your property has been published successfully!", "success");
      navigate("/host/dashboard");
    } catch (err) {
      const message =
        err.response?.data?.message || "Could not add your property.";

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-property-page">
      <div className="add-property-container">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/host/dashboard")}
        >
          ← Back to dashboard
        </button>

        <h1>List your property</h1>
        <p>Share the details of your place with future guests.</p>

        <form onSubmit={handleSubmit} className="property-form">
          <label>Property title *</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Cozy apartment in the city"
            required
          />

          <label>Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your property..."
            rows="5"
            required
          />

          <h3>Location</h3>

          <label>Address *</label>
          <input
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Street or area"
            required
          />

          <div className="property-form-row">
            <div>
              <label>City *</label>
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="City"
                required
              />
            </div>

            <div>
              <label>Country *</label>
              <input
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <h3>Property details</h3>

          <label>Property type</label>
          <select
            name="propertyType"
            value={formData.propertyType}
            onChange={handleChange}
          >
            <option>Apartment</option>
            <option>House</option>
            <option>Villa</option>
            <option>Room</option>
            <option>Cabin</option>
            <option>Other</option>
          </select>

          <div className="property-form-row">
            <div>
              <label>Price per night (₹) *</label>
              <input
                type="number"
                name="pricePerNight"
                min="1"
                value={formData.pricePerNight}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Maximum guests</label>
              <input
                type="number"
                name="maxGuests"
                min="1"
                value={formData.maxGuests}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="property-form-row">
            <div>
              <label>Bedrooms</label>
              <input
                type="number"
                name="bedrooms"
                min="0"
                value={formData.bedrooms}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Bathrooms</label>
              <input
                type="number"
                name="bathrooms"
                min="0"
                value={formData.bathrooms}
                onChange={handleChange}
              />
            </div>
          </div>

          <h3>Property image</h3>

          <label>Image URL</label>
          <input
            type="url"
            name="image"
            value={formData.image}
            onChange={handleChange}
            placeholder="Paste an image URL"
          />

          <h3>Amenities</h3>

          <div className="amenities-options">
            {availableAmenities.map((amenity) => (
              <label key={amenity} className="amenity-option">
                <input
                  type="checkbox"
                  checked={formData.amenities.includes(amenity)}
                  onChange={() => handleAmenityChange(amenity)}
                />
                {amenity}
              </label>
            ))}
          </div>

          {error && <p className="property-form-error">{error}</p>}

          <button
            type="submit"
            className="submit-property-button"
            disabled={loading}
          >
            {loading ? "Adding property..." : "Publish property"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddProperty;
