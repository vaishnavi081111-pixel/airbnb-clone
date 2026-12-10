
import { useState } from "react";
import { Search } from "lucide-react";

function SearchBar({ onSearch }) {
  const [location, setLocation] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);

  function handleSearch() {
    console.log("Search button clicked");

    if (checkIn && checkOut && checkOut <= checkIn) {
      alert("Check-out must be after check-in.");
      return;
    }

    if (Boolean(checkIn) !== Boolean(checkOut)) {
      alert("Please select both dates.");
      return;
    }

    if (guests < 1 || guests > 16) {
      alert("Guests must be between 1 and 16.");
      return;
    }

    if (onSearch) {
      onSearch({
        location: location.trim(),
        checkIn,
        checkOut,
        guests,
      });
    }
  }

  return (
    <div className="search-bar">
      <div className="search-field">
        <label>Where</label>
        <input
          type="text"
          placeholder="Search destinations"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>

      <div className="search-field">
        <label>Check in</label>
        <input
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
        />
      </div>

      <div className="search-field">
        <label>Check out</label>
        <input
          type="date"
          min={checkIn || undefined}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
        />
      </div>

      <div className="search-field guests-field">
        <label>Who</label>
        <input
          type="number"
          min="1"
          max="16"
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
        />
      </div>

      <button
        type="button"
        className="search-button"
        onClick={handleSearch}
      >
        <Search size={20} />
      </button>
    </div>
  );
}

export default SearchBar;
