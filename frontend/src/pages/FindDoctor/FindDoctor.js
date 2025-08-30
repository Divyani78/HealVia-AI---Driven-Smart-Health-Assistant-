import { useEffect, useState } from "react";
import "./FindDoctor.css";

const FindDoctor = () => {
  const [symptoms, setSymptoms] = useState("");
  const [location, setLocation] = useState("");
  const [currentLocation, setCurrentLocation] = useState(null);
  const [healthcareProviders, setHealthcareProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);

  // Detect current location
  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const coords = { lat: latitude, lng: longitude };
          setCurrentLocation(coords);

          try {
            // Call backend to reverse geocode
            const res = await fetch(`/healthcare-providers/geocode?lat=${latitude}&lng=${longitude}`);
            if (!res.ok) throw new Error('Failed to reverse geocode');
            const data = await res.json();
            if (data.formatted_address) {
              setLocation(data.formatted_address);
            } else {
              setLocation(`${latitude},${longitude}`);
            }
          } catch (err) {
            console.error("Geocoding error:", err);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Unable to get your location. Please enter it manually.");
        }
      );
    } else {
      alert("Geolocation not supported by your browser.");
    }
  };

  // Find healthcare providers using backend proxy API
  const findHealthcareProviders = async () => {
    if (!location && !currentLocation) {
      alert("Please enter or detect location first");
      return;
    }

    setLoading(true);
    setSearchError(null);

    try {
      const body = {
        symptoms,
        location,
        currentLocation
      };

      const res = await fetch('/healthcare-providers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        throw new Error('Failed to fetch healthcare providers');
      }

      const data = await res.json();

      if (data.providers && data.providers.length > 0) {
        setHealthcareProviders(data.providers);
      } else {
        setHealthcareProviders([]);
        setSearchError("No healthcare providers found near this location.");
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchError("Error fetching providers. Please try again.");
    }

    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      findHealthcareProviders();
    }
  };

  return (
    <div className="find-doctor-container">
      <h1 className="page-title">Find Healthcare Providers</h1>

      <div className="input-section">
        <div className="input-group">
          <label htmlFor="symptoms">Describe your symptoms:</label>
          <textarea
            id="symptoms"
            placeholder="Enter your symptoms (e.g., fever, cough, headache)..."
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            className="symptoms-input"
            rows="3"
          />
        </div>

        <div className="input-group">
          <label htmlFor="location">Location:</label>
          <div className="location-input-group">
            <input
              id="location"
              type="text"
              placeholder="Enter your city or address..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyPress={handleKeyPress}
              className="location-input"
            />
            <button
              onClick={detectLocation}
              className="location-button"
              title="Use current location"
            >
              📍
            </button>
          </div>
        </div>

        <button
          onClick={findHealthcareProviders}
          disabled={loading}
          className="search-button"
        >
          {loading ? "Searching..." : "Find Healthcare Providers"}
        </button>
      </div>

      {loading && (
        <div className="loading-section">
          <div className="loading-spinner"></div>
          <p>Searching for healthcare providers near you...</p>
        </div>
      )}

      {searchError && (
        <div className="error-message">
          <p>{searchError}</p>
        </div>
      )}

      {healthcareProviders.length > 0 && (
        <div className="results-section">
          <h2 className="results-title">Recommended Healthcare Providers</h2>
          <div className="providers-grid">
            {healthcareProviders.map((provider, index) => (
              <div key={index} className="provider-card">
                <h3 className="provider-name">{provider.name}</h3>
                <p className="provider-address">{provider.vicinity}</p>
                <p className="provider-rating">
                  ⭐ {provider.rating || "N/A"}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {healthcareProviders.length === 0 &&
        symptoms &&
        location &&
        !loading &&
        !searchError && (
          <div className="no-results">
            <p>No healthcare providers found for your symptoms in this area.</p>
          </div>
        )}
    </div>
  );
};

export default FindDoctor;
