
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Heart } from "lucide-react";

function PropertyCard({ property }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const navigate = useNavigate();

  const openDetails = () => {
    navigate(`/listings/${property.id}`);
  };

  return (
    <article
      className="property-card"
      onClick={openDetails}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          openDetails();
        }
      }}
    >
      <div className="property-image-wrapper">
        {property.image ? (
          <img
            src={property.image}
            alt={property.title}
            className="property-image"
          />
        ) : (
          <div className="property-image-placeholder">
            No image available
          </div>
        )}

        <button
          type="button"
          className={`wishlist-button ${isFavorite ? "favorite" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            setIsFavorite(!isFavorite);
          }}
          aria-label={
            isFavorite ? "Remove from wishlist" : "Add to wishlist"
          }
        >
          <Heart
            size={22}
            fill={isFavorite ? "#ff385c" : "none"}
            color={isFavorite ? "#ff385c" : "#ffffff"}
          />
        </button>
      </div>

      <div className="property-details">
        <div className="property-heading">
          <h3>{property.location}</h3>

          {property.rating && (
            <span className="property-rating">
              <Star size={14} fill="currentColor" />
              {property.rating}
            </span>
          )}
        </div>

        <p className="property-title">{property.title}</p>

        {property.propertyType && (
          <p className="property-dates">{property.propertyType}</p>
        )}

        <p className="property-price">
          ₹{Number(property.price).toLocaleString("en-IN")}
          <span> night</span>
        </p>
      </div>
    </article>
  );
}

export default PropertyCard;
