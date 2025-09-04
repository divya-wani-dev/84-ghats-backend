import { useState } from "react";
import { Camera, Headphones, Smartphone, Wifi, Eye, Brain, Navigation, Cloud } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AdvancedFeaturesProps {
  userLocation?: { latitude: number; longitude: number } | null;
}

export default function AdvancedFeatures({ userLocation }: AdvancedFeaturesProps) {
  const [spatialAudio, setSpatialAudio] = useState(false);
  const [aiNarration, setAiNarration] = useState(true);
  const [crowdAnalysis, setCrowdAnalysis] = useState(false);
  const [smartRecommendations, setSmartRecommendations] = useState(true);

  const features = [
    {
      id: "spatial-audio",
      title: "3D Spatial Audio",
      description: <span className="text-gray-500 dark:text-[#adb5bd]">
        Immersive audio experience that adapts to your head movement and location
      </span>,
      icon: <Headphones className="h-5 w-5" />,
      status: spatialAudio,
      toggle: setSpatialAudio,
      category: "audio",
      premium: false
    },
    {
      id: "ai-narration",
      title: "AI-Enhanced Narration",
      description: <span className="text-gray-500 dark:text-[#adb5bd]">
        Adaptive storytelling with emotional voice modulation
      </span>,
      icon: <Brain className="h-5 w-5" />,
      status: aiNarration,
      toggle: setAiNarration,
      category: "ai",
      premium: false
    },
    {
      id: "crowd-analysis",
      title: "Smart Crowd Detection",
      description: <span className="text-gray-500 dark:text-[#adb5bd]">
        AI-powered crowd density analysis for optimal visit timing
      </span>,
      icon: <Eye className="h-5 w-5" />,
      status: crowdAnalysis,
      toggle: setCrowdAnalysis,
      category: "ai",
      premium: true
    },
    {
      id: "smart-nav",
      title: "Intelligent Navigation",
      description: <span className="text-gray-500 dark:text-[#adb5bd]">
        Context-aware route planning based on weather, time, and preferences
      </span>,
      icon: <Navigation className="h-5 w-5" />,
      status: smartRecommendations,
      toggle: setSmartRecommendations,
      category: "navigation",
      premium: false
    }
  ];

  const getFeaturesByCategory = (category: string) => {
    return features.filter(f => f.category === category);
  };

  const FeatureCard = ({ feature }: { feature: typeof features[0] }) => (
    <Card className="glass-effect border-white/20 hover:border-white/30 transition-all duration-300">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sacred-coral/20 rounded-lg">
              {feature.icon}
            </div>
            <div>
              <h4 className="text-black font-semibold flex items-center gap-2">
                {feature.title}
                {feature.premium && (
                  <Badge variant="outline" className="text-xs bg-gradient-to-r from-amber-400 to-yellow-500 text-black border-none">
                    Premium
                  </Badge>
                )}
              </h4>
              <p className="text-blue-200 text-sm">{feature.description}</p>
            </div>
          </div>
          <Switch
            checked={feature.status}
            onCheckedChange={feature.toggle}
            className="data-[state=checked]:bg-sacred-coral"
            data-testid={`switch-${feature.id}`}
          />
        </div>

        {feature.status && (
          <div className="mt-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
            <p className="text-green-300 text-sm">✓ Feature activated</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Card className="glass-effect border-gray/20 mt-6 rounded-xl" data-testid="card-advanced-features">
      <CardHeader>
        <CardTitle className="text-black flex items-center gap-2">
          <Smartphone className="h-5 w-5 text-sacred-turquoise" />
          Advanced Features
          <Badge className="bg-gradient-to-r from-sacred-coral to-sacred-saffron text-white border-none">
            AI Powered
          </Badge>
        </CardTitle>
        <p className="text-[#34383c] text-sm">
          Enhance your spiritual journey with cutting-edge technology
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="audio" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white/10">
            <TabsTrigger value="audio" className="data-[state=active]:bg-sacred-coral data-[state=active]:text-white">
              Audio Experience
            </TabsTrigger>
            <TabsTrigger value="ai" className="data-[state=active]:bg-sacred-coral data-[state=active]:text-white">
              AI Intelligence
            </TabsTrigger>
            <TabsTrigger value="navigation" className="data-[state=active]:bg-sacred-coral data-[state=active]:text-white">
              Smart Navigation
            </TabsTrigger>
          </TabsList>

          <TabsContent value="audio" className="mt-6">
            <div className="space-y-4">
              {getFeaturesByCategory("audio").map(feature => (
                <FeatureCard key={feature.id} feature={feature} />
              ))}

              <Card className="glass-effect border-white/20 p-4">
                <h4 className="text-black font-semibold mb-2 flex items-center gap-2">
                  <Headphones className="h-4 w-4" />
                  Audio Enhancement Settings
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[#34383c] dark:text-[#adb5bd]">Binaural Recording</p>
                    <Badge variant="outline" className="mt-1 text-green-400 border-green-400">Active</Badge>
                  </div>
                  <div>
                    <p className="text-[#34383c] dark:text-[#adb5bd]">Environmental Mixing</p>
                    <Badge variant="outline" className="mt-1 text-green-400 border-green-400">Enabled</Badge>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="ai" className="mt-6">
            <div className="space-y-4">
              {getFeaturesByCategory("ai").map(feature => (
                <FeatureCard key={feature.id} feature={feature} />
              ))}

              <Card className="glass-effect border-white/20 p-4">
                <h4 className="text-black font-semibold mb-2 flex items-center gap-2">
                  <Brain className="h-4 w-4" />
                  AI Capabilities
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-200 dark:text-[#adb5bd]">Content Personalization</span>
                    <Badge variant="outline" className="text-blue-400 border-blue-400">Learning</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-200 dark:text-[#adb5bd]">Language Detection</span>
                    <Badge variant="outline" className="text-green-400 border-green-400">Real-time</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-200 dark:text-[#adb5bd]">Sentiment Analysis</span>
                    <Badge variant="outline" className="text-yellow-400 border-yellow-400">Monitoring</Badge>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="navigation" className="mt-6">
            <div className="space-y-4">
              {getFeaturesByCategory("navigation").map(feature => (
                <FeatureCard key={feature.id} feature={feature} />
              ))}

              <Card className="glass-effect border-white/20 p-4">
                <h4 className="text-black font-semibold mb-2 flex items-center gap-2">
                  <Navigation className="h-4 w-4" />
                  Navigation Intelligence
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-blue-200 dark:text-[#adb5bd]">Route Optimization</p>
                    <Badge variant="outline" className="mt-1 text-green-400 border-green-400">Active</Badge>
                  </div>
                  <div>
                    <p className="text-blue-200">Weather Integration</p>
                    <Badge variant="outline" className="mt-1 text-[#34383c] border-black">Connected</Badge>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Quick Stats */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-sacred-coral dark:text-white">15+</div>
            <div className="text-xs text-[#34383c] dark:text-[#adb5bd]">Languages</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-sacred-turquoise dark:text-white">3D</div>
            <div className="text-xs text-[#34383c] dark:text-[#adb5bd]">Audio Experience</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-sacred-saffron dark:text-white">AI</div>
            <div className="text-xs text-[#34383c] dark:text-[#adb5bd]">Powered Guide</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-sacred-saffron dark:text-white">84</div>
            <div className="text-xs text-[#34383c] dark:text-[#adb5bd]">Sacred Ghats</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}