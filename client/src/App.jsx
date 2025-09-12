import { useEffect, useRef, useState } from "react";
import axios from "axios";

function App() {
  const mapRef = useRef(null);
  const [area, setArea] = useState(null);
  const [selectedShape, setSelectedShape] = useState(null);

  // Load Google Maps script dynamically
  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
      console.error("❌ Google Maps API key is missing!");
      return;
    }

    // Avoid adding script multiple times
    if (!document.getElementById("google-maps")) {
      const script = document.createElement("script");
      script.id = "google-maps";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=drawing,geometry`;
      script.async = true;
      script.defer = true;
      script.onload = () => console.log("✅ Google Maps Loaded");
      document.body.appendChild(script);
    }
  }, []);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        initMap(latitude, longitude);
      },
      () => alert("Location access denied.")
    );
  };

  const initMap = (lat, lng) => {
    if (!window.google) {
      alert("Google Maps is not loaded yet. Try again.");
      return;
    }

    const mapInstance = new window.google.maps.Map(mapRef.current, {
      center: { lat, lng },
      zoom: 20,
      mapTypeId: "satellite",
    });

    const dm = new window.google.maps.drawing.DrawingManager({
      drawingMode: window.google.maps.drawing.OverlayType.POLYGON,
      drawingControl: true,
      drawingControlOptions: { drawingModes: ["polygon"] },
    });
    dm.setMap(mapInstance);

    window.google.maps.event.addListener(dm, "overlaycomplete", (event) => {
      if (event.type === "polygon") {
        if (selectedShape) selectedShape.setMap(null);
        setSelectedShape(event.overlay);

        const path = event.overlay.getPath();
        const coords = path.getArray().map((p) => [p.lng(), p.lat()]);
        coords.push(coords[0]); // close polygon

        const polygonGeoJSON = { type: "Polygon", coordinates: [coords] };

        axios
          .post("http://127.0.0.1:5000/save_polygon", { polygon: polygonGeoJSON })
          .then((res) => setArea(res.data.area_m2))
          .catch((err) => alert("Error saving polygon: " + err.message));
      }
    });
  };

  return (
    <div>
      <h1>🏠 Rooftop Area Calculator</h1>
      <button onClick={handleGetLocation}>📍 Get My Location</button>
      {area && <p>Area: {area.toFixed(2)} m²</p>}
      <div ref={mapRef} style={{ width: "100%", height: "80vh", marginTop: "10px" }} />
    </div>
  );
}

export default App;
