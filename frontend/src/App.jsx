
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import PropertyCard from "./components/PropertyCard";
import SearchBar from "./components/SearchBar";
import CategoryBar from "./components/CategoryBar";
import MyBookings from "./pages/MyBookings";
import PropertyDetails from "./pages/PropertyDetails";
import HostDashboard from "./pages/HostDashboard";
import AddProperty from "./pages/AddProperty";
import EditProperty from "./pages/EditProperty";
import { useAuth } from "./context/AuthContext";
import HostBookings from "./pages/HostBookings";
import api from "./services/api";

import "./App.css";

function getPropertyCategories(listing) {
  const text = [
    listing.title,
    listing.description,
    listing.propertyType,
    listing.location?.city,
    ...(listing.amenities || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const categories = [];

  if (/beach|sea|ocean|coast/.test(text)) {
    categories.push("Beachfront");
  }

  if (/mountain|hill|hills/.test(text)) {
    categories.push("Mountains");
  }

  if (/countryside|village|farm|rural|greenery/.test(text)) {
    categories.push("Countryside");
  }

  if (listing.propertyType === "Cabin") {
    categories.push("Cabins");
  }

  if (/lake|lakeside/.test(text)) {
    categories.push("Lakefront");
  }

  return categories;
}

function Home() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchFilters, setSearchFilters] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All stays");

  // Profile dropdown state
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/listings");
        const listings = response.data.listings || [];

        const formattedProperties = listings.map((listing) => ({
          id: listing._id,
          location: [
            listing.location?.city,
            listing.location?.country,
          ]
            .filter(Boolean)
            .join(", "),
          title: listing.title,
          description: listing.description,
          price: listing.pricePerNight,
          maxGuests: listing.maxGuests,
          image: listing.images?.[0] || "",
          rating: null,
          dates: "",
          categories: getPropertyCategories(listing),
          propertyType: listing.propertyType,
        }));

        if (isMounted) {
          setProperties(formattedProperties);
        }
      } catch (err) {
        console.error("Error fetching properties:", err);

        if (isMounted) {
          setError(
            "Could not load properties. Please check that the backend server is running."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProperties();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSearch = (filters) => {
    setSearchFilters(filters);
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate("/", { replace: true });
  };

  const filteredProperties = properties.filter((property) => {
    const searchLocation =
      searchFilters?.location?.toLowerCase() || "";

    const matchesLocation =
      !searchLocation ||
      property.location.toLowerCase().includes(searchLocation);

    const matchesGuests =
      !searchFilters ||
      property.maxGuests >= searchFilters.guests;

    const matchesCategory =
      activeCategory === "All stays" ||
      property.categories.includes(activeCategory);

    return matchesLocation && matchesGuests && matchesCategory;
  });

  const clearFilters = () => {
    setSearchFilters(null);
    setActiveCategory("All stays");
  };

  const profileInitial =
    user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="home-page">
      <header className="navbar">
        <Link to="/" className="logo">
          airbnb
        </Link>

        <div className="nav-center">
          <span>Anywhere</span>
          <span>Any week</span>
          <span>Add guests</span>
        </div>

        <div className="nav-right">
          {isAuthenticated ? (
            <>
              {user?.role === "host" && (
                <Link
                  to="/host/dashboard"
                  className="dashboard-nav-link"
                >
                  Host Dashboard
                </Link>
              )}

              {user?.role === "host" && (
                <Link
                  to="/host/bookings"
                  className="dashboard-nav-link"
                >
                  Host Bookings
                </Link>
              )}

              {user?.role === "guest" && (
                <Link
                  to="/my-bookings"
                  className="dashboard-nav-link"
                >
                  My Bookings
                </Link>
              )}

              {/* Profile dropdown */}
              <div className="profile-menu-container">
                <button
                  type="button"
                  className="profile-trigger"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  aria-label="Open profile menu"
                  aria-expanded={profileOpen}
                >
                  <span className="profile-avatar">
                    {profileInitial}
                  </span>

                  <span className="profile-menu-lines">
                    <span></span>
                    <span></span>
                  </span>
                </button>

                {profileOpen && (
                  <div className="profile-dropdown">
                    <div className="profile-dropdown-header">
                      <div className="profile-dropdown-avatar">
                        {profileInitial}
                      </div>

                      <div className="profile-dropdown-user">
                        <h3>{user?.name || "User"}</h3>
                        <p>
                          {user?.email || "Email unavailable"}
                        </p>
                      </div>
                    </div>

                    <div className="profile-dropdown-divider"></div>

                    <div className="profile-detail">
                      <span>Account type</span>
                      <strong>
                        {user?.role === "host" ? "Host" : "Guest"}
                      </strong>
                    </div>

                    <div className="profile-dropdown-divider"></div>

                    {user?.role === "host" ? (
                      <>
                        <Link
                          to="/host/dashboard"
                          className="profile-dropdown-link"
                          onClick={() => setProfileOpen(false)}
                        >
                          Host Dashboard
                        </Link>

                        <Link
                          to="/host/bookings"
                          className="profile-dropdown-link"
                          onClick={() => setProfileOpen(false)}
                        >
                          Host Bookings
                        </Link>
                      </>
                    ) : (
                      <Link
                        to="/my-bookings"
                        className="profile-dropdown-link"
                        onClick={() => setProfileOpen(false)}
                      >
                        My Bookings
                      </Link>
                    )}

                    <button
                      type="button"
                      className="profile-logout-button"
                      onClick={handleLogout}
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="login-button">
                Log in
              </Link>

              <Link
                to="/register"
                className="dashboard-nav-link"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </header>

      <SearchBar onSearch={handleSearch} />

      <CategoryBar
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <main>
        <section className="hero">
          <p className="eyebrow">FIND YOUR NEXT GETAWAY</p>

          <h1>
            Find a place
            <br />
            that feels like home.
          </h1>

          <p className="hero-description">
            Discover comfortable stays and unique places
            for your next trip.
          </p>

          <button
            type="button"
            className="explore-button"
            onClick={() =>
              document
                .getElementById("places-section")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Explore stays
          </button>
        </section>

        <section className="listings-section" id="places-section">
          <div className="listings-heading">
            <div>
              <h2>Places to stay</h2>
              <p>
                {loading
                  ? "Loading properties..."
                  : `${filteredProperties.length} properties found`}
              </p>
            </div>

            {(searchFilters || activeCategory !== "All stays") && (
              <button
                type="button"
                className="clear-search-button"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="no-results">
              <p>Loading stays...</p>
            </div>
          ) : error ? (
            <div className="no-results">
              <h3>Unable to load properties</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : filteredProperties.length > 0 ? (
            <div className="property-grid">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <h3>No stays found</h3>
              <p>
                We couldn't find properties matching your search.
                Try another destination or category.
              </p>

              <button type="button" onClick={clearFilters}>
                Show all properties
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/listings/:id" element={<PropertyDetails />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/my-bookings" element={<MyBookings />} />

        {/* HOST ROUTES */}
        <Route path="/host/dashboard" element={<HostDashboard />} />
        <Route path="/host/bookings" element={<HostBookings />} />
        <Route path="/host/add-property" element={<AddProperty />} />
        <Route
          path="/host/edit-property/:id"
          element={<EditProperty />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
