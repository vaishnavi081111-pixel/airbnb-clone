
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Users, MapPin, IndianRupee } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function formatDate(date) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function HostBookings() {
  const { user, isAuthenticated, authLoading } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user?.role !== "host") {
      navigate("/");
      return;
    }

    const fetchBookings = async () => {
      try {
        const response = await api.get("/bookings/host-bookings");
        setBookings(response.data.bookings || []);
      } catch (error) {
        console.error("Fetch Host Bookings Error:", error);
        showToast(
          error.response?.data?.message || "Failed to fetch bookings",
          "error"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [authLoading, isAuthenticated, user, navigate, showToast]);

  if (authLoading || loading) {
    return <div className="host-bookings-loading">Loading bookings...</div>;
  }

  return (
    <div className="host-bookings-page">
      <div className="host-bookings-header">
        <div>
          <h1>Your Guest Bookings</h1>
          <p>View the reservations made for your properties.</p>
        </div>

        <div className="host-bookings-count">
          {bookings.length} {bookings.length === 1 ? "Booking" : "Bookings"}
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="host-bookings-empty">
          <CalendarDays size={42} />
          <h2>No bookings yet</h2>
          <p>When guests book your properties, their reservations will appear here.</p>
        </div>
      ) : (
        <div className="host-bookings-list">
          {bookings.map((booking) => {
            const property = booking.listing;
            const guest = booking.guest;
            const location = property?.location;

            return (
              <div className="host-booking-card" key={booking._id}>
                <div className="host-booking-top">
                  <div>
                    <h2>
                      {property?.title || "Property no longer available"}
                    </h2>

                    <p className="host-booking-location">
                      <MapPin size={15} />
                      {location
                        ? [location.city, location.country]
                            .filter(Boolean)
                            .join(", ") || location.address || "Location unavailable"
                        : "Location unavailable"}
                    </p>
                  </div>

                  <span
                    className={`booking-status booking-status-${booking.status}`}
                  >
                    {booking.status || "Unknown"}
                  </span>
                </div>

                <div className="host-booking-details">
                  <div>
                    <span>Guest</span>
                    <strong>{guest?.name || "Guest unavailable"}</strong>
                    <small>{guest?.email || "Email unavailable"}</small>
                  </div>

                  <div>
                    <span>Check-in</span>
                    <strong>{formatDate(booking.checkIn)}</strong>
                  </div>

                  <div>
                    <span>Check-out</span>
                    <strong>{formatDate(booking.checkOut)}</strong>
                  </div>

                  <div>
                    <span>Guests</span>
                    <strong>
                      <Users size={15} />
                      {booking.guestsCount}
                    </strong>
                  </div>

                  <div>
                    <span>Total amount</span>
                    <strong className="host-booking-price">
                      <IndianRupee size={16} />
                      {Number(booking.totalPrice || 0).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>

                {!property && (
                  <p className="host-booking-note">
                    This property's listing is no longer available, but the
                    booking history is preserved.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default HostBookings;
