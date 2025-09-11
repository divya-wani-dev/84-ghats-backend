"use client";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Plus, Minus, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Ghat, UserProgress } from "@shared/schema";
import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { toast } from "@/hooks/use-toast";

const DEFAULT_RADIUS = 100; // meters

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// --- Helper Functions ---
const haversineDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const R = 6371e3;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
    Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const isInsideCircle = (
  userLat: number,
  userLng: number,
  ghatLat: number,
  ghatLng: number,
  radius: number = DEFAULT_RADIUS
) => {
  return haversineDistance(userLat, userLng, ghatLat, ghatLng) <= radius;
};

const getCircleArea = (radius: number = DEFAULT_RADIUS) =>
  Math.PI * radius * radius;

const createCustomIcon = (isVisited: boolean, isSelected: boolean, isHighlighted?: boolean) => {
  let color = "#fbbf24";
  if (isVisited) color = "#ff5100ff";
  if (isSelected) color = "#4ade80";
  if (isHighlighted) color = "#6eeb3dff";

  return L.divIcon({
    html: `
      <div class="relative">
        <div class="w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center" style="background-color: ${color}">
          <svg class="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"></path>
          </svg>
        </div>
      </div>
    `,
    className: "custom-marker",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

// --- User Location Marker ---
function UserLocationMarker({ location }: { location: { latitude: number; longitude: number } }) {
  if (!location.latitude || !location.longitude) return null;

  const userIcon = L.divIcon({
    html: `
      <div class="relative">
        <div class="w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
        <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-50"></div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    className: "",
  });

  return <Marker position={[location.latitude, location.longitude]} icon={userIcon} />;
}

// --- Map Updater ---
function MapUpdater({ center, zoom, followUser }: { center: [number, number]; zoom: number; followUser: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (followUser) map.setView(center, zoom, { animate: true });
  }, [center[0], center[1], zoom, followUser]);
  return null;
}

// --- Main Component ---
interface InteractiveMapProps {
  selectedGhat: Ghat | null;
  onGhatSelect: (ghat: Ghat) => void;
  manualLocation?: { lat: number; lng: number } | null;
  totalGhats: number;
  setCanPlayAudio: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function InteractiveMap({
  selectedGhat,
  onGhatSelect,
  manualLocation,
  totalGhats,
  setCanPlayAudio,
}: InteractiveMapProps) {
  const mapRef = useRef<L.Map>(null);

  const savedCoords = (() => {
    const raw = localStorage.getItem("manualCoords");
    return raw ? JSON.parse(raw) : null;
  })();

  const [mapCenter, setMapCenter] = useState<[number, number]>(
    savedCoords ? [savedCoords.lat, savedCoords.lng] : [0, 0]
  );
  const [mapZoom, setMapZoom] = useState(savedCoords?.zoom || 18);
  const [mapType, setMapType] = useState<"streets" | "satellite">("streets");
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [highlightedGhatId, setHighlightedGhatId] = useState<number | null>(null);
  const [activeGhatId, setActiveGhatId] = useState<number | null>(null);
  const [visitedGhats, setVisitedGhats] = useState<number[]>(() => {
    const saved = localStorage.getItem("visitedGhats");
    return saved ? JSON.parse(saved) : [];
  });
  const [followUser, setFollowUser] = useState(true);

  const [visitedCount, setVisitedCount] = useState(visitedGhats.length);

  const API_BASE =
    window.location.hostname.includes("ngrok-free.app")
      ? "https://9f77ee27ddb2.ngrok-free.app"
      : "http://localhost:5000";

  useEffect(() => {
    localStorage.setItem("visitedGhats", JSON.stringify(visitedGhats));
    setVisitedCount(visitedGhats.length);
  }, [visitedGhats]);

  const markGhatVisited = (ghatId: number) => {
    setVisitedGhats((prev) => (prev.includes(ghatId) ? prev : [...prev, ghatId]));
  };

  const { data: ghats = [], isLoading } = useQuery<Ghat[]>({
    queryKey: ["/api/ghats"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/ghats`);
      if (!res.ok) throw new Error("Failed to fetch ghats");
      return res.json();
    },
  });

  const { data: userProgress = [] } = useQuery<UserProgress[]>({
    queryKey: ["/api/progress", "current_user"],
  });

  const getVisitedStatus = (ghatId: number) =>
    visitedGhats.includes(ghatId) || userProgress.find((p) => p.ghatId === ghatId)?.visited || false;

  // ✅ Circle-based location processing
  const processLocation = (
    lat: number,
    lng: number,
    opts: { source?: "gps" | "manual" } = {}
  ) => {
    if (!ghats.length) return;

    let matchedGhat: Ghat | undefined;

    matchedGhat = ghats.find(
      (g) =>
        g.latitude &&
        g.longitude &&
        isInsideCircle(lat, lng, g.latitude, g.longitude, DEFAULT_RADIUS)
    );

    if (!matchedGhat) {
      toast({
        title: opts.source === "manual" ? "❌ Not Found" : "⚠️ Warning",
        description:
          opts.source === "manual"
            ? "No ghat near the entered coordinates."
            : "Outside sacred ghat area!",
        variant: "destructive",
      });
      setCanPlayAudio(false);
      setHighlightedGhatId(null);
      setActiveGhatId(null);
      return;
    }

    if (activeGhatId !== matchedGhat.id) {
      setHighlightedGhatId(matchedGhat.id);
      setActiveGhatId(matchedGhat.id);
      onGhatSelect(matchedGhat);
      markGhatVisited(matchedGhat.id);
      setCanPlayAudio(true);

      const area = getCircleArea(DEFAULT_RADIUS);
      toast({
        title: `✅ Entered ${matchedGhat.name}`,
        description: `Approx area: ${Math.round(area)} m²`,
      });

      window.dispatchEvent(
        new CustomEvent("autoPlayGhatAudio", {
          detail: { lat, lon: lng, forcePlay: opts.source === "manual" },
        })
      );
    }

    setMapCenter([lat, lng]);
    setMapZoom(16);
    localStorage.setItem("manualCoords", JSON.stringify({ lat, lng, zoom: 16 }));
  };

  // Manual / saved location effect
  useEffect(() => {
    if (manualLocation) processLocation(manualLocation.lat, manualLocation.lng, { source: "manual" });
    else if (savedCoords) processLocation(savedCoords.lat, savedCoords.lng, { source: "manual" });
  }, [manualLocation, ghats]);

  // GPS tracking
  useEffect(() => {
    if (!navigator.geolocation) return;
    const watcher = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ latitude, longitude });
        if (!manualLocation && !selectedGhat && followUser) {
          processLocation(latitude, longitude, { source: "gps" });
        }
      },
      (err) => console.warn("User denied geolocation.", err),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
    return () => navigator.geolocation.clearWatch(watcher);
  }, [manualLocation, selectedGhat, ghats, followUser]);

  // Selected ghat focus
  useEffect(() => {
    if (selectedGhat && selectedGhat.latitude && selectedGhat.longitude) {
      processLocation(selectedGhat.latitude, selectedGhat.longitude, { source: "manual" });
    }
  }, [selectedGhat]);

  if (isLoading) {
    return (
      <div className="rounded-3xl p-6">
        <div className="h-96 flex items-center justify-center text-black">
          <div className="animate-pulse">
            <MapPin className="w-8 h-8 mb-2" />
            <p>Loading sacred map...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl p-6">
      {/* Header & Tile Switcher */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-black flex items-center">
          <MapPin className="mr-3" /> Sacred Ghat Map
        </h2>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={mapType === "streets" ? "default" : "outline"}
            onClick={() => setMapType("streets")}
            className="text-xs"
          >
            Street View
          </Button>

          <Button
            size="sm"
            variant={mapType === "satellite" ? "default" : "outline"}
            onClick={() => setMapType("satellite")}
            className="text-xs"
          >
            Satellite
          </Button>
        </div>
      </div>

      {/* Map */}
      <div className="relative rounded-2xl overflow-hidden mb-4">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          style={{ height: "400px", width: "100%" }}
          whenCreated={(map) => (mapRef.current = map)}
        >
          <TileLayer
            key={mapType} // this forces React Leaflet to reload the layer when mapType changes
            url={
              mapType === "satellite"
                ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            }
            attribution={
              mapType === "satellite"
                ? '&copy; <a href="https://www.esri.com/">ESRI</a>'
                : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            }
          />
          <MapUpdater center={mapCenter} zoom={mapZoom} followUser={followUser} />
          {ghats.map((ghat) => {
            if (!ghat.latitude || !ghat.longitude) return null;
            const isVisited = getVisitedStatus(ghat.id);
            const isSelected = selectedGhat?.id === ghat.id;
            const isHighlighted = highlightedGhatId === ghat.id;

            return (
              <Marker
                key={ghat.id}
                position={[ghat.latitude, ghat.longitude]}
                icon={createCustomIcon(isVisited, isSelected, isHighlighted)}
                eventHandlers={{
                  click: () => {
                    // 🔥 Directly use processLocation so toast + audio autoplay works
                    processLocation(ghat.latitude!, ghat.longitude!, { source: "manual" });
                  },
                }}
              >
                <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                  <strong>{ghat.name}</strong>
                </Tooltip>
              </Marker>
            );
          })}

          {userLocation && <UserLocationMarker location={userLocation} />}
        </MapContainer>

        {/* Controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <Button
            size="sm"
            className="bg-white/90 hover:bg-white text-gray-800 shadow-lg"
            onClick={() => {
              if (userLocation) setMapCenter([userLocation.latitude, userLocation.longitude]);
              setMapZoom(18);
              setFollowUser(true);
            }}
            disabled={!userLocation}
            title="Center on your location"
          >
            <Navigation className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            className="bg-white/90 hover:bg-white text-gray-800 shadow-lg"
            onClick={() => setMapZoom((z: number) => Math.min(z + 1, 18))}
            title="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            className="bg-white/90 hover:bg-white text-gray-800 shadow-lg"
            onClick={() => setMapZoom((z: number) => Math.max(z - 1, 3))}
            title="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/10 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-sacred-coral">{visitedCount}</div>
          <div className="text-blue-200 text-sm">Ghats Visited</div>
        </div>
        <div className="bg-white/10 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-sacred-coral">{totalGhats - visitedCount}</div>
          <div className="text-blue-200 text-sm">Remaining</div>
        </div>
      </div>
    </div>
  );
}
