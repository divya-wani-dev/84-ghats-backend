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
import SmartRecommendations from "@/components/smart-recommendations";
import AdvancedFeatures from "@/components/advanced-features";
import SpiritualBackground from "@/components/spiritual-background";
import { useGPS } from "@/hooks/use-gps";
import { useOffline } from "@/hooks/use-offline";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [selectedGhat, setSelectedGhat] = useState<number | null>(1);
  const [language, setLanguage] = useState("english");
  const [tourMode, setTourMode] = useState("auto");
  const [proximityRange, setProximityRange] = useState(50);
  const [userId] = useState(() => `user_${Date.now()}`);
  
  const { location, accuracy, isActive: gpsActive, requestPermission } = useGPS();
  const { isOnline, offlineReady } = useOffline();

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  const handleGhatSelect = (ghatId: number) => {
    setSelectedGhat(ghatId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 font-inter relative">
      <SpiritualBackground />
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
        />
        
        <div className="grid-professional grid-2-col mb-8">
          <div className="professional-card slide-up">
            <InteractiveMap
              selectedGhat={selectedGhat}
              onGhatSelect={handleGhatSelect}
              userLocation={location}
            />
          </div>
          
          <div className="professional-card slide-up" style={{ animationDelay: '0.2s' }}>
            <AudioPlayer
              ghatId={selectedGhat}
              language={language}
              userId={userId}
            />
          </div>
        </div>
        
        <GhatBrowser
          selectedGhat={selectedGhat}
          onGhatSelect={handleGhatSelect}
          userId={userId}
        />
        
        <SmartRecommendations 
          userId={userId}
          userLocation={location}
          selectedGhat={selectedGhat}
          onGhatSelect={handleGhatSelect}
        />

        {/* Tourism Services Integration */}
        <TourismBooking 
          ghatId={selectedGhat}
          ghatName={selectedGhat ? `Ghat ${selectedGhat}` : undefined}
        />
        
        <AdvancedFeatures userLocation={location} />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Analytics userId={userId} />
          <FeaturesPanel />
        </div>
        
        <Feedback userId={userId} ghatId={selectedGhat} />
      </div>

      {/* AI Chatbot */}
      <AIChatbot 
        currentGhat={selectedGhat ? { 
          id: selectedGhat, 
          name: `Ghat ${selectedGhat}` 
        } : undefined}
        userLocation={location}
      />

      {/* Floating Emergency Button */}
      <div className="floating-btn">
        <Button
          size="lg"
          className="bg-red-500 hover:bg-red-600 rounded-full p-4 text-white shadow-2xl transition-all duration-300 hover:scale-110"
          data-testid="button-emergency"
        >
          <Phone className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}
