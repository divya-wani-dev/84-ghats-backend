import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  List, Search, Star, Flame, Sun, Moon, Leaf,
  Heart, Flag, Eye, ChevronDown, ChevronUp,
  SkipBack, Pause, Play, SkipForward, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";

interface Ghat {
  id: number;
  name: string;
  hindiName?: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl?: string | null;
  category?: string;
  audio_mr?: string;
  audio_en?: string;
  audio_hi?: string;
  audio_gu?: string;
  audio_ta?: string;
  audio_te?: string;
  audio_kn?: string;
  audio_ml?: string;
  audio_or?: string;
  audio_ur?: string;
  audio_fr?: string;
  audio_de?: string;
  audio_es?: string;
  audio_ja?: string;
  audio_ko?: string;
}

interface GhatBrowserProps {
  userId: string;
  language: string;
}

const categoryIcons = {
  main: Star,
  cremation: Flame,
  peaceful: Sun,
  ancient: Moon,
  royal: Leaf,
  sacred: Heart,
  modern: Flag,
  temple: Eye,
};

const languageMap: Record<string, string> = {
  marathi: "mr",
  english: "en",
  hindi: "hi",
  gujarati: "gu",
  tamil: "ta",
  telugu: "te",
  kannada: "kn",
  malayalam: "ml",
  odia: "or",
  urdu: "ur",
  french: "fr",
  german: "de",
  spanish: "es",
  japanese: "ja",
  korean: "ko",
};

export default function GhatBrowser({ language }: GhatBrowserProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [selectedGhat, setSelectedGhat] = useState<Ghat | null>(null);
  const [playingGhatId, setPlayingGhatId] = useState<number | null>(null);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [expandedDescriptions, setExpandedDescriptions] = useState<Record<number, boolean>>({});
  const [wishlist, setWishlist] = useState<Record<number, boolean>>({});
  const [showWishlist, setShowWishlist] = useState(false);

  const API_BASE =
    window.location.hostname.includes("ngrok-free.app")
      ? "https://9f77ee27ddb2.ngrok-free.app"
      : "http://localhost:5000";

  // Audio cache to preload and reuse audios
  const audioCache: Record<number, Record<string, HTMLAudioElement>> = {};

  // Load wishlist from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("wishlist");
    if (saved) setWishlist(JSON.parse(saved));
  }, []);

  // Save wishlist whenever it changes
  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const toggleWishlist = (ghatId: number) => {
    setWishlist(prev => ({ ...prev, [ghatId]: !prev[ghatId] }));
  };

  const { data: allGhats = [], isLoading } = useQuery<Ghat[]>({
    queryKey: ["ghats"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/ghats`);
      if (!res.ok) throw new Error("Failed to fetch ghats");
      return res.json();
    },
  });

  const filteredGhats = allGhats.filter(g => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      g.name.toLowerCase().includes(term) ||
      g.hindiName?.toLowerCase().includes(term) ||
      g.description.toLowerCase().includes(term);
    const matchesSelected = selectedGhat ? g.id === selectedGhat.id : true;
    const matchesWishlist = showWishlist ? !!wishlist[g.id] : true;
    return matchesSearch && matchesSelected && matchesWishlist;
  });

  /** Audio Handlers **/

  const stopAudio = () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      setCurrentAudio(null);
      setPlayingGhatId(null);
    }
  };

  const playAudio = async (ghat: Ghat) => {
    const langCode = languageMap[language.toLowerCase()];
    if (!ghat || !langCode) return;

    const columnName = `audio_${langCode}` as keyof Ghat;
    const url = ghat[columnName] as string | undefined;

    if (!url) {
      toast({
        title: "Audio not available",
        description: `No audio found for ${ghat.name} (${language})`,
        variant: "destructive",
      });
      return;
    }

    // If same ghat clicked → toggle stop
    if (playingGhatId === ghat.id) {
      stopAudio();
      return;
    }

    // Stop any other audio
    stopAudio();

    // Preload or reuse audio
    if (!audioCache[ghat.id]) audioCache[ghat.id] = {};
    let audio = audioCache[ghat.id][langCode];
    if (!audio) {
      audio = new Audio(url);
      audio.preload = "auto";
      audioCache[ghat.id][langCode] = audio;

      audio.onended = () => stopAudio();
    } else {
      audio.currentTime = 0;
    }

    setCurrentAudio(audio);
    setPlayingGhatId(ghat.id);

    try {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        await playPromise.catch(err => {
          if (err.name !== "AbortError") console.error(err);
        });
      }
    } catch (err) {
      console.error("Audio play failed:", err);
      stopAudio();
    }
  };

  const skipForward = () => {
    if (currentAudio) currentAudio.currentTime = Math.min(currentAudio.currentTime + 5, currentAudio.duration);
  };

  const skipBackward = () => {
    if (currentAudio) currentAudio.currentTime = Math.max(currentAudio.currentTime - 5, 0);
  };

  const preloadAudio = (ghat: Ghat) => {
    const langCode = languageMap[language.toLowerCase()];
    const columnName = `audio_${langCode}` as keyof Ghat;
    const url = ghat[columnName] as string | undefined;
    if (url && !audioCache[ghat.id]?.[langCode]) {
      const a = new Audio(url);
      a.preload = "auto";
      if (!audioCache[ghat.id]) audioCache[ghat.id] = {};
      audioCache[ghat.id][langCode] = a;
      a.load();
    }
  };

  if (isLoading) {
    return (
      <div className="glass-effect rounded-3xl p-6 mb-8">
        <div className="text-white text-center">Loading ghats...</div>
      </div>
    );
  }

  /** UI Rendering **/
  return (
    <div className="glass-effect rounded-xl p-6 mt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-black flex items-center">
          <List className="mr-3 text-sacred-gold" />
          Browse All {allGhats.length} Ghats
        </h2>

        <div className="flex items-center gap-2 relative">
          {/* Wishlist */}
          <Button
            size="sm"
            variant="default"
            onClick={() => setShowWishlist(!showWishlist)}
            className="flex items-center gap-2 rounded-xl bg-gray"
          >
            {showWishlist ? "Show All" : "Wishlist"}
          </Button>

          {/* Dropdown */}
          <div className="relative w-64">
            <Button
              size="sm"
              className="w-full justify-between bg-gray/20 hover:bg-gray/30 text-black-700 flex items-center"
              onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            >
              <span>{selectedGhat?.name || "Select a Ghat"}</span>
              {isFilterExpanded ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
            </Button>

            {isFilterExpanded && (
              <div className="absolute z-50 mt-1 w-full max-h-64 overflow-y-auto bg-white rounded-lg shadow-lg">
                {allGhats.map(g => (
                  <div
                    key={g.id}
                    className="px-5 py-2 cursor-pointer hover:bg-gray-100"
                    onClick={e => {
                      setSelectedGhat(g);
                      e.stopPropagation();
                      setIsFilterExpanded(false);
                    }}
                  >
                    {g.name}
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedGhat && (
            <X className="h-4 w-4 text-black-600 cursor-pointer" onClick={() => setSelectedGhat(null)} />
          )}

          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-700" />
            <Input
              type="text"
              placeholder="Search by name, Hindi name, or description..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 bg-transparent border border-gray/20 custom-placeholder"
            />
          </div>
        </div>
      </div>

      {/* Ghat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-h-96 overflow-y-auto pr-2">
        {filteredGhats.length === 0 ? (
          <div className="col-span-full text-center text-gray-600 py-10">
            {showWishlist ? "No ghats in your wishlist yet!" : "No ghats found matching your search."}
          </div>
        ) : (
          filteredGhats.map(ghat => {
            const isExpanded = expandedDescriptions[ghat.id] || false;
            const Icon = categoryIcons[ghat.category as keyof typeof categoryIcons] || Star;

            return (
              <div
                key={ghat.id}
                onMouseEnter={() => preloadAudio(ghat)}
                className={`bg-gradient-to-br from-sacred-blue to-sacred-purple ${selectedGhat?.id === ghat.id ? "border-2 border-sacred-gold" : ""
                  } rounded-xl p-4 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="text-white font-semibold text-sm">{ghat.name}</h3>
                    {ghat.hindiName && <p className="text-white/70 text-xs italic">{ghat.hindiName}</p>}
                  </div>
                  <Heart
                    className={`h-5 w-5 cursor-pointer ${wishlist[ghat.id] ? "text-red-500 fill-red-500" : "text-white"}`}
                    onClick={e => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(ghat.id);
                    }}
                  />
                </div>

                {!showWishlist && (
                  <p className="text-sm text-gray-300">
                    {isExpanded ? ghat.description : ghat.description.slice(0, 50)}
                    {ghat.description.length > 50 && (
                      <span
                        onClick={e => {
                          e.stopPropagation();
                          setExpandedDescriptions(prev => ({ ...prev, [ghat.id]: !isExpanded }));
                        }}
                        className="text-black cursor-pointer ml-1"
                      >
                        {isExpanded ? " Read Less" : "... Read More"}
                      </span>
                    )}
                  </p>
                )}

                <div className="flex items-center gap-2 mt-2">
                  <Button size="sm" onClick={e => { e.stopPropagation(); skipBackward(); }}>
                    <SkipBack className="h-4 w-4" />
                  </Button>
                  <Button size="sm" onClick={e => { e.stopPropagation(); playAudio(ghat); }}>
                    {playingGhatId === ghat.id ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button size="sm" onClick={e => { e.stopPropagation(); skipForward(); }}>
                    <SkipForward className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
