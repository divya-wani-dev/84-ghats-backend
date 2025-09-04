// "use client";
// import { useQuery } from "@tanstack/react-query";
// import { MapPin, Plus, Minus, Navigation } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import type { Ghat, UserProgress } from "@shared/schema";
// import { useState, useEffect, useRef } from "react";
// import { MapContainer, TileLayer, Marker, Popup, Tooltip } from "react-leaflet";
// import L, { Map as LeafletMap } from "leaflet";
// import "leaflet/dist/leaflet.css";
// import { ghatPolygons } from "@/data/ghatPolygons";
// import { toast } from "@/hooks/use-toast";

// // Fix default marker icons
// delete (L.Icon.Default.prototype as any)._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
//   iconUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
//   shadowUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
// });

// // Haversine distance calculator
// function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
//   const R = 6371000;
//   const dLat = ((lat2 - lat1) * Math.PI) / 180;
//   const dLon = ((lon2 - lon1) * Math.PI) / 180;
//   const a =
//     Math.sin(dLat / 2) ** 2 +
//     Math.cos((lat1 * Math.PI) / 180) *
//       Math.cos((lat2 * Math.PI) / 180) *
//       Math.sin(dLon / 2) ** 2;
//   return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
// }

// // Point in polygon helper
// function pointInPolygon(point: [number, number], polygon: [number, number][]) {
//   const [py, px] = point;
//   let inside = false;
//   for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
//     const [yi, xi] = polygon[i];
//     const [yj, xj] = polygon[j];
//     const intersect =
//       yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
//     if (intersect) inside = !inside;
//   }
//   return inside;
// }

// // Custom marker icons
// const createCustomIcon = (
//   isVisited: boolean,
//   isSelected: boolean,
//   isHighlighted?: boolean
// ) => {
//   let color = "#fbbf24";
//   if (isVisited) color = "#4ade80";
//   if (isSelected) color = "#ff6b6b";
//   if (isHighlighted) color = "#ff0000";

//   return L.divIcon({
//     html: `
//       <div class="relative">
//         <div class="w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center" style="background-color: ${color}">
//           <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
//             <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"></path>
//           </svg>
//         </div>
//       </div>
//     `,
//     className: "custom-marker",
//     iconSize: [32, 32],
//     iconAnchor: [16, 32],
//     popupAnchor: [0, -32],
//   });
// };

// // User marker
// function UserLocationMarker({
//   location,
// }: {
//   location: { latitude: number; longitude: number };
// }) {
//   const userIcon = L.divIcon({
//     html: `
//       <div class="relative">
//         <div class="w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
//         <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
//       </div>
//     `,
//     className: "user-location-marker",
//     iconSize: [24, 24],
//     iconAnchor: [12, 12],
//   });

//   return (
//     <Marker position={[location.latitude, location.longitude]} icon={userIcon}>
//       <Popup>
//         <div className="text-sm">
//           Lat: {location.latitude.toFixed(4)}, Lng: {location.longitude.toFixed(4)}
//         </div>
//       </Popup>
//     </Marker>
//   );
// }

// interface InteractiveMapProps {
//   selectedGhat: Ghat | null;
//   onGhatSelect: (ghat: Ghat) => void;
//   manualLocation?: { lat: number; lng: number } | null;
//   tourMode: string;
//   totalGhats: number;
//   setCanPlayAudio: (value: boolean) => void;
// }

// export default function InteractiveMap({
//   selectedGhat,
//   onGhatSelect,
//   manualLocation,
//   totalGhats,
//   setCanPlayAudio,
// }: InteractiveMapProps) {
//   const savedCoords = (() => {
//     const raw = localStorage.getItem("manualCoords");
//     return raw ? JSON.parse(raw) : null;
//   })();

//   const [mapCenter, setMapCenter] = useState<[number, number]>(
//     savedCoords ? [savedCoords.lat, savedCoords.lng] : [0, 0]
//   );
//   const [mapZoom, setMapZoom] = useState(savedCoords?.zoom || 13);
//   const [mapType, setMapType] = useState<"streets" | "satellite">("streets");
//   const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
//   const [highlightedGhatId, setHighlightedGhatId] = useState<number | null>(null);
//   const [isOutsideGhat, setIsOutsideGhat] = useState(false);
//   const mapRef = useRef<LeafletMap | null>(null);

//   const [visitedGhats, setVisitedGhats] = useState<number[]>(() => {
//     const saved = localStorage.getItem("visitedGhats");
//     return saved ? JSON.parse(saved) : [];
//   });
//   const [visitedCount, setVisitedCount] = useState(visitedGhats.length);

//   useEffect(() => {
//     localStorage.setItem("visitedGhats", JSON.stringify(visitedGhats));
//     setVisitedCount(visitedGhats.length);
//   }, [visitedGhats]);

//   const markGhatVisited = (ghatId: number) => {
//     setVisitedGhats((prev) => (prev.includes(ghatId) ? prev : [...prev, ghatId]));
//   };

//   const { data: ghats = [], isLoading } = useQuery<Ghat[]>({
//     queryKey: ["/api/ghats"],
//     queryFn: async () => {
//       const response = await fetch("http://localhost:5000/api/ghats");
//       if (!response.ok) throw new Error("Failed to fetch ghats");
//       return response.json();
//     },
//   });

//   const { data: userProgress = [] } = useQuery<UserProgress[]>({
//     queryKey: ["/api/progress", "current_user"],
//   });

//   const getVisitedStatus = (ghatId: number) =>
//     visitedGhats.includes(ghatId) || userProgress.find((p) => p.ghatId === ghatId)?.visited || false;

//   // Process location (manual/GPS)
//   const processLocation = (lat: number, lng: number) => {
//     if (!ghats || ghats.length === 0 || !mapRef.current) return;
//     const point: [number, number] = [lat, lng];

//     const matchedPoly = ghatPolygons.find((poly) => pointInPolygon(point, poly.coordinates));
//     if (!matchedPoly) {
//       if (!isOutsideGhat) {
//         toast({
//           title: "⚠️ Warning",
//           description: "You have moved outside the sacred ghat area!",
//           variant: "destructive",
//         });
//         setIsOutsideGhat(true);
//       }
//       setHighlightedGhatId(null);
//       setCanPlayAudio(false);
//       mapRef.current.setView([lat, lng], 16, { animate: true });
//       return;
//     }

//     if (isOutsideGhat) setIsOutsideGhat(false);
//     setCanPlayAudio(true);

//     const matchedGhat = ghats.find((g) => g.name === matchedPoly.name);
//     if (!matchedGhat) return;

//     setHighlightedGhatId(matchedGhat.id);
//     onGhatSelect(matchedGhat);
//     markGhatVisited(matchedGhat.id);
//     mapRef.current.setView([matchedGhat.latitude, matchedGhat.longitude], 16, { animate: true });
//   };

//   // Manual location
//   useEffect(() => {
//     if (manualLocation) processLocation(manualLocation.lat, manualLocation.lng);
//   }, [manualLocation, ghats]);

//   // GPS tracking
//   useEffect(() => {
//     if (!navigator.geolocation) return;
//     const watcher = navigator.geolocation.watchPosition(
//       (pos) => {
//         const { latitude, longitude } = pos.coords;
//         setUserLocation({ latitude, longitude });
//         localStorage.setItem(
//           "manualCoords",
//           JSON.stringify({ lat: latitude, lng: longitude, zoom: mapZoom })
//         );
//         if (!manualLocation && !selectedGhat) processLocation(latitude, longitude);
//       },
//       (err) => console.warn("User denied geolocation.", err),
//       { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
//     );
//     return () => navigator.geolocation.clearWatch(watcher);
//   }, [manualLocation, selectedGhat, mapZoom]);

//   // Selected ghat focus
//   useEffect(() => {
//     if (!selectedGhat || !selectedGhat.latitude || !selectedGhat.longitude || !mapRef.current) return;
//     mapRef.current.setView([selectedGhat.latitude, selectedGhat.longitude], 16, { animate: true });
//     markGhatVisited(selectedGhat.id);
//     localStorage.setItem(
//       "manualCoords",
//       JSON.stringify({ lat: selectedGhat.latitude, lng: selectedGhat.longitude, zoom: 16 })
//     );
//   }, [selectedGhat]);

//   const centerOnUser = () => {
//     if (userLocation && mapRef.current) {
//       mapRef.current.setView([userLocation.latitude, userLocation.longitude], 15, { animate: true });
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="glass-effect rounded-3xl p-6">
//         <div className="h-96 flex items-center justify-center text-white">
//           <div className="animate-pulse">
//             <MapPin className="w-8 h-8 mb-2" />
//             <p>Loading sacred map...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="glass-effect rounded-2xl p-6">
//       <div className="flex justify-between items-center mb-4">
//         <h2 className="text-xl font-semibold text-white flex items-center">
//           <MapPin className="mr-3" /> Sacred Ghat Map
//         </h2>
//         <div className="flex gap-2">
//           <Button size="sm" variant={mapType === "streets" ? "default" : "outline"} onClick={() => setMapType("streets")} className="text-xs">Streets</Button>
//           <Button size="sm" variant={mapType === "satellite" ? "default" : "outline"} onClick={() => setMapType("satellite")} className="text-xs">Satellite</Button>
//         </div>
//       </div>

//       <div className="relative rounded-2xl overflow-hidden mb-4">
//         <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: "400px", width: "100%" }} whenReady={(e: any) => mapRef.current = e.target}>
//           <TileLayer
//             url={mapType === "satellite" ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}
//             attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
//           />
//           {ghats.map((ghat) => {
//             if (!ghat.latitude || !ghat.longitude) return null;
//             const isVisited = getVisitedStatus(ghat.id);
//             const isSelected = selectedGhat?.id === ghat.id;
//             const isHighlighted = highlightedGhatId === ghat.id;
//             return (
//               <Marker
//                 key={ghat.id}
//                 position={[ghat.latitude, ghat.longitude]}
//                 icon={createCustomIcon(isVisited, isSelected, isHighlighted)}
//                 eventHandlers={{
//                   click: () => {
//                     const currentPoint: [number, number] | null = manualLocation
//                       ? [manualLocation.lat, manualLocation.lng]
//                       : userLocation
//                         ? [userLocation.latitude, userLocation.longitude]
//                         : null;

//                     if (!currentPoint) return;

//                     const polygonCoords = ghatPolygons.find(p => p.name === ghat.name)?.coordinates || [];

//                     if (!pointInPolygon(currentPoint, polygonCoords)) {
//                       toast({
//                         title: "⚠️ Warning",
//                         description: "You must be inside the sacred ghat area to play audio!",
//                         variant: "destructive",
//                       });
//                       setCanPlayAudio(false);
//                       return;
//                     }

//                     onGhatSelect(ghat);
//                     markGhatVisited(ghat.id);
//                     setCanPlayAudio(true);
//                   },
//                 }}
//               >
//                 <Tooltip direction="top" offset={[0, -20]} opacity={1}>
//                   <strong>{ghat.name}</strong>
//                 </Tooltip>
//               </Marker>
//             );
//           })}
//           {userLocation && <UserLocationMarker location={userLocation} />}
//         </MapContainer>

//         <div className="absolute top-4 right-4 flex flex-col gap-2">
//           <Button size="sm" className="bg-white/90 hover:bg-white text-gray-800 shadow-lg" onClick={centerOnUser} disabled={!userLocation} title="Center on your location">
//             <Navigation className="h-4 w-4" />
//           </Button>
//           <Button size="sm" className="bg-white/90 hover:bg-white text-gray-800 shadow-lg" onClick={() => mapRef.current && mapRef.current.setZoom(Math.min(mapRef.current.getZoom() + 1, 18))} title="Zoom in"><Plus className="h-4 w-4" /></Button>
//           <Button size="sm" className="bg-white/90 hover:bg-white text-gray-800 shadow-lg" onClick={() => mapRef.current && mapRef.current.setZoom(Math.max(mapRef.current.getZoom() - 1, 3))} title="Zoom out"><Minus className="h-4 w-4" /></Button>
//         </div>
//       </div>

//       <div className="grid grid-cols-2 gap-4">
//         <div className="bg-white/10 rounded-xl p-4 text-center">
//           <div className="text-2xl font-bold text-sacred-coral">{visitedCount}</div>
//           <div className="text-blue-200 text-sm">Ghats Visited</div>
//         </div>
//         <div className="bg-white/10 rounded-xl p-4 text-center">
//           <div className="text-2xl font-bold text-sacred-coral">{totalGhats - visitedCount}</div>
//           <div className="text-blue-200 text-sm">Remaining</div>
//         </div>
//       </div>
//     </div>
//   );
// }


"use client";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Plus, Minus, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Ghat, UserProgress } from "@shared/schema";
import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Tooltip } from "react-leaflet";
import L, { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { ghatPolygons } from "@/data/ghatPolygons";
import { toast } from "@/hooks/use-toast";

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

// Point in polygon helper
function pointInPolygon(point: [number, number], polygon: [number, number][]) {
  const [py, px] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i];
    const [yj, xj] = polygon[j];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// Custom marker icons
const createCustomIcon = (
  isVisited: boolean,
  isSelected: boolean,
  isHighlighted?: boolean
) => {
  let color = "#fbbf24";
  if (isVisited) color = "#4ade80";
  if (isSelected) color = "#ff6b6b";
  if (isHighlighted) color = "#ff0000";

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

// User marker
function UserLocationMarker({
  location,
}: {
  location: { latitude: number; longitude: number };
}) {
  const userIcon = L.divIcon({
    html: `
      <div class="relative">
        <div class="w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
        <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
      </div>
    `,
    className: "user-location-marker",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

  return (
    <Marker position={[location.latitude, location.longitude]} icon={userIcon}>
      <Popup>
        <div className="text-sm">
          Lat: {location.latitude.toFixed(4)}, Lng: {location.longitude.toFixed(4)}
        </div>
      </Popup>
    </Marker>
  );
}

interface InteractiveMapProps {
  selectedGhat: Ghat | null;
  onGhatSelect: (ghat: Ghat) => void;
  manualLocation?: { lat: number; lng: number } | null;
  tourMode: string;
  totalGhats: number;
  setCanPlayAudio: (value: boolean) => void;
}

export default function InteractiveMap({
  selectedGhat,
  onGhatSelect,
  manualLocation,
  totalGhats,
  setCanPlayAudio,
}: InteractiveMapProps) {
  const savedCoords = (() => {
    const raw = localStorage.getItem("manualCoords");
    return raw ? JSON.parse(raw) : null;
  })();

  const [mapCenter, setMapCenter] = useState<[number, number]>(
    savedCoords ? [savedCoords.lat, savedCoords.lng] : [0, 0]
  );
  const [mapZoom, setMapZoom] = useState(savedCoords?.zoom || 13);
  const [mapType, setMapType] = useState<"streets" | "satellite">("streets");
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [highlightedGhatId, setHighlightedGhatId] = useState<number | null>(null);
  const [isOutsideGhat, setIsOutsideGhat] = useState(false);
  const [activeGhatId, setActiveGhatId] = useState<number | null>(null); // 🔑 track current audio ghat
  const mapRef = useRef<LeafletMap | null>(null);

  const [visitedGhats, setVisitedGhats] = useState<number[]>(() => {
    const saved = localStorage.getItem("visitedGhats");
    return saved ? JSON.parse(saved) : [];
  });
  const [visitedCount, setVisitedCount] = useState(visitedGhats.length);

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
      const response = await fetch("http://localhost:5000/api/ghats");
      if (!response.ok) throw new Error("Failed to fetch ghats");
      return response.json();
    },
  });

  const { data: userProgress = [] } = useQuery<UserProgress[]>({
    queryKey: ["/api/progress", "current_user"],
  });

  const getVisitedStatus = (ghatId: number) =>
    visitedGhats.includes(ghatId) || userProgress.find((p) => p.ghatId === ghatId)?.visited || false;

  // Helper: check if two points are within ~100m
  function isNearby(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number,
    thresholdMeters = 100
  ) {
    const R = 6371e3; // radius Earth meters
    const toRad = (d: number) => (d * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance <= thresholdMeters;
  }

  // Process location (manual/GPS)
  const processLocation = (
    lat: number,
    lng: number,
    opts: { source?: "gps" | "manual" } = {}
  ) => {
    if (!ghats || ghats.length === 0 || !mapRef.current) return;

    let matchedGhat: Ghat | undefined;

    if (opts.source === "manual") {
      // Manual entry: find closest ghat within 100m
      matchedGhat = ghats.find(
        (g) =>
          g.latitude &&
          g.longitude &&
          isNearby(g.latitude, g.longitude, lat, lng, 100)
      );

      if (!matchedGhat) {
        toast({
          title: "❌ Not Found",
          description: "No ghat found near the entered coordinates.",
          variant: "destructive",
        });
        setCanPlayAudio(false);
        setHighlightedGhatId(null);
        setActiveGhatId(null);
        return;
      }
    } else {
      // GPS entry: find polygon match
      const point: [number, number] = [lat, lng];
      const matchedPoly = ghatPolygons.find((poly) =>
        pointInPolygon(point, poly.coordinates)
      );

      if (!matchedPoly) {
        if (!isOutsideGhat) {
          // toast({
          //   title: "⚠️ Warning",
          //   description: "You have moved outside the sacred ghat area!",
          //   variant: "destructive",
          // });
          setIsOutsideGhat(true);
        }
        setHighlightedGhatId(null);
        setCanPlayAudio(false);
        setActiveGhatId(null);
        return;
      }

      if (isOutsideGhat) setIsOutsideGhat(false);

      matchedGhat = ghats.find((g) => g.name === matchedPoly.name);
      if (!matchedGhat) return;
    }

    // ✅ At this point we have a matched ghat (manual or GPS)
    if (activeGhatId !== matchedGhat.id) {
      setHighlightedGhatId(matchedGhat.id);
      setActiveGhatId(matchedGhat.id);
      onGhatSelect(matchedGhat);
      markGhatVisited(matchedGhat.id);
      setCanPlayAudio(true);

      // Trigger audio playback
      window.dispatchEvent(
        new CustomEvent("autoPlayGhatAudio", {
          detail: { lat, lon: lng, forcePlay: opts.source === "manual" },
        })
      );
    }

    mapRef.current.setView([lat, lng], 16, { animate: true });
  };

  // GPS tracking
  useEffect(() => {
    if (!navigator.geolocation) return;
    const watcher = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
          console.log("📍 Current Location:", {
        latitude,
        longitude,
        timestamp: new Date().toLocaleTimeString(),
      });
        setUserLocation({ latitude, longitude });
        localStorage.setItem(
          "manualCoords",
          JSON.stringify({ lat: latitude, lng: longitude, zoom: mapZoom })
        );
        if (!manualLocation && !selectedGhat) processLocation(latitude, longitude);
      },
      (err) => console.warn("User denied geolocation.", err),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
    return () => navigator.geolocation.clearWatch(watcher);
  }, [manualLocation, selectedGhat, mapZoom]);

  // 🔑 Re-check every 10 seconds for ghat switching
  useEffect(() => {
    if (!userLocation) return;
    const interval = setInterval(() => {
      processLocation(userLocation.latitude, userLocation.longitude);
    }, 10000); // 10s
    return () => clearInterval(interval);
  }, [userLocation, ghats, activeGhatId]);

  // Selected ghat focus
  useEffect(() => {
    if (!selectedGhat || !selectedGhat.latitude || !selectedGhat.longitude || !mapRef.current) return;
    mapRef.current.setView([selectedGhat.latitude, selectedGhat.longitude], 16, { animate: true });
    markGhatVisited(selectedGhat.id);
    localStorage.setItem(
      "manualCoords",
      JSON.stringify({ lat: selectedGhat.latitude, lng: selectedGhat.longitude, zoom: 16 })
    );
  }, [selectedGhat]);

  const centerOnUser = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.setView([userLocation.latitude, userLocation.longitude], 15, { animate: true });
    }
  };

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
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-black flex items-center">
          <MapPin className="mr-3" /> Sacred Ghat Map
        </h2>
        <div className="flex gap-2">
          <Button size="sm" variant={mapType === "streets" ? "default" : "outline"} onClick={() => setMapType("streets")} className="text-xs">Streets</Button>
          <Button size="sm" variant={mapType === "satellite" ? "default" : "outline"} onClick={() => setMapType("satellite")} className="text-xs">Satellite</Button>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden mb-4">
        <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: "400px", width: "100%" }} whenReady={(e: any) => mapRef.current = e.target}>
          <TileLayer
            url={mapType === "satellite" ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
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
                    const currentPoint: [number, number] | null = manualLocation
                      ? [manualLocation.lat, manualLocation.lng]
                      : userLocation
                        ? [userLocation.latitude, userLocation.longitude]
                        : null;

                    if (!currentPoint) return;

                    const polygonCoords = ghatPolygons.find(p => p.name === ghat.name)?.coordinates || [];

                    if (!pointInPolygon(currentPoint, polygonCoords)) {
                      toast({
                        title: "⚠️ Warning",
                        description: "You must be inside the sacred ghat area to play audio!",
                        variant: "destructive",
                      });
                      setCanPlayAudio(false);
                      return;
                    }

                    onGhatSelect(ghat);
                    markGhatVisited(ghat.id);
                    setCanPlayAudio(true);
                    setActiveGhatId(ghat.id); // manual selection also sets active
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

        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <Button size="sm" className="bg-white/90 hover:bg-white text-gray-800 shadow-lg" onClick={centerOnUser} disabled={!userLocation} title="Center on your location">
            <Navigation className="h-4 w-4" />
          </Button>
          <Button size="sm" className="bg-white/90 hover:bg-white text-gray-800 shadow-lg" onClick={() => mapRef.current && mapRef.current.setZoom(Math.min(mapRef.current.getZoom() + 1, 18))} title="Zoom in"><Plus className="h-4 w-4" /></Button>
          <Button size="sm" className="bg-white/90 hover:bg-white text-gray-800 shadow-lg" onClick={() => mapRef.current && mapRef.current.setZoom(Math.max(mapRef.current.getZoom() - 1, 3))} title="Zoom out"><Minus className="h-4 w-4" /></Button>
        </div>
      </div>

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
