"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  Languages,
  Route,
  Clock,
  Download,
  RotateCcw,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ControlPanelProps {
  language: string;
  setLanguage: (language: string) => void;
  tourMode: string;
  setTourMode: (mode: string) => void;
  proximityRange: number;
  setProximityRange: (range: number) => void;
  addManualLocation: (lat: number, lng: number) => void; // ✅ parent callback
  latitude?: number | null; // ✅ can be null
  longitude?: number | null;
}

export default function ControlPanel({
  language,
  setLanguage,
  tourMode,
  setTourMode,
  proximityRange,
  setProximityRange,
  addManualLocation,
  latitude,
  longitude,
}: ControlPanelProps) {
  // Restore saved coordinates from localStorage
  const savedCoords = (() => {
    const raw = localStorage.getItem("manualCoords");
    return raw ? JSON.parse(raw) : null;
  })();

  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");

  // Sync props latitude/longitude with manual inputs
  useEffect(() => {
    if (latitude != null) setManualLat(latitude.toString());
    if (longitude != null) setManualLng(longitude.toString());
  }, [latitude, longitude]);

  // Restore from localStorage on mount
  useEffect(() => {
    if (savedCoords) {
      setManualLat(savedCoords.lat.toString());
      setManualLng(savedCoords.lng.toString());
    }
  }, []);

  const languages = [
    { value: "marathi", label: "Marathi" },
    { value: "hindi", label: "Hindi" },
    { value: "english", label: "English" },
    { value: "tamil", label: "Tamil" },
    { value: "telugu", label: "Telugu" },
    { value: "gujarati", label: "Gujarati" },
    { value: "kannada", label: "Kannada" },
    { value: "odia", label: "Odia" },
    { value: "malayalam", label: "Malayalam" },
    { value: "urdu", label: "Urdu" },
    { value: "french", label: "French" },
    { value: "german", label: "German" },
    { value: "spanish", label: "Spanish" },
    { value: "japanese", label: "Japanese" },
    { value: "korean", label: "Korean" },
  ];

  const tourModes = [
    { value: "auto", label: "🤖 Auto GPS Trigger" },
    { value: "manual", label: "👆 Manual Selection" },
    { value: "guided", label: "🗺️ Guided Tour" },
    { value: "custom", label: "⭐ Custom Route" },
  ];

  const proximityRanges = [
    { value: 25, label: "25 meters" },
    { value: 50, label: "50 meters" },
    { value: 100, label: "100 meters" },
    { value: 200, label: "200 meters" },
  ];

  // Manual location handler
  // const handleAddLocation = () => {
  //   const lat = parseFloat(manualLat);
  //   const lng = parseFloat(manualLng);
  //   if (!isNaN(lat) && !isNaN(lng)) {
  //     addManualLocation(lat, lng);
  //     localStorage.setItem("manualCoords", JSON.stringify({ lat, lng }));
  //   } else {
  //     alert("Please enter valid latitude and longitude values.");
  //   }
  // };

  const handleAddLocation = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);

    if (!isNaN(lat) && !isNaN(lng)) {
      // Save coords
      localStorage.setItem("manualCoords", JSON.stringify({ lat, lng }));

      // Call parent to update map & process polygon
      addManualLocation(lat, lng);

      // 🔑 Trigger audio autoplay logic immediately
      const event = new CustomEvent("manual-location-selected", {
        detail: { lat, lng },
      });
      window.dispatchEvent(event);
    } else {
      alert("Please enter valid latitude and longitude values.");
    }
  };

  // Reset function
  const handleReset = () => {
    localStorage.removeItem("visitedGhats");
    localStorage.removeItem("manualCoords");
    setManualLat("");
    setManualLng("");
    alert("Progress reset!");
  };

  return (
    <div className="glass-effect rounded-xl p-6 mt-6">
      <h2 className="text-xl font-semibold text-black mb-6 flex items-center">
        <Settings className="mr-3" />
        Audio Guide Settings
      </h2>

      {/* Language, Tour Mode, Proximity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Language Selector */}
        <div>
          <label className="block text-blue-200 font-medium mb-2">
            <Languages className="inline mr-2 h-4 w-4" />
            Language / भाषा
          </label>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-full bg-white border border-gray-300 text-gray-800 text-sm rounded-md shadow-sm">
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent className="bg-white border border-gray-200 shadow-lg rounded-md">
              {languages.map((lang) => (
                <SelectItem
                  key={lang.value}
                  value={lang.value}
                  className="cursor-pointer px-8 py-1.5 text-sm text-gray-700"
                >
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tour Mode Selector (originally commented) */}
        <div>
          <label className="block text-blue-200 font-medium mb-2">
            <Route className="inline mr-2 h-4 w-4" />
            Tour Mode
          </label>
          <Select value={tourMode} onValueChange={setTourMode}>
            <SelectTrigger className="w-full bg-white border border-gray-300 text-gray-800 text-sm rounded-md shadow-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white border border-gray-200 shadow-lg rounded-md">
              {tourModes.map((mode) => (
                <SelectItem key={mode.value} value={mode.value}>
                  {mode.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Auto-play Distance Selector (originally commented) */}
        <div>
          <label className="block text-blue-200 font-medium mb-2">
            <Clock className="inline mr-2 h-4 w-4" />
            Auto-play Distance
          </label>
          <Select
            value={proximityRange.toString()}
            onValueChange={(value) => setProximityRange(parseInt(value))}
          >
            <SelectTrigger className="w-full bg-white border border-gray-300 text-gray-800 text-sm rounded-md shadow-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white border border-gray-200 shadow-lg rounded-md">
              {proximityRanges.map((range) => (
                <SelectItem key={range.value} value={range.value.toString()}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Manual Location Inputs */}
        <div>
          <label className="block text-blue-200 font-medium flex items-center mb-2">
            <MapPin className="mr-2 h-4 w-4" />
            Add Manual Location
          </label>
          <div className="flex items-center gap-2 mt-1">
            <input
              type="number"
              placeholder="Latitude"
              value={manualLat}
              onChange={(e) => setManualLat(e.target.value)}
              className="px-2 py-1 rounded border border-gray/30 bg-gray/10 text-black w-32"
            />
            <input
              type="number"
              placeholder="Longitude"
              value={manualLng}
              onChange={(e) => setManualLng(e.target.value)}
              className="px-2 py-1 rounded border border-gray/30 bg-gray/10 text-black w-32"
            />
            <Button
              onClick={handleAddLocation}
              className="px-4 py-1 h-9 bg-black/50 border border-gray rounded text-white"
            >
              Add
            </Button>
          </div>
        </div>
      </div>

      {/* Alternative Manual Location Input (commented in original) */}
      {/* <div className="mt-6">
        <label className="block text-blue-200 font-medium mb-2 flex items-center">
          <MapPin className="mr-2 h-4 w-4" />
          Add Manual Location
        </label>
        <div className="flex gap-2 flex-wrap">
          <input
            type="number"
            placeholder="Latitude"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
            className="px-2 py-1 rounded border border-white/30 bg-white/10 text-white w-32"
          />
          <input
            type="number"
            placeholder="Longitude"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
            className="px-2 py-1 rounded border border-white/30 bg-white/10 text-white w-32"
          />
          <Button onClick={handleAddLocation} className="px-4 py-1">
            Add
          </Button>
        </div>
      </div> */}

      {/* Download & Reset Buttons */}
      <div className="flex flex-wrap gap-4 mt-6 rounded-lg">
        <Button className="bg-gradient-to-r rounded-xl text-white from-gray-600 to-gray-500 hover:from-gray-700 hover:to-gray-600 transition-all duration-300 hover:scale-105">
          <Download className="mr-2 h-4 w-4" />
          Download for Offline
        </Button>
        <Button
          onClick={handleReset}
          variant="secondary"
          className="bg-gradient-to-r rounded-xl from-gray-600 to-gray-500 hover:from-gray-700 hover:to-gray-600 transition-all duration-300 hover:scale-105"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset Progress
        </Button>
      </div>
    </div>
  );
}
