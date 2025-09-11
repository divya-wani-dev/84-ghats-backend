"use client";
import { useState, useEffect } from "react";
import EnhancedHeader from "@/components/enhanced-header";
import StatusBar from "@/components/status-bar";
import ControlPanel from "@/components/control-panel";
import InteractiveMap from "@/components/interactive-map";
import AudioPlayer from "@/components/audio-player";
import GhatBrowser from "@/components/ghat-browser";
import Analytics from "@/components/analytics";
import FeaturesPanel from "@/components/features-panel";
import Feedback from "@/components/feedback";
import AIChatbot from "@/components/ai-chatbot";
import TourismBooking from "@/components/tourism-booking";
import AdvancedFeatures from "@/components/advanced-features";
import SpiritualBackground from "@/components/spiritual-background";
import { useGPS } from "@/hooks/use-gps";
import { useOffline } from "@/hooks/use-offline";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { guidedTourOrder } from "@/data/guidedTourOrder";
import { Ghat } from "@shared/schema";

export default function Home() {
  const [selectedGhat, setSelectedGhat] = useState<Ghat | null>(() => {
    const saved = localStorage.getItem("selectedGhat");
    return saved ? JSON.parse(saved) : null;
  });
  const [visitedGhats, setVisitedGhats] = useState<number[]>(() => {
    const saved = localStorage.getItem("visitedGhats");
    return saved ? JSON.parse(saved) : [];
  });
  const [language, setLanguage] = useState("hindi");
  const [tourMode, setTourMode] = useState("auto");
  const [proximityRange, setProximityRange] = useState(50);
  const [userId] = useState(() => `user_${Date.now()}`);
  const [shouldGenerateAudio, setShouldGenerateAudio] = useState(false);
  const [manualLocation, setManualLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationAllowed, setLocationAllowed] = useState<boolean | null>(null);
  const [showLocationPopup, setShowLocationPopup] = useState(true);
  const { location, accuracy, isActive: gpsActive, requestPermission } = useGPS();
  const { isOnline, offlineReady } = useOffline();
  const [canPlayAudio, setCanPlayAudio] = useState(false);
  const [latestListeningTime, setLatestListeningTime] = useState(0);
  const [sessions, setSessions] = useState(() => {
    const saved = sessionStorage.getItem("sessions");
    return saved ? parseInt(saved, 10) : 0;
  });
  const API_BASE =
    window.location.hostname.includes("ngrok-free.app")
      ? "https://9f77ee27ddb2.ngrok-free.app"
      : "http://localhost:5000";

  const markGhatVisited = (ghatId: number) => {
    setVisitedGhats((prev) => (prev.includes(ghatId) ? prev : [...prev, ghatId]));
  };

  // Realtime GPS
  useEffect(() => {
    if (!navigator.geolocation) return;

    const watcher = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ latitude, longitude });

        // Autofill manual location if none selected
        if (!manualLocation && !selectedGhat) {
          setManualLocation({ lat: latitude, lng: longitude });
        }
      },
      (err) => console.error("❌ Geolocation error:", err),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 5000 }
    );

    return () => navigator.geolocation.clearWatch(watcher);
  }, []);

  // Fetch ghats
  const { data: ghatsData } = useQuery<Ghat[]>({
    queryKey: ["ghats"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/ghats`);
      if (!res.ok) throw new Error("Failed to fetch ghats");
      return res.json() as Promise<Ghat[]>;
    },
  });

  // Persist visitedGhats & selectedGhat
  useEffect(() => {
    localStorage.setItem("visitedGhats", JSON.stringify(visitedGhats));
  }, [visitedGhats]);

  useEffect(() => {
    if (selectedGhat) {
      localStorage.setItem("selectedGhat", JSON.stringify(selectedGhat));
    } else {
      localStorage.removeItem("selectedGhat");
    }
  }, [selectedGhat]);

  // Helper: distance in meters
  function getDistanceFromLatLonInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Auto-select nearest ghat & trigger audio
  useEffect(() => {
    if (!ghatsData) return;
    const currentLat = manualLocation?.lat ?? location?.latitude ?? currentLocation?.latitude;
    const currentLng = manualLocation?.lng ?? location?.longitude ?? currentLocation?.longitude;
    if (!currentLat || !currentLng) return;

    let nearestGhat: Ghat | null = null;
    let nearestDistance = Infinity;

    ghatsData.forEach((ghat) => {
      if (!ghat.latitude || !ghat.longitude) return;
      const distance = getDistanceFromLatLonInMeters(currentLat, currentLng, ghat.latitude, ghat.longitude);
      if (distance <= proximityRange && distance < nearestDistance) {
        nearestGhat = ghat;
        nearestDistance = distance;
      }
    });

    if (nearestGhat && selectedGhat?.id !== nearestGhat?.id){
  setSelectedGhat(nearestGhat);
  setShouldGenerateAudio(true);
  markGhatVisited(nearestGhat.id);

    }
  }, [manualLocation, currentLocation, location, ghatsData, proximityRange]);

  // Reset after triggering playback
  useEffect(() => {
    if (shouldGenerateAudio) setShouldGenerateAudio(false);
  }, [shouldGenerateAudio]);

  // Ghat selection handler
  const handleGhatSelect = (ghat: Ghat | null) => {
    setSelectedGhat(ghat);
    localStorage.setItem("lastSelectedGhat", JSON.stringify(ghat));
    if (ghat && !visitedGhats.includes(ghat.id)) {
      setVisitedGhats(prev => [...prev, ghat.id]);
    }
    setShouldGenerateAudio(true); // force audio
  };

  // Audio ended handler
  const handleAudioEnded = () => {
    setSessions(prev => {
      const updated = prev + 1;
      sessionStorage.setItem("sessions", updated.toString());
      return updated;
    });

    if (tourMode === "guided" && ghatsData) {
      const nextIndex = guidedTourOrder.findIndex(id => id === selectedGhat?.id) + 1;
      if (nextIndex < guidedTourOrder.length) {
        const nextGhat = ghatsData.find(g => g.id === guidedTourOrder[nextIndex]);
        if (nextGhat) handleGhatSelect(nextGhat);
      }
    }
  };

  // Popup handlers
  const handleAllow = () => {
    setShowLocationPopup(false);
    setLocationAllowed(true);
    setCanPlayAudio(true);
    requestPermission();
  };

  return (
    <div className="min-h-screen font-inter relative">
      <SpiritualBackground />

      {showLocationPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-80 text-center shadow-lg">
            <h2 className="text-lg font-bold mb-2">Enable Location</h2>
            <p className="text-sm mb-4">
              Allow location access so we can auto-detect your position and play nearby ghats’ audio.
            </p>
            <div className="flex justify-center gap-4">
              <button
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                onClick={handleAllow}
              >
                Allow
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="container-professional relative z-10 section-padding">
        <EnhancedHeader />
        <StatusBar
          isOnline={isOnline}
          gpsActive={gpsActive}
          accuracy={accuracy}
          offlineReady={offlineReady}
        />

        <ControlPanel
          language={language}
          setLanguage={setLanguage}
          tourMode={tourMode}
          setTourMode={setTourMode}
          proximityRange={proximityRange}
          setProximityRange={setProximityRange}
          addManualLocation={(lat, lng) => {
            setManualLocation({ lat, lng });
            setShouldGenerateAudio(true);
          }}
          latitude={
            manualLocation?.lat ?? (
              locationAllowed
                ? (location?.latitude ?? currentLocation?.latitude)
                : undefined
            )
          }
          longitude={
            manualLocation?.lng ?? (
              locationAllowed
                ? (location?.longitude ?? currentLocation?.longitude)
                : undefined
            )
          }
        />

        <div className="grid-professional grid-2-col mt-6">
          <div className="professional-card glass-effect">
            <InteractiveMap
              selectedGhat={selectedGhat}
              onGhatSelect={handleGhatSelect}
              userLocation={location || currentLocation}
              setShouldGenerateAudio={setShouldGenerateAudio}
              manualLocation={manualLocation}
              tourMode={tourMode}
              visitedGhats={visitedGhats}
              totalGhats={ghatsData?.length || 0}
              setCanPlayAudio={setCanPlayAudio}
            />
          </div>

          <div className="professional-card glass-effect">
            {locationAllowed !== null && (
              <AudioPlayer
                selectedGhat={selectedGhat}
                language={language}
                // userId={userId}
                tourMode={tourMode}
                onEnded={handleAudioEnded}
                shouldGenerateAudio={shouldGenerateAudio}
                autoPlayEnabled={canPlayAudio && locationAllowed}
                forcePlay={shouldGenerateAudio}
                onProgress={setLatestListeningTime}
              />
            )}
          </div>
        </div>

        <GhatBrowser
          userId={userId}
          language={language}
        />
        <TourismBooking
          selectedGhat={selectedGhat}
          ghatName={selectedGhat ? `Ghat ${selectedGhat}` : undefined}
        />
        <span></span>
        <AdvancedFeatures userLocation={location || currentLocation} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
          <Analytics userId={userId} />
          <FeaturesPanel />
        </div>

        <Feedback userId={userId} selectedGhat={selectedGhat} />
      </div>

      <AIChatbot
        currentGhat={selectedGhat ? { id: selectedGhat.id, name: selectedGhat.name } : undefined}
        userLocation={location || currentLocation}
      />

      <div className="floating-btn">
        <Button
          size="lg"
          className="bg-red-500 hover:bg-red-600 rounded-full p-4 text-white shadow-2xl transition-all duration-300 hover:scale-110"
        >
          <Phone className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}
