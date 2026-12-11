
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Users,
  BedDouble,
  Bath,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import PropertyMap from "../components/PropertyMap";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guestsCount, setGuestsCount] = useState(1);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");

  // REVIEW STATES
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  // FETCH PROPERTY
  useEffect(() => {
    let isMounted = true;

    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/listings/${id}`);

        if (isMounted) {
          setProperty(response.data.listing);
        }
      } catch (err) {
        console.error("Error fetching property:", err);

        if (isMounted) {
          setError(
            "This property could not be found. It may have been removed."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProperty();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // FETCH PROPERTY REVIEWS
  useEffect(() => {
    let isMounted = true;

    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError("");

        const response = await api.get(`/reviews/${id}`);

        if (isMounted) {
          setReviews(response.data.reviews || []);
        }
      } catch (err) {
        console.error("Error fetching reviews:", err);

        if (isMounted) {
          setReviewsError("Unable to load reviews.");
        }
      } finally {
        if (isMounted) {
          setReviewsLoading(false);
        }
      }
    };

    fetchReviews();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // BOOKING PRICE CALCULATION
  const nights =
    checkIn && checkOut
      ? Math.round(
          (new Date(`${checkOut}T00:00:00`).getTime() -
            new Date(`${checkIn}T00:00:00`).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  const totalPrice =
    nights > 0
      ? nights * Number(property?.pricePerNight || 0)
      : 0;

  // AVERAGE REVIEW RATING
  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating),
            0
          ) / reviews.length
        ).toFixed(1)
      : null;

  // BOOK PROPERTY
  const handleBooking = async () => {
    setBookingError("");

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user?.role !== "guest") {
      const message = "Only guest accounts can book a property.";
      setBookingError(message);
      showToast(message, "error");
      return;
    }

    if (!checkIn || !checkOut) {
      const message = "Please select check-in and check-out dates.";
      setBookingError(message, "error");
      showToast(message, "error");
      return;
    }

    if (nights <= 0) {
      const message = "Check-out date must be after check-in date.";
      setBookingError(message);
      showToast(message, "error");
      return;
    }

    if (
      guestsCount < 1 ||
      guestsCount > Number(property.maxGuests)
    ) {
      const message = `Guests must be between 1 and ${property.maxGuests}.`;
      setBookingError(message);
      showToast(message, "error");
      return;
    }

    try {
      setBookingLoading(true);

      const response = await api.post("/bookings", {
        listingId: property._id || property.id,
        checkIn,
        checkOut,
        guestsCount: Number(guestsCount),
      });

      showToast(
        response.data.message ||
          "Your trip has been booked successfully! Enjoy your stay.",
        "success"
      );

      setCheckIn("");
      setCheckOut("");
      setGuestsCount(1);
    } catch (err) {
      console.error("Booking error:", err);

      const message =
        err.response?.data?.message ||
        "Booking failed. Please try again.";

      setBookingError(message);
      showToast(message, "error");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="details-message">
        <p>Loading property details...</p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="details-message">
        <h2>Property not available</h2>
        <p>{error || "Something went wrong."}</p>

        <button onClick={() => navigate("/")}>
          Back to home
        </button>
      </div>
    );
  }

  const location = property.location || {};
  const images = property.images || [];

  return (
    <div className="property-details-page">
      <header className="details-navbar">
        <button
          className="back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={19} />
          Back to stays
        </button>

        <h2 className="logo">airbnb</h2>
      </header>

      <main className="details-container">
        <div className="details-title">
          <h1>{property.title}</h1>

          <p>
            <MapPin size={17} />
            {location.address}, {location.city}, {location.country}
          </p>
        </div>

        <div className="details-image-grid">
          {images.length > 0 ? (
            images.slice(0, 5).map((image, index) => (
              <img
                key={index}
                src={image}
                alt={`${property.title} ${index + 1}`}
                className={
                  index === 0 ? "main-property-image" : ""
                }
              />
            ))
          ) : (
            <div className="details-no-image">
              No property images available
            </div>
          )}
        </div>

        <div className="details-content">
          <section className="details-information">
            <h2>
              Entire {property.propertyType || "property"} hosted by{" "}
              {property.host?.name || "Host"}
            </h2>

            <div className="property-features">
              <span>
                <Users size={18} />
                {property.maxGuests} guests
              </span>

              <span>
                <BedDouble size={18} />
                {property.bedrooms} bedrooms
              </span>

              <span>
                <Bath size={18} />
                {property.bathrooms} bathrooms
              </span>
            </div>

            <div className="details-divider" />

            <h3>About this place</h3>

            <p className="details-description">
              {property.description}
            </p>

            {property.amenities?.length > 0 && (
              <>
                <div className="details-divider" />

                <h3>What this place offers</h3>

                <div className="amenities-list">
                  {property.amenities.map((amenity, index) => (
                    <span key={index}>{amenity}</span>
                  ))}
                </div>
              </>
            )}

            <div className="details-divider" />

            <h3>Where you'll be</h3>

            <p className="details-description">
              {location.address}, {location.city}, {location.country}
            </p>

            <PropertyMap
              coordinates={location.coordinates}
              title={property.title}
            />

            {/* PROPERTY REVIEWS SECTION */}
            <div className="details-divider" />

            <section className="property-reviews-section">
              <h2>Guest Reviews</h2>

              {reviewsLoading ? (
                <p>Loading reviews...</p>
              ) : reviewsError ? (
                <p className="reviews-error">{reviewsError}</p>
              ) : reviews.length === 0 ? (
                <p className="no-reviews">
                  No reviews yet. Be the first guest to review this property!
                </p>
              ) : (
                <>
                  <div className="reviews-summary">
                    <h3>
                      ★ {averageRating} / 5
                    </h3>

                    <p>
                      Based on {reviews.length}{" "}
                      {reviews.length === 1 ? "review" : "reviews"}
                    </p>
                  </div>

                  <div className="reviews-list">
                    {reviews.map((review) => (
                      <article
                        className="property-review-card"
                        key={review._id}
                      >
                        <div className="review-card-header">
                          <h4>
                            {review.guest?.name || "Guest"}
                          </h4>

                          <span className="review-card-rating">
                            {"★".repeat(Number(review.rating))}
                            {"☆".repeat(5 - Number(review.rating))}
                          </span>
                        </div>

                        <p className="review-card-date">
                          {new Date(
                            review.createdAt
                          ).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>

                        <p className="review-card-comment">
                          {review.comment}
                        </p>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </section>
          </section>

          <aside className="booking-card">
            <h2>
              ₹{Number(property.pricePerNight).toLocaleString("en-IN")}
              <span> / night</span>
            </h2>

            <div className="booking-fields">
              <label>
                Check-in
                <input
                  type="date"
                  value={checkIn}
                  min={getTodayDate()}
                  onChange={(e) => {
                    setCheckIn(e.target.value);
                    setBookingError("");
                  }}
                />
              </label>

              <label>
                Check-out
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || getTodayDate()}
                  onChange={(e) => {
                    setCheckOut(e.target.value);
                    setBookingError("");
                  }}
                />
              </label>

              <label>
                Guests
                <select
                  value={guestsCount}
                  onChange={(e) => {
                    setGuestsCount(Number(e.target.value));
                    setBookingError("");
                  }}
                >
                  {Array.from(
                    {
                      length: Number(property.maxGuests) || 1,
                    },
                    (_, index) => index + 1
                  ).map((count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? "guest" : "guests"}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {nights > 0 && (
              <div className="booking-price-details">
                <p>
                  ₹
                  {Number(property.pricePerNight).toLocaleString("en-IN")}
                  {" × "}
                  {nights} nights
                </p>

                <h3>
                  Total: ₹{totalPrice.toLocaleString("en-IN")}
                </h3>
              </div>
            )}

            {bookingError && (
              <p className="booking-error">{bookingError}</p>
            )}

            <button
              type="button"
              className="book-now-button"
              onClick={handleBooking}
              disabled={bookingLoading}
            >
              {bookingLoading ? "Booking..." : "Book Now"}
            </button>

            <p className="booking-note">
              You won't be charged until your booking is confirmed.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default PropertyDetails;
