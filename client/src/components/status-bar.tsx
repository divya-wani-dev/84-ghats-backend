import { Wifi, MapPin, Headphones } from "lucide-react";

interface StatusBarProps {
  isOnline: boolean;
  gpsActive: boolean;
  accuracy?: number | null;
  offlineReady: boolean;
}

export default function StatusBar({ isOnline, gpsActive, accuracy, offlineReady }: StatusBarProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
      <div className="glass-effect rounded-xl p-4 text-center" data-testid="status-network">
        <div className="flex items-center justify-center mb-2">
          <Wifi className={`h-6 w-6 ${isOnline ? 'text-green-400' : 'text-red-400'}`} />
        </div>
        <div className="text-black font-medium">
          {isOnline ? 'Online' : 'Offline'}
        </div>
        <div className="text-blue-200 dark:text-[#adb5bd] text-sm">
          {isOnline ? 'All features available' : 'Limited features'}
        </div>
      </div>
      
      <div className="glass-effect rounded-xl p-4 text-center" data-testid="status-gps">
        <div className="flex items-center justify-center mb-2">
          <MapPin className={`h-6 w-6 ${gpsActive ? 'text-green-400 ' : 'text-gray-600 dark:text-[#adb5bd] '}`} />
        </div>
        <div className="text-black font-medium">
          {gpsActive ? 'GPS Active' : 'GPS Inactive'}
        </div>
        <div className="text-blue-200 dark:text-[#adb5bd] text-sm">
          {accuracy ? `Accuracy: ${accuracy}m` : 'No location data'}
        </div>
      </div>
      
      <div className="glass-effect rounded-xl p-4 text-center" data-testid="status-audio">
        <div className="flex items-center justify-center mb-2">
          <Headphones className="h-6 w-6 text-gray-600 dark:text-[#adb5bd]" />
        </div>
        <div className="text-black font-medium">Audio Ready</div>
        <div className="text-blue-200 dark:text-[#adb5bd] text-sm">
          {offlineReady ? 'Cached: 84/84 ghats' : 'Online streaming'}
        </div>
      </div>
    </div>
  );
}
