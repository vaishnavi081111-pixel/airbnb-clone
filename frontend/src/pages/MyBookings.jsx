
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  Users,
  XCircle,
  AlertTriangle,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function MyBookings() {
  const navigate = useNavigate();
  const { user, isAuthenticated, authLoading } = useAuth();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [bookingToCancel, setBookingToCancel] = useState(null);

  const [reviewingId, setReviewingId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // FETCH BOOKINGS
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user?.role !== "guest") {
      setError("My Trips is available only for guest accounts.");
      setLoading(false);
      return;
    }

    const fetchBookings = async () => {
      try {
        const response = await api.get("/bookings/my-bookings");
        setBookings(response.data.bookings || []);
      } catch (err) {
        console.error("Error fetching bookings:", err);

        const message =
          err.response?.data?.message ||
          "Could not load your bookings. Please try again.";

        setError(message);
        showToast(message, "error");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [authLoading, isAuthenticated, user, navigate, showToast]);

  // OPEN CANCELLATION MODAL
  const handleCancel = (booking) => {
    setBookingToCancel(booking);
  };

  // CONFIRM BOOKING CANCELLATION
  const confirmCancellation = async () => {
    if (!bookingToCancel) return;

    const bookingId = bookingToCancel._id;

    try {
      setCancellingId(bookingId);
      setError("");

      const response = await api.put(
        `/bookings/${bookingId}/cancel`
      );

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === bookingId
            ? {
                ...booking,
                status: response.data.booking.status,
              }
            : booking
        )
      );

      setBookingToCancel(null);

      showToast(
        "Your booking has been cancelled successfully.",
        "success"
      );
    } catch (err) {
      console.error("Cancellation error:", err);

      const message =
        err.response?.data?.message ||
        "Could not cancel this booking.";

      setError(message);
      showToast(message, "error");
    } finally {
      setCancellingId(null);
    }
  };

  // SUBMIT PROPERTY REVIEW
  const handleSubmitReview = async (bookingId) => {
    if (!reviewComment.trim()) {
      showToast("Please write a review.", "error");
      return;
    }

    if (reviewComment.trim().length < 5) {
      showToast(
        "Review must contain at least 5 characters.",
        "error"
      );
      return;
    }

    try {
      setReviewingId(bookingId);

      const response = await api.post("/reviews", {
        bookingId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === bookingId
            ? { ...booking, hasReviewed: true }
            : booking
        )
      );

      setReviewComment("");
      setReviewRating(5);

      showToast(
        response.data.message || "Review submitted successfully!",
        "success"
      );
    } catch (err) {
      console.error("Review submission error:", err);

      showToast(
        err.response?.data?.message ||
          "Could not submit your review.",
        "error"
      );
    } finally {
      setReviewingId(null);
    }
  };

  // LOADING SCREEN
  if (authLoading || loading) {
    return (
      <div className="my-bookings-message">
        <p>Loading your trips...</p>
      </div>
    );
  }

  return (
    <div className="my-bookings-page">
      <header className="my-bookings-navbar">
        <button
          className="my-bookings-logo"
          onClick={() => navigate("/")}
        >
          airbnb
        </button>

        <button
          className="my-bookings-home-button"
          onClick={() => navigate("/")}
        >
          Back to home
        </button>
      </header>

      <main className="my-bookings-container">
        <h1>My Trips</h1>

        <p className="my-bookings-subtitle">
          Your upcoming and previous stays.
        </p>

        {error && (
          <p className="my-bookings-error">{error}</p>
        )}

        {!error && bookings.length === 0 && (
          <div className="empty-bookings">
            <CalendarDays size={42} />

            <h2>No trips booked yet</h2>

            <p>
              When you book a stay, your trips will appear here.
            </p>

            <button onClick={() => navigate("/")}>
              Explore stays
            </button>
          </div>
        )}

        <div className="my-bookings-list">
          {bookings.map((booking) => {
            const listing = booking.listing || {};
            const image = listing.images?.[0];

            return (
              <article
                className="my-booking-card"
                key={booking._id}
              >
                <div className="my-booking-image">
                  {image ? (
                    <img
                      src={image}
                      alt={listing.title || "Property"}
                    />
                  ) : (
                    <div className="my-booking-no-image">
                      No image available
                    </div>
                  )}
                </div>

                <div className="my-booking-info">
                  <div className="my-booking-heading">
                    <div>
                      <h2>
                        {listing.title || "Property unavailable"}
                      </h2>

                      <p className="my-booking-location">
                        <MapPin size={15} />
                        {listing.location?.city ||
                          "Location unavailable"}
                      </p>
                    </div>

                    <span
                      className={`booking-status ${
                        booking.status === "confirmed"
                          ? "status-confirmed"
                          : "status-cancelled"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="my-booking-details">
                    <p>
                      <CalendarDays size={16} />
                      {formatDate(booking.checkIn)} –{" "}
                      {formatDate(booking.checkOut)}
                    </p>

                    <p>
                      <Users size={16} />
                      {booking.guestsCount} guests
                    </p>
                  </div>

                  <div className="my-booking-footer">
                    <strong>
                      ₹
                      {Number(booking.totalPrice).toLocaleString(
                        "en-IN"
                      )}
                    </strong>

                    {booking.status === "confirmed" && (
                      <button
                        className="cancel-booking-button"
                        onClick={() => handleCancel(booking)}
                        disabled={cancellingId === booking._id}
                      >
                        <XCircle size={16} />

                        {cancellingId === booking._id
                          ? "Cancelling..."
                          : "Cancel booking"}
                      </button>
                    )}
                  </div>

{/* REVIEW SECTION */}
{booking.status === "confirmed" &&
  new Date(booking.checkOut) <= new Date() && (
    <div className="booking-review-section">
      {booking.hasReviewed ? (
        <p className="review-submitted-message">
          ✓ You have already reviewed this property.
        </p>
      ) : (
        <div className="booking-review-form">
          <h3>How was your stay?</h3>

          <div className="review-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={
                  star <= reviewRating
                    ? "review-star active"
                    : "review-star"
                }
                onClick={() => setReviewRating(star)}
                aria-label={`Rate ${star} out of 5`}
              >
                ★
              </button>
            ))}
          </div>

          <textarea
            placeholder="Share your experience..."
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            minLength={5}
            maxLength={1000}
            rows={3}
          />

          <button
            type="button"
            className="submit-review-button"
            onClick={() => handleSubmitReview(booking._id)}
            disabled={reviewingId === booking._id}
          >
            {reviewingId === booking._id
              ? "Submitting..."
              : "Submit Review"}
          </button>
        </div>
      )}
    </div>
  )}

                </div>
              </article>
            );
          })}
        </div>
      </main>

      {bookingToCancel && (
        <div className="confirmation-overlay">
          <div
            className="confirmation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
          >
            <div className="confirmation-icon">
              <AlertTriangle size={28} />
            </div>

            <h2 id="cancel-dialog-title">
              Cancel this booking?
            </h2>

            <p>
              Are you sure you want to cancel your stay at{" "}
              <strong>
                {bookingToCancel.listing?.title ||
                  "this property"}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="confirmation-actions">
              <button
                type="button"
                className="confirmation-keep-button"
                onClick={() => setBookingToCancel(null)}
                disabled={cancellingId !== null}
              >
                Keep booking
              </button>

              <button
                type="button"
                className="confirmation-delete-button"
                onClick={confirmCancellation}
                disabled={cancellingId !== null}
              >
                {cancellingId
                  ? "Cancelling..."
                  : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyBookings;
