import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { List, Filter, Search, Star, Flame, Sun, Moon, Leaf, Heart, Flag, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface GhatBrowserProps {
  selectedGhat: number | null;
  onGhatSelect: (ghatId: number) => void;
  userId: string;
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

const categoryColors = {
  main: "from-sacred-blue to-sacred-purple border-sacred-gold",
  cremation: "from-sacred-coral to-sacred-saffron",
  peaceful: "from-sacred-turquoise to-blue-500",
  ancient: "from-purple-600 to-indigo-600",
  royal: "from-green-500 to-teal-600",
  sacred: "from-red-500 to-pink-600",
  modern: "from-yellow-500 to-orange-600",
  temple: "from-indigo-500 to-purple-600",
};

export default function GhatBrowser({ selectedGhat, onGhatSelect, userId }: GhatBrowserProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const { data: ghats = [], isLoading } = useQuery({
    queryKey: ["/api/ghats", { search: searchTerm, category: categoryFilter }],
  });

  const { data: userProgress = [] } = useQuery({
    queryKey: ["/api/progress", userId],
  });

  const getVisitStatus = (ghatId: number) => {
    const progress = userProgress.find((p: any) => p.ghatId === ghatId);
    if (progress?.visited) return "Visited";
    if (ghatId === selectedGhat) return "Playing";
    return "Not Visited";
  };

  const getStatusColor = (ghatId: number) => {
    const status = getVisitStatus(ghatId);
    switch (status) {
      case "Visited": return "bg-green-400";
      case "Playing": return "bg-yellow-400 animate-pulse";
      default: return "bg-gray-400";
    }
  };

  const getGhatIcon = (category: string) => {
    const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || Star;
    return <IconComponent className="h-4 w-4" />;
  };

  const getGhatColorScheme = (category: string) => {
    return categoryColors[category as keyof typeof categoryColors] || "from-sacred-blue to-sacred-purple";
  };

  if (isLoading) {
    return (
      <div className="glass-effect rounded-3xl p-6 mb-8">
        <div className="text-white text-center">Loading ghats...</div>
      </div>
    );
  }

  return (
    <div className="glass-effect rounded-3xl p-6 mb-8" data-testid="ghat-browser">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white flex items-center">
          <List className="mr-3 text-sacred-gold" />
          Browse All 84 Ghats
        </h2>
        <div className="flex gap-2">
          <Button 
            size="sm"
            className="bg-white/20 hover:bg-white/30 text-white"
            data-testid="button-filter"
          >
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-blue-300" />
            <Input
              type="text"
              placeholder="Search ghats..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/10 border border-white/20 text-white placeholder-blue-300 focus:ring-sacred-turquoise"
              data-testid="input-search-ghats"
            />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-h-96 overflow-y-auto pr-2">
        {ghats.map((ghat: any) => (
          <div
            key={ghat.id}
            onClick={() => onGhatSelect(ghat.id)}
            className={`bg-gradient-to-br ${getGhatColorScheme(ghat.category)} ${selectedGhat === ghat.id ? 'border-2 border-sacred-gold' : ''} rounded-xl p-4 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg`}
            data-testid={`card-ghat-${ghat.id}`}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white font-semibold text-sm" data-testid={`text-ghat-name-${ghat.id}`}>
                {ghat.name}
              </h3>
              <div className="text-white">
                {getGhatIcon(ghat.category)}
              </div>
            </div>
            <p className="text-white/80 text-xs mb-2" data-testid={`text-ghat-category-${ghat.id}`}>
              {ghat.category.charAt(0).toUpperCase() + ghat.category.slice(1)} Ghat
            </p>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${getStatusColor(ghat.id)}`} />
              <span className="text-white/80 text-xs" data-testid={`text-visit-status-${ghat.id}`}>
                {getVisitStatus(ghat.id)}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      {ghats.length === 0 && (
        <div className="text-center text-white/60 py-8">
          <p>No ghats found matching your search criteria.</p>
          <Button 
            onClick={() => {
              setSearchTerm("");
              setCategoryFilter(null);
            }}
            className="mt-4 bg-sacred-turquoise hover:bg-sacred-turquoise/80"
            data-testid="button-clear-search"
          >
            Clear Search
          </Button>
        </div>
      )}
    </div>
  );
}
