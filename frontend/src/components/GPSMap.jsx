import { useEffect, useState, useRef } from "react";

const REST_COORDS = {
  "Old Hindusthan": [15.5065, 80.0485],
  "Ismail Restaurant": [15.5058, 80.0492],
  "KB Restaurant": [15.5005, 80.0385],
  "V Grand": [15.5185, 80.0525],
  "Githas Kitchen": [15.5034, 80.0435],
};

const DEFAULT_COORDS = [15.5060, 80.0450];

// Deterministic home location generation based on orderId
const getHomeCoords = (orderId, restCoords) => {
  let hash = 0;
  for (let i = 0; i < orderId.length; i++) {
    hash = orderId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const latOffset = ((Math.abs(hash) % 100) / 10000) + 0.005; // 0.005 to 0.015 degrees
  const lngOffset = (((Math.abs(hash) >> 8) % 100) / 10000) - 0.010; // -0.010 to 0.000 degrees
  const signLat = hash % 2 === 0 ? 1 : -1;
  const signLng = (hash >> 4) % 2 === 0 ? 1 : -1;
  return [restCoords[0] + latOffset * signLat, restCoords[1] + lngOffset * signLng];
};

// Generate a winding path to simulate streets
const generateRoutePath = (start, end) => {
  const points = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = start[0] + (end[0] - start[0]) * t;
    const lng = start[1] + (end[1] - start[1]) * t;
    
    // Add realistic turns
    let devLat = 0;
    let devLng = 0;
    if (i > 0 && i < steps) {
      devLat = Math.sin(t * Math.PI) * 0.0018 * (i % 2 === 0 ? 1 : -1);
      devLng = Math.cos(t * Math.PI * 1.5) * 0.0018 * (i % 3 === 0 ? 1 : -1);
    }
    points.push([lat + devLat, lng + devLng]);
  }
  return points;
};

const useLeafletLoaded = () => {
  const [loaded, setLoaded] = useState(!!window.L);

  useEffect(() => {
    if (window.L) {
      setLoaded(true);
      return;
    }

    // Check if script is already added to document
    let script = document.querySelector('script[src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"]');
    let link = document.querySelector('link[href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"]');

    if (!link) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    if (!script) {
      script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      document.head.appendChild(script);
    }

    const onLoad = () => setLoaded(true);
    script.addEventListener("load", onLoad);

    return () => {
      if (script) {
        script.removeEventListener("load", onLoad);
      }
    };
  }, []);

  return loaded;
};

export default function GPSMap({ order }) {
  const isLeafletLoaded = useLeafletLoaded();
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const riderMarkerRef = useRef(null);
  const routePathRef = useRef([]);

  const restName = order.restaurant?.name || "";
  const restCoords = REST_COORDS[restName] || DEFAULT_COORDS;
  const homeCoords = getHomeCoords(order._id, restCoords);

  const [distanceRemaining, setDistanceRemaining] = useState(0);
  const [eta, setEta] = useState(0);

  // Initialize Route
  useEffect(() => {
    routePathRef.current = generateRoutePath(restCoords, homeCoords);
  }, [order._id, restCoords, homeCoords]);

  // Setup Leaflet Map
  useEffect(() => {
    if (!isLeafletLoaded || !mapRef.current) return;

    const L = window.L;

    // Reset container if already initialized
    if (mapInstance.current) {
      mapInstance.current.remove();
    }

    // Initialize Map
    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
    }).setView(restCoords, 14);

    mapInstance.current = map;

    // Add Tile Layer (Sleek minimalist style)
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 19,
    }).addTo(map);

    // Zoom control in bottom right
    L.control.zoom({ position: "bottomright" }).addTo(map);

    // Define icons
    const createHtmlIcon = (bgColor, textColor, svgPath) => {
      return L.divIcon({
        className: "",
        html: `
          <div class="w-9 h-9 rounded-full ${bgColor} ${textColor} flex items-center justify-center shadow-lg border-2 border-white ring-2 ring-ink/20 transform hover:scale-110 transition duration-200">
            ${svgPath}
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });
    };

    const restaurantIcon = createHtmlIcon(
      "bg-turmeric",
      "text-white",
      `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>`
    );

    const homeIcon = createHtmlIcon(
      "bg-chili",
      "text-white",
      `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>`
    );

    const riderIcon = createHtmlIcon(
      "bg-ink",
      "text-turmeric",
      `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
        <path stroke-linecap="round" stroke-linejoin="round" d="M13 16V6a1 1 0 00-1-1H4m8 11H8m4-11V3h4l2 3h-3M8 12h8" />
      </svg>`
    );

    // Add Restaurant and Home markers
    L.marker(restCoords, { icon: restaurantIcon }).addTo(map).bindPopup("Kitchen: " + restName);
    L.marker(homeCoords, { icon: homeIcon }).addTo(map).bindPopup("Delivery Address");

    // Draw route line
    const routeLine = L.polyline(routePathRef.current, {
      color: "#8A9A93", // steel (muted)
      weight: 4,
      opacity: 0.6,
      dashArray: "5, 10",
    }).addTo(map);

    const activeRouteLine = L.polyline([], {
      color: "#C1442D", // chili (active)
      weight: 5,
      opacity: 0.9,
    }).addTo(map);

    // Initialise rider marker
    const startPoint = routePathRef.current[0];
    const riderMarker = L.marker(startPoint, { icon: riderIcon }).addTo(map);
    riderMarkerRef.current = riderMarker;

    // Fit map bounds to show full route
    const bounds = L.latLngBounds([restCoords, homeCoords]);
    map.fitBounds(bounds, { padding: [50, 50] });

    // Live animation handler
    let animationId = null;

    const animateRider = () => {
      const createdTime = new Date(order.createdAt).getTime();
      const secondsElapsed = Math.floor((Date.now() - createdTime) / 1000);

      let progress = 0;
      let statusStr = order.status;

      // Match status transition with map animation
      if (statusStr === "confirmed") {
        progress = 0;
      } else if (statusStr === "preparing") {
        progress = 0;
      } else if (statusStr === "out_for_delivery") {
        // Linear path progress based on elapsed seconds between 45s and 90s
        const outForDeliveryStart = 45;
        const outForDeliveryDuration = 45; // 45 seconds total travel
        if (secondsElapsed >= outForDeliveryStart + outForDeliveryDuration) {
          progress = 1.0;
        } else if (secondsElapsed >= outForDeliveryStart) {
          progress = (secondsElapsed - outForDeliveryStart) / outForDeliveryDuration;
        } else {
          progress = 0;
        }
      } else if (statusStr === "delivered") {
        progress = 1.0;
      }

      // Calculate matching waypoint along the route
      const totalPoints = routePathRef.current.length;
      const exactIndex = progress * (totalPoints - 1);
      const prevIndex = Math.floor(exactIndex);
      const nextIndex = Math.min(prevIndex + 1, totalPoints - 1);
      const ratio = exactIndex - prevIndex;

      const p1 = routePathRef.current[prevIndex];
      const p2 = routePathRef.current[nextIndex];

      // Interpolate coordinate
      const currentLat = p1[0] + (p2[0] - p1[0]) * ratio;
      const currentLng = p1[1] + (p2[1] - p1[1]) * ratio;
      const currentCoords = [currentLat, currentLng];

      // Update rider marker position
      riderMarker.setLatLng(currentCoords);

      // Update active (red) route trace up to current rider location
      const traveledPoints = routePathRef.current.slice(0, prevIndex + 1);
      traveledPoints.push(currentCoords);
      activeRouteLine.setLatLngs(traveledPoints);

      // Calculate distance remaining
      const riderLatLng = L.latLng(currentCoords);
      const destLatLng = L.latLng(homeCoords);
      const distance = riderLatLng.distanceTo(destLatLng);
      setDistanceRemaining(Math.round(distance));

      // Calculate live dynamic ETA
      // Assumes average speed of 10m/s (36 km/h)
      const remainingMinutes = Math.max(0, Math.ceil(distance / 600)); // ~600m per minute
      setEta(remainingMinutes);

      // Trigger next frame
      animationId = requestAnimationFrame(animateRider);
    };

    animateRider();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      map.remove();
      mapInstance.current = null;
    };
  }, [isLeafletLoaded, order._id, restName, restCoords, homeCoords, order.status, order.createdAt]);

  if (!isLeafletLoaded) {
    return (
      <div className="card h-64 flex items-center justify-center text-ink/40 bg-ink/5 select-none animate-pulse">
        <div className="flex flex-col items-center gap-2">
          <svg className="animate-spin h-5 w-5 text-turmeric" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-xs font-mono tracking-widest uppercase">Initializing live GPS...</span>
        </div>
      </div>
    );
  }

  // Delivery Partner Mock details
  const riderProfile = {
    name: "Subba Rao",
    phone: "9848022338",
    rating: "4.9★",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60",
  };

  return (
    <div className="flex flex-col gap-4 mt-6">
      {/* Map display */}
      <div className="card overflow-hidden relative border border-ink/15 shadow-sm">
        <div ref={mapRef} className="h-64 md:h-72 w-full z-10" />
        
        {/* Floating status card */}
        <div className="absolute top-4 left-4 z-20 bg-ink text-paper rounded-xl p-3 shadow-md max-w-[200px] border border-white/10 select-none">
          <p className="text-[10px] text-steel font-mono uppercase tracking-widest">Live Delivery</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-display font-bold text-white">{eta}</span>
            <span className="text-xs text-turmeric font-semibold">mins left</span>
          </div>
          <p className="text-[11px] text-steel mt-0.5">
            {distanceRemaining > 1000 
              ? `${(distanceRemaining / 1000).toFixed(1)} km remaining` 
              : `${distanceRemaining} meters remaining`}
          </p>
        </div>
      </div>

      {/* Delivery Partner Details card */}
      {order.status !== "delivered" && order.status !== "cancelled" && (
        <div className="card p-4 flex items-center justify-between border border-ink/10 bg-white/60 backdrop-blur">
          <div className="flex items-center gap-3">
            <img 
              src={riderProfile.avatar} 
              alt={riderProfile.name} 
              className="w-12 h-12 rounded-full object-cover border border-ink/10 shadow-sm"
            />
            <div>
              <p className="text-xs text-ink/50 font-medium">Your Delivery Partner</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="font-semibold text-sm text-ink leading-none">{riderProfile.name}</span>
                <span className="text-[10px] bg-leaf/10 text-leaf font-mono px-1 py-0.5 rounded leading-none">
                  {riderProfile.rating}
                </span>
              </div>
            </div>
          </div>
          <a 
            href={`tel:${riderProfile.phone}`}
            className="btn-ghost !px-3.5 !py-1.5 text-xs flex items-center gap-2 hover:border-turmeric group transition duration-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-ink/70 group-hover:text-turmeric transition" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <span>Call Partner</span>
          </a>
        </div>
      )}
    </div>
  );
}
