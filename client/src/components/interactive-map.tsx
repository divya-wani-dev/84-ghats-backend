import { useQuery } from "@tanstack/react-query";
import { MapPin, Plus, Minus, Crosshair } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Ghat, UserProgress } from "@shared/schema";

interface InteractiveMapProps {
  selectedGhat: number | null;
  onGhatSelect: (ghatId: number) => void;
  userLocation?: { latitude: number; longitude: number } | null;
}

export default function InteractiveMap({ selectedGhat, onGhatSelect, userLocation }: InteractiveMapProps) {
  const { data: ghats = [], isLoading } = useQuery<Ghat[]>({
    queryKey: ["/api/ghats"],
  });

  const { data: userProgress = [] } = useQuery<UserProgress[]>({
    queryKey: ["/api/progress", "current_user"],
  });

  const getVisitedStatus = (ghatId: number) => {
    const progress = userProgress.find((p) => p.ghatId === ghatId);
    return progress?.visited || false;
  };

  const getGhatMarkerStyle = (ghatId: number) => {
    const base = "absolute w-3 h-3 border-2 border-white rounded-full cursor-pointer transition-all duration-300 hover:scale-150 hover:shadow-lg";
    
    if (ghatId === selectedGhat) {
      return `${base} bg-sacred-coral scale-125 animate-pulse`;
    }
    
    if (getVisitedStatus(ghatId)) {
      return `${base} bg-green-400`;
    }
    
    return `${base} bg-sacred-gold`;
  };

  // Mock ghat positions for visualization
  const getGhatPosition = (index: number) => {
    const positions = [
      { top: '20%', left: '15%' },
      { top: '25%', left: '25%' },
      { top: '30%', left: '35%' },
      { top: '35%', left: '45%' },
      { top: '40%', left: '55%' },
      { top: '45%', left: '65%' },
      { top: '50%', left: '75%' },
      { top: '55%', left: '85%' },
    ];
    return positions[index % positions.length];
  };

  if (isLoading) {
    return (
      <div className="glass-effect rounded-3xl p-6">
        <div className="h-96 flex items-center justify-center">
          <div className="text-white">Loading map...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-effect rounded-3xl p-6" data-testid="map-container">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
        <MapPin className="mr-3 text-sacred-gold" />
        Sacred Ghat Map
      </h2>
      
      <div className="relative h-96 rounded-2xl overflow-hidden mb-4 bg-gradient-to-br from-sacred-blue to-sacred-purple">
        {/* River Ganges visualization */}
        <div className="absolute inset-0 opacity-60">
          <div className="w-full h-full bg-gradient-to-b from-blue-400/30 to-blue-600/50"></div>
        </div>
        
        {/* Ghat markers */}
        {ghats.map((ghat: any, index: number) => {
          const position = getGhatPosition(index);
          return (
            <div
              key={ghat.id}
              className={getGhatMarkerStyle(ghat.id)}
              style={position}
              onClick={() => onGhatSelect(ghat.id)}
              title={`${ghat.name} (${ghat.hindiName})`}
              data-testid={`marker-ghat-${ghat.id}`}
            />
          );
        })}
        
        {/* User location indicator */}
        {userLocation && (
          <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg px-3 py-2 text-white">
            <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
            <span className="text-sm">Your Location</span>
          </div>
        )}
        
        {/* Map controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <Button
            size="sm"
            className="bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white/30 text-white p-2"
            data-testid="button-zoom-in"
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            className="bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white/30 text-white p-2"
            data-testid="button-zoom-out"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            className="bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white/30 text-white p-2"
            data-testid="button-center-location"
          >
            <Crosshair className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/10 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-sacred-gold">
            {userProgress.filter((p: any) => p.visited).length}
          </div>
          <div className="text-blue-200 text-sm" data-testid="text-visited-count">Ghats Visited</div>
        </div>
        <div className="bg-white/10 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-sacred-coral">
            {ghats.length - userProgress.filter((p: any) => p.visited).length}
          </div>
          <div className="text-blue-200 text-sm" data-testid="text-remaining-count">Remaining</div>
        </div>
      </div>
    </div>
  );
}
