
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

  const handleCancel = (booking) => {
    setBookingToCancel(booking);
  };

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
            ? { ...booking, status: response.data.booking.status }
            : booking
        )
      );

      setBookingToCancel(null);
      showToast("Your booking has been cancelled successfully.", "success");
    } catch (err) {
      console.error("Cancellation error:", err);

      const message =
        err.response?.data?.message || "Could not cancel this booking.";

      setError(message);
      showToast(message, "error");
    } finally {
      setCancellingId(null);
    }
  };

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
                    <img src={image} alt={listing.title || "Property"} />
                  ) : (
                    <div className="my-booking-no-image">
                      No image available
                    </div>
                  )}
                </div>

                <div className="my-booking-info">
                  <div className="my-booking-heading">
                    <div>
                      <h2>{listing.title || "Property unavailable"}</h2>
                      <p className="my-booking-location">
                        <MapPin size={15} />
                        {listing.location?.city || "Location unavailable"}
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
                      ₹{Number(booking.totalPrice).toLocaleString("en-IN")}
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

            <h2 id="cancel-dialog-title">Cancel this booking?</h2>

            <p>
              Are you sure you want to cancel your stay at{" "}
              <strong>
                {bookingToCancel.listing?.title || "this property"}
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
                {cancellingId ? "Cancelling..." : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyBookings;
