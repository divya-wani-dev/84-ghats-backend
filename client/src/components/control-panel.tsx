import { Settings, Languages, Route, Clock, Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ControlPanelProps {
  language: string;
  setLanguage: (language: string) => void;
  tourMode: string;
  setTourMode: (mode: string) => void;
  proximityRange: number;
  setProximityRange: (range: number) => void;
}

export default function ControlPanel({
  language,
  setLanguage,
  tourMode,
  setTourMode,
  proximityRange,
  setProximityRange
}: ControlPanelProps) {
  const languages = [
    { value: "hindi", label: "🇮🇳 हिन्दी (Hindi)" },
    { value: "english", label: "🇬🇧 English" },
    { value: "marathi", label: "🇮🇳 मराठी (Marathi)" },
    { value: "tamil", label: "🇮🇳 தமிழ் (Tamil)" },
    { value: "telugu", label: "🇮🇳 తెలుగు (Telugu)" },
    { value: "gujarati", label: "🇮🇳 ગુજરાતી (Gujarati)" },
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

  return (
    <div className="glass-effect rounded-3xl p-6 mb-8">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
        <Settings className="mr-3 text-sacred-gold" />
        Audio Guide Settings
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-blue-200 font-medium mb-2">
            <Languages className="inline mr-2 h-4 w-4" />
            Language / भाषा
          </label>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger 
              className="w-full bg-white/10 border border-white/20 text-white focus:ring-sacred-turquoise"
              data-testid="select-language"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {languages.map(lang => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <label className="block text-blue-200 font-medium mb-2">
            <Route className="inline mr-2 h-4 w-4" />
            Tour Mode
          </label>
          <Select value={tourMode} onValueChange={setTourMode}>
            <SelectTrigger 
              className="w-full bg-white/10 border border-white/20 text-white focus:ring-sacred-turquoise"
              data-testid="select-tour-mode"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {tourModes.map(mode => (
                <SelectItem key={mode.value} value={mode.value}>
                  {mode.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <label className="block text-blue-200 font-medium mb-2">
            <Clock className="inline mr-2 h-4 w-4" />
            Auto-play Distance
          </label>
          <Select value={proximityRange.toString()} onValueChange={(value) => setProximityRange(parseInt(value))}>
            <SelectTrigger 
              className="w-full bg-white/10 border border-white/20 text-white focus:ring-sacred-turquoise"
              data-testid="select-proximity"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {proximityRanges.map(range => (
                <SelectItem key={range.value} value={range.value.toString()}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="flex flex-wrap gap-4 mt-6">
        <Button 
          className="bg-gradient-to-r from-sacred-turquoise to-blue-500 hover:from-blue-500 hover:to-sacred-turquoise transition-all duration-300 hover:scale-105"
          data-testid="button-download-offline"
        >
          <Download className="mr-2 h-4 w-4" />
          Download for Offline
        </Button>
        <Button 
          variant="secondary"
          className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-600 transition-all duration-300 hover:scale-105"
          data-testid="button-reset-progress"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset Progress
        </Button>
      </div>
    </div>
  );
}
