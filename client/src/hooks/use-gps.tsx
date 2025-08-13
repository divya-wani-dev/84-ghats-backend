import { useState, useCallback, useEffect } from "react";

interface GPSLocation {
  latitude: number;
  longitude: number;
}

interface UseGPSReturn {
  location: GPSLocation | null;
  accuracy: number | null;
  isActive: boolean;
  error: string | null;
  requestPermission: () => void;
}

export function useGPS(): UseGPSReturn {
  const [location, setLocation] = useState<GPSLocation | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser");
      return;
    }

    setIsActive(true);
    setError(null);

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000, // 1 minute
    };

    const successCallback = (position: GeolocationPosition) => {
      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      setAccuracy(Math.round(position.coords.accuracy));
      setIsActive(true);
      setError(null);
    };

    const errorCallback = (error: GeolocationPositionError) => {
      setIsActive(false);
      switch (error.code) {
        case error.PERMISSION_DENIED:
          setError("Location access denied by user");
          break;
        case error.POSITION_UNAVAILABLE:
          setError("Location information unavailable");
          break;
        case error.TIMEOUT:
          setError("Location request timed out");
          break;
        default:
          setError("An unknown error occurred");
          break;
      }
    };

    // Get current position
    navigator.geolocation.getCurrentPosition(successCallback, errorCallback, options);

    // Watch position for continuous updates
    const watchId = navigator.geolocation.watchPosition(
      successCallback,
      errorCallback,
      options
    );

    // Cleanup function
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  useEffect(() => {
    // Auto-request permission on mount
    const timer = setTimeout(() => {
      requestPermission();
    }, 1000);

    return () => clearTimeout(timer);
  }, [requestPermission]);

  return {
    location,
    accuracy,
    isActive,
    error,
    requestPermission,
  };
}
