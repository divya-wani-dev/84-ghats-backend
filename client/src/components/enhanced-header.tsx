import { useState, useEffect } from "react";
import { Volume2, Map, Bot, Sparkles, Bell, Settings, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DarkModeToggle from "@/components/dark-mode-toggle";
import VoiceSearch from "@/components/voice-search";

export default function EnhancedHeader() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications, setNotifications] = useState(3);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 6) return "Good Night";
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <header className="glass-effect rounded-2xl p-6 mb-8 card-entrance border border-white/25">
      <div className="flex items-center justify-between">
        {/* Left section - Logo and title */}
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 bg-gradient-to-br from-sacred-coral to-sacred-saffron rounded-2xl flex items-center justify-center shadow-2xl hover-glow">
              <Home className="h-7 w-7 text-white sparkle" />
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-sacred-turquoise rounded-full flex items-center justify-center animate-pulse">
              <Sparkles className="h-3 w-3 text-white" />
            </div>
          </div>
          
          <div>
            <h1 className="text-display text-3xl font-bold bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Sacred Ghats of Varanasi
            </h1>
            <p className="text-blue-200 text-sm flex items-center gap-2 mt-1">
              <span className="pulse-sacred">🕉️</span>
              {getGreeting()}, Seeker of Truth
              <Badge className="bg-sacred-gold/20 text-sacred-gold border-sacred-gold/30 ml-2">
                84 Sacred Destinations
              </Badge>
            </p>
          </div>
        </div>

        {/* Center section - Live time and status */}
        <div className="hidden md:flex items-center gap-6">
          <div className="glass-effect px-4 py-2 rounded-xl border border-white/20">
            <div className="text-center">
              <div className="text-white font-mono text-lg">
                {formatTime(currentTime)}
              </div>
              <div className="text-blue-300 text-xs">
                Varanasi Time
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-green-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm">Live</span>
            </div>
            <div className="flex items-center gap-2 text-blue-400">
              <Volume2 className="h-4 w-4" />
              <span className="text-sm">Audio Ready</span>
            </div>
          </div>
        </div>

        {/* Right section - Action buttons */}
        <div className="flex items-center gap-3">
          <VoiceSearch 
            onSearch={(query) => {
              console.log('Voice search:', query);
              // Handle search functionality here
            }}
            placeholder="Search ghats..."
          />

          <Button
            variant="ghost"
            size="sm"
            className="relative glass-effect hover:bg-white/20 transition-all duration-300 group"
            data-testid="button-notifications"
          >
            <Bell className="h-5 w-5 text-white group-hover:text-sacred-coral transition-colors" />
            {notifications > 0 && (
              <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 bg-sacred-coral text-white text-xs notification-slide">
                {notifications}
              </Badge>
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="glass-effect hover:bg-white/20 transition-all duration-300 group"
            data-testid="button-map-view"
          >
            <Map className="h-5 w-5 text-white group-hover:text-sacred-turquoise transition-colors" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="glass-effect hover:bg-white/20 transition-all duration-300 group"
            data-testid="button-ai-guide"
          >
            <Bot className="h-5 w-5 text-white group-hover:text-sacred-saffron transition-colors" />
          </Button>

          <DarkModeToggle />

          <Button
            variant="ghost"
            size="sm"
            className="glass-effect hover:bg-white/20 transition-all duration-300 group"
            data-testid="button-settings"
          >
            <Settings className="h-5 w-5 text-white group-hover:text-purple-400 transition-colors" />
          </Button>
        </div>
      </div>

      {/* Bottom section - Quick stats */}
      <div className="mt-6 pt-4 border-t border-white/10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center group cursor-pointer">
            <div className="text-2xl font-bold text-sacred-coral group-hover:scale-110 transition-transform">
              ॐ
            </div>
            <div className="text-xs text-blue-200 mt-1">Spiritual Journey</div>
          </div>
          
          <div className="text-center group cursor-pointer">
            <div className="text-lg font-bold text-sacred-turquoise group-hover:scale-110 transition-transform">
              8+
            </div>
            <div className="text-xs text-blue-200 mt-1">Languages</div>
          </div>
          
          <div className="text-center group cursor-pointer">
            <div className="text-lg font-bold text-sacred-saffron group-hover:scale-110 transition-transform">
              GPS
            </div>
            <div className="text-xs text-blue-200 mt-1">Enabled</div>
          </div>
          
          <div className="text-center group cursor-pointer">
            <div className="text-lg font-bold text-purple-400 group-hover:scale-110 transition-transform">
              AI
            </div>
            <div className="text-xs text-blue-200 mt-1">Assistant</div>
          </div>
        </div>
      </div>
    </header>
  );
}