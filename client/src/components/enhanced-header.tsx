import { useState, useEffect } from "react";
import { Volume2, Map, Bot, Sparkles, Bell, Settings, Home, LogIn, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import DarkModeToggle from "@/components/dark-mode-toggle";
import VoiceSearch from "@/components/voice-search";
import logo from "../../../dist/public/assets/logo-removebg-preview.png"

export default function EnhancedHeader() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications, setNotifications] = useState(3);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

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
    <header className="glass-effect rounded-xl p-6 mb-8 card-entrance">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <img
              src={logo}
              alt="Logo"
              className="h-13 w-auto max-w-[290px] object-contain block"
            />
            <p className="text-blue-200 dark:text-[#adb5bd] text-sm flex items-center gap-2 mt-1">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="pulse-sacred">🕉️</span>
                  <span className="whitespace-nowrap">{getGreeting()}</span>
                </div>
                <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;,Seeker of Truth</div>
              </div>

              <Badge className="bg-transparent text-gray-600  dark:text-[#adb5bd] border border-[#515152] ml-2">
                84 Sacred Destinations
              </Badge>
            </p>
          </div>
        </div>

        {/* Center section - Live time and status */}
        <div className="hidden md:flex items-center gap-4">
          <div className="glass-effect px-2 py-2 rounded-xl border border-white/20">
            <div className="text-center">
              <div className="text-black font-mono text-lg">
                {formatTime(currentTime)}
              </div>
              <div className="text-blue-300 text-xs">
                Varanasi Time
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-0">
            {/* Live */}
            <div className="flex items-center gap-2 text-green-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm">Live</span>
            </div>

            {/* Audio Ready (icon + text inline) */}
            <div className="flex items-center gap-2 text-black-400 whitespace-nowrap">
              <Volume2 className="h-4 w-4" />
              <span className="text-sm">Audio Ready</span>
            </div>
          </div>

        </div>

        {/* Right section - Action buttons */}
        <div className="flex items-center gap-3 custom-placeholder">
          <VoiceSearch
            onSearch={(query) => {
              console.log('Voice search:', query);
            }}
            placeholder="Search ghats..."
          />

          <Button
            variant="ghost"
            size="sm"
            className="relative hover:bg-white/20 transition-all duration-300 group"
            data-testid="button-notifications"
          >
            <Bell className="h-5 w-5 text-black group-hover:text-sacred-coral transition-colors" />
            {notifications > 0 && (
              <Badge className="absolute -top-2 -right-2 h-5 w-5 p-1 bg-sacred-coral text-white text-xs notification-slide">
                {notifications}
              </Badge>
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="hover:bg-white/20 transition-all duration-300 group"
            data-testid="button-map-view"
          >
            <Map className="h-5 w-5 text-black group-hover:text-sacred-turquoise transition-colors" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="hover:bg-white/20 transition-all duration-300 group bg-transparent shadow-none border-none"
            data-testid="button-ai-guide"
          >
            <Bot className="h-5 w-5 text-black group-hover:text-sacred-saffron transition-colors" />
          </Button>

          <DarkModeToggle />

          <Button
            variant="ghost"
            size="sm"
            className=" hover:bg-white/20 transition-all duration-300 group"
            data-testid="button-settings"
            onClick={() => setIsSettingsOpen(true)}
          >
            <Settings className="h-5 w-5 text-black group-hover:text-purple-400 transition-colors" />
          </Button>
        </div>
      </div>

      {/* Bottom section - Quick stats */}
      <div className="mt-6 pt-4 border-t border-white/10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center group cursor-pointer">
            <div className="text-2xl font-bold text-[#463a3a] dark:text-[#adb5bd] group-hover:scale-110 transition-transform">
              ॐ
            </div>
            <div className="text-xs text-black mt-1">Spiritual Journey</div>
          </div>

          <div className="text-center group cursor-pointer">
            <div className="text-lg font-bold text-[#463a3a] dark:text-[#adb5bd] group-hover:scale-110 transition-transform">
              8+
            </div>
            <div className="text-xs text-black mt-1">Languages</div>
          </div>

          <div className="text-center group cursor-pointer">
            <div className="text-lg font-bold text-[#463a3a] dark:text-[#adb5bd] group-hover:scale-110 transition-transform">
              GPS
            </div>
            <div className="text-xs text-black mt-1">Enabled</div>
          </div>

          <div className="text-center group cursor-pointer">
            <div className="text-lg font-bold text-[#463a3a] dark:text-[#adb5bd] group-hover:scale-110 transition-transform">
              AI
            </div>
            <div className="text-xs text-black mt-1">Assistant</div>
          </div>
        </div>
      </div>

      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-white/20">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-sacred-coral to-sacred-saffron bg-clip-text text-transparent">
              Settings
            </DialogTitle>
            <DialogDescription className="text-slate-600 dark:text-slate-400">
              Manage your account and application preferences
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Account Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <User className="h-5 w-5" />
                Account
              </h3>

              {isLoggedIn ? (
                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      You are currently logged in
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    className="w-full flex items-center gap-2"
                    onClick={() => {
                      setIsLoggedIn(false);
                      setIsSettingsOpen(false);
                    }}
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Login to access personalized features and save your preferences
                    </p>
                  </div>
                  <Button
                    className="w-full flex items-center gap-2 bg-gradient-to-r from-sacred-coral to-sacred-saffron hover:from-sacred-coral/90 hover:to-sacred-saffron/90"
                    onClick={() => {
                      setIsLoggedIn(true);
                      setIsSettingsOpen(false);
                    }}
                  >
                    <LogIn className="h-4 w-4" />
                    Login
                  </Button>
                </div>
              )}
            </div>

            {/* Preferences Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                Preferences
              </h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      Dark Mode
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Toggle between light and dark themes
                    </p>
                  </div>
                  <DarkModeToggle />
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      Notifications
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Receive updates about new ghats and features
                    </p>
                  </div>
                  <Button
                    variant={notifications > 0 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setNotifications(notifications > 0 ? 0 : 3)}
                  >
                    {notifications > 0 ? "Enabled" : "Disabled"}
                  </Button>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      Audio Guide
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Enable audio narration for ghats
                    </p>
                  </div>
                  <Button variant="default" size="sm">
                    Enabled
                  </Button>
                </div>
              </div>
            </div>

            {/* About Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                About
              </h3>
              <div className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                <p>Sacred Ghats of Varanasi v1.0</p>
                <p>Discover 84 sacred destinations along the Ganges</p>
                <p>Built with love for spiritual seekers</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsSettingsOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
