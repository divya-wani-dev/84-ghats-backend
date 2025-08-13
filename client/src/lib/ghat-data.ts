export interface GhatInfo {
  id: number;
  name: string;
  hindiName: string;
  description: string;
  coordinates: [number, number];
  category: string;
  significance: string;
  timings: string;
  accessibility: string;
  nearbyAttractions: string[];
}

export const GHAT_CATEGORIES = {
  MAIN: 'main',
  CREMATION: 'cremation',
  PEACEFUL: 'peaceful',
  ANCIENT: 'ancient',
  ROYAL: 'royal',
  SACRED: 'sacred',
  MODERN: 'modern',
  TEMPLE: 'temple',
} as const;

export const LANGUAGES = [
  { code: 'hindi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'english', name: 'English', flag: '🇬🇧' },
  { code: 'marathi', name: 'मराठी', flag: '🇮🇳' },
  { code: 'tamil', name: 'தமிழ்', flag: '🇮🇳' },
  { code: 'telugu', name: 'తెలుగు', flag: '🇮🇳' },
  { code: 'gujarati', name: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'kannada', name: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'malayalam', name: 'മലയാളം', flag: '🇮🇳' },
] as const;

export const TOUR_MODES = [
  { code: 'auto', name: '🤖 Auto GPS Trigger' },
  { code: 'manual', name: '👆 Manual Selection' },
  { code: 'guided', name: '🗺️ Guided Tour' },
  { code: 'custom', name: '⭐ Custom Route' },
] as const;

export const PROXIMITY_RANGES = [
  { value: 25, label: '25 meters' },
  { value: 50, label: '50 meters' },
  { value: 100, label: '100 meters' },
  { value: 200, label: '200 meters' },
] as const;

// Utility function to calculate distance between two coordinates
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in kilometers
  return distance * 1000; // Convert to meters
}

// Check if user is within proximity of a ghat
export function isWithinProximity(
  userLat: number,
  userLon: number,
  ghatLat: number,
  ghatLon: number,
  proximityRange: number
): boolean {
  const distance = calculateDistance(userLat, userLon, ghatLat, ghatLon);
  return distance <= proximityRange;
}
