
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, AlertTriangle, RotateCcw } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function HostDashboard() {
  const { user, isAuthenticated, authLoading } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [listings, setListings] = useState([]);
  const [inactiveListings, setInactiveListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [listingToDelete, setListingToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [restoringId, setRestoringId] = useState(null);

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
        const [activeResponse, inactiveResponse] = await Promise.all([
          api.get("/listings/my-listings"),
          api.get("/listings/my-inactive-listings"),
        ]);

        setListings(activeResponse.data.listings || []);
        setInactiveListings(inactiveResponse.data.listings || []);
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

  const handleDeleteProperty = async () => {
    if (!listingToDelete) return;

    try {
      setDeleting(true);

      await api.delete(`/listings/${listingToDelete._id}`);

      setListings((previous) =>
        previous.filter((listing) => listing._id !== listingToDelete._id)
      );

      setInactiveListings((previous) => [
        listingToDelete,
        ...previous,
      ]);

      showToast("Property moved to inactive successfully!", "success");
      setListingToDelete(null);
    } catch (err) {
      console.error("Delete property error:", err);

      showToast(
        err.response?.data?.message || "Failed to delete property.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleRestoreProperty = async (listing) => {
    try {
      setRestoringId(listing._id);

      const response = await api.patch(
        `/listings/${listing._id}/restore`
      );

      const restoredListing =
        response.data.listing || listing;

      setInactiveListings((previous) =>
        previous.filter((item) => item._id !== listing._id)
      );

      setListings((previous) => [
        restoredListing,
        ...previous,
      ]);

      showToast("Property restored successfully!", "success");
    } catch (err) {
      console.error("Restore property error:", err);

      showToast(
        err.response?.data?.message || "Failed to restore property.",
        "error"
      );
    } finally {
      setRestoringId(null);
    }
  };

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
          <span>Active properties</span>
          <h2>{listings.length}</h2>
        </div>

        <div className="dashboard-stat">
          <span>Inactive properties</span>
          <h2>{inactiveListings.length}</h2>
        </div>
      </div>

      {error && <p className="dashboard-error">{error}</p>}

      {/* ACTIVE PROPERTIES */}
      <div className="dashboard-listings">
        <h2>Your properties</h2>

        {listings.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No active properties</h3>
            <p>Add a new property or restore an inactive one.</p>
            <button onClick={() => navigate("/host/add-property")}>
              Add property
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

                  <button
                    className="delete-property-button"
                    onClick={() => setListingToDelete(listing)}
                  >
                    <Trash2 size={16} />
                    Delete property
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* INACTIVE PROPERTIES */}
      <div className="dashboard-listings inactive-listings-section">
        <h2>Inactive properties</h2>
        <p>These properties are hidden from guests. You can restore them anytime.</p>

        {inactiveListings.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No inactive properties</h3>
            <p>Properties you delete will appear here.</p>
          </div>
        ) : (
          <div className="host-listing-grid">
            {inactiveListings.map((listing) => (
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

                  <button
                    className="restore-property-button"
                    onClick={() => handleRestoreProperty(listing)}
                    disabled={restoringId === listing._id}
                  >
                    <RotateCcw size={16} />
                    {restoringId === listing._id
                      ? "Restoring..."
                      : "Restore property"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DELETE CONFIRMATION */}
      {listingToDelete && (
        <div className="confirmation-overlay">
          <div
            className="confirmation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-property-title"
          >
            <div className="confirmation-icon">
              <AlertTriangle size={28} />
            </div>

            <h2 id="delete-property-title">Delete this property?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{listingToDelete.title}</strong>?
              It will be moved to inactive properties and can be restored later.
            </p>

            <div className="confirmation-actions">
              <button
                className="confirmation-keep-button"
                onClick={() => setListingToDelete(null)}
                disabled={deleting}
              >
                Keep property
              </button>

              <button
                className="confirmation-delete-button"
                onClick={handleDeleteProperty}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HostDashboard;