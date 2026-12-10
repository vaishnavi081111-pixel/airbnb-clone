
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function HostDashboard() {
  const { user, isAuthenticated, authLoading } = useAuth();
  const navigate = useNavigate();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

    const fetchMyListings = async () => {
      try {
        const response = await api.get("/listings/my-listings");
        setListings(response.data.listings);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load your properties."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyListings();
  }, [authLoading, isAuthenticated, user, navigate]);

  if (authLoading || loading) {
    return <div className="dashboard-message">Loading your dashboard...</div>;
  }

  if (!isAuthenticated || user?.role !== "host") {
    return null;
  }

  return (
    <div className="host-dashboard">
      <div className="dashboard-header">
        <div>
          <p className="dashboard-label">HOST SPACE</p>
          <h1>Welcome, {user.name}</h1>
          <p>Manage your properties and hosting activity.</p>
        </div>

        <button
          className="add-property-button"
          onClick={() => navigate("/host/add-property")}
        >
          + Add new property
        </button>
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-stat">
          <span>Total properties</span>
          <h2>{listings.length}</h2>
        </div>
      </div>

      <div className="dashboard-listings">
        <h2>Your properties</h2>

        {error && <p className="dashboard-error">{error}</p>}

        {!error && listings.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No properties listed yet</h3>
            <p>Start hosting by adding your first property.</p>
            <button onClick={() => navigate("/host/add-property")}>
              Add your first property
            </button>
          </div>
        ) : (
          <div className="host-listing-grid">
            {listings.map((listing) => (
              <div className="host-listing-card" key={listing._id}>
                <img
                  src={
                    listing.images?.[0] ||
                    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800"
                  }
                  alt={listing.title}
                />

                <div className="host-listing-info">
                  <h3>{listing.title}</h3>
                  <p>
                    {listing.location?.city}, {listing.location?.country}
                  </p>
                  <strong>₹{listing.pricePerNight} / night</strong>
                  <p>{listing.maxGuests} guests maximum</p>

                  <button
                    onClick={() => navigate(`/listings/${listing._id}`)}
                  >
                    View property
                  </button>

                  <button
                    onClick={() =>
                      navigate(`/host/edit-property/${listing._id}`)
                    }
                  >
                    Edit property
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HostDashboard;
