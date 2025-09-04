import { useQuery } from "@tanstack/react-query";
import { MapPin, Clock, Cloud, Star, Compass, Target, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Ghat } from "@shared/schema";

interface SmartRecommendationsProps {
  userId: string;
  userLocation?: { latitude: number; longitude: number } | null;
  selectedGhat?: number | null;
  onGhatSelect: (ghatId: number) => void;
}

export default function SmartRecommendations({ 
  userId, 
  userLocation, 
  selectedGhat, 
  onGhatSelect 
}: SmartRecommendationsProps) {
  const currentHour = new Date().getHours();
  const timeOfDay = currentHour < 6 ? 'night' : currentHour < 12 ? 'morning' : currentHour < 18 ? 'afternoon' : 'evening';
  const weather = 'clear'; // In real app, this would come from weather API

  const { data: recommendations = [], isLoading } = useQuery<Ghat[]>({
    queryKey: ["/api/recommendations", userId, userLocation?.latitude, userLocation?.longitude, timeOfDay, weather],
    enabled: !!userId,
  });

  const getTimeMessage = () => {
    switch (timeOfDay) {
      case 'morning':
        return "Perfect time for peaceful meditation ghats";
      case 'afternoon':
        return "Great for exploring covered temple areas";
      case 'evening':
        return "Ideal for experiencing evening aarti ceremonies";
      default:
        return "Discover spiritual ghats for your journey";
    }
  };

  const getDistanceText = (ghat: Ghat) => {
    if (!userLocation) return null;
    
    const distance = Math.sqrt(
      Math.pow(ghat.latitude - userLocation.latitude, 2) + 
      Math.pow(ghat.longitude - userLocation.longitude, 2)
    ) * 111; // Rough km conversion
    
    if (distance < 1) return `${Math.round(distance * 1000)}m away`;
    return `${distance.toFixed(1)}km away`;
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'main': return <Star className="h-4 w-4" />;
      case 'sacred': return <Sparkles className="h-4 w-4" />;
      case 'peaceful': return <Compass className="h-4 w-4" />;
      default: return <MapPin className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'main': return 'bg-sacred-coral';
      case 'sacred': return 'bg-sacred-saffron';
      case 'peaceful': return 'bg-sacred-turquoise';
      default: return 'bg-sacred-purple';
    }
  };

  if (isLoading) {
    return (
      <Card className="glass-effect border-white/20 mt-8" data-testid="card-recommendations-loading">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Target className="h-5 w-5" />
            Smart Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white/10 rounded-lg h-32"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-effect border-gray/20 mt-8 rounded-xl" data-testid="card-smart-recommendations">
      <CardHeader>
        <CardTitle className="text-black flex items-center gap-2">
          <Target className="h-5 w-5 text-sacred-coral dark:text-[#adb5bd]" />
          Smart Recommendations
        </CardTitle>
        <div className="flex items-center gap-4 text-sm text-blue-200">
          <div className="flex items-center gap-2 dark:text-[#adb5bd]">
            <Clock className="h-4 w-4" />
            {getTimeMessage()}
          </div>
          {userLocation && (
            <div className="flex items-center gap-2 dark:text-[#adb5bd]">
              <MapPin className="h-4 w-4" />
              Location-based suggestions
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {recommendations.length === 0 ? (
          <div className="text-center py-8">
            <Sparkles className="h-12 w-12 text-sacred-saffron mx-auto mb-4" />
            <h3 className="text-white text-lg font-semibold mb-2">All Caught Up!</h3>
            <p className="text-blue-200 dark:text-[#adb5bd]">
              You've discovered many ghats! Continue exploring or revisit your favorites.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((ghat) => (
              <div
                key={ghat.id}
                className={`glass-effect rounded-lg p-4 border border-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer group ${
                  selectedGhat === ghat.id ? 'ring-2 ring-sacred-coral' : ''
                }`}
                onClick={() => onGhatSelect(ghat.id)}
                data-testid={`recommendation-card-${ghat.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-full ${getCategoryColor(ghat.category)}`}>
                      {getCategoryIcon(ghat.category)}
                    </div>
                    <Badge variant="outline" className="text-xs text-blue-200 border-blue-300">
                      {ghat.category}
                    </Badge>
                  </div>
                  {userLocation && (
                    <span className="text-xs text-blue-300">
                      {getDistanceText(ghat)}
                    </span>
                  )}
                </div>
                
                <h4 className="text-white font-semibold mb-1 group-hover:text-sacred-coral transition-colors">
                  {ghat.name}
                </h4>
                <p className="text-blue-200 text-sm mb-1">{ghat.hindiName}</p>
                
                <p className="text-blue-300 text-xs leading-relaxed mb-3 line-clamp-2">
                  {ghat.description}
                </p>
                
                <Button
                  size="sm"
                  className="w-full bg-gradient-to-r from-sacred-coral to-sacred-saffron hover:from-sacred-saffron hover:to-sacred-coral"
                  data-testid={`button-explore-ghat-${ghat.id}`}
                >
                  Explore Now
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}