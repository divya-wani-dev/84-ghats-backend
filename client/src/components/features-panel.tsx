import { Sparkles, MapPin, Download, Languages, Route, Heart, Clock } from "lucide-react";

export default function FeaturesPanel() {
  const features = [
    {
      icon: MapPin,
      title: "GPS Auto-trigger",
      description: "Audio plays automatically when you approach ghats",
      status: "active",
      color: "from-sacred-blue to-sacred-purple"
    },
    {
      icon: Download,
      title: "Offline Mode",
      description: "Download content for offline spiritual journey",
      status: "active",
      color: "from-sacred-coral to-sacred-saffron"
    },
    {
      icon: Languages,
      title: "Multi-language",
      description: "Available in 6 Indian languages",
      status: "active",
      color: "from-sacred-turquoise to-blue-500"
    },
    {
      icon: Route,
      title: "Guided Tours",
      description: "Curated spiritual journey routes",
      status: "coming-soon",
      color: "from-purple-600 to-indigo-600"
    },
    {
      icon: Heart,
      title: "Wellness Tracking",
      description: "Monitor your spiritual wellness journey",
      status: "coming-soon",
      color: "from-green-500 to-teal-600"
    }
  ];

  return (
    <div className="glass-effect rounded-3xl p-6" data-testid="features-panel">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
        <Sparkles className="mr-3 text-sacred-gold" />
        Sacred Features
      </h2>
      
      <div className="space-y-4">
        {features.map((feature, index) => (
          <div
            key={index}
            className={`bg-gradient-to-r ${feature.color} rounded-xl p-4 flex items-center`}
            data-testid={`feature-card-${index}`}
          >
            <div className="bg-white/20 rounded-lg p-3 mr-4">
              <feature.icon className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-white font-medium" data-testid={`feature-title-${index}`}>
                {feature.title}
              </h3>
              <p className="text-white/80 text-sm" data-testid={`feature-description-${index}`}>
                {feature.description}
              </p>
            </div>
            <div className="text-white">
              {feature.status === "active" ? (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-xs">Active</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-300" />
                  <span className="text-xs text-gray-300">Coming Soon</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
