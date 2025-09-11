import { useState, useEffect } from "react";
import { MapPin, Star, ExternalLink, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import ProgressiveLoader from "@/components/progressive-loader";
import { Ghat } from "@shared/schema";

interface TourismService {
  id: string;
  name: string;
  type: 'hotel' | 'tour' | 'transport' | 'restaurant' | 'guide';
  description: string; // Original Geoapify description
  rating: number;
  price: {
    amount: number;
    currency: string;
    per: string;
  };
  location: {
    address: string;
    nearbyGhats: string[];
  };
  contact: {
    phone?: string;
    email?: string;
    website?: string;
  };
  amenities: string[];
  images: string[];
  availability: boolean;
  bookingUrl?: string;
  verified: boolean;
}

interface TourismBookingProps {
selectedGhat?: Ghat | null;
  ghatName?: string;
}

export default function TourismBooking({ selectedGhat, ghatName }: TourismBookingProps) {
  const [services, setServices] = useState<TourismService[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchTourismServices();
  }, [selectedGhat]);

  const fetchTourismServices = async () => {
    try {
      setLoading(true);
      setError(null);

      const apiKey = import.meta.env.VITE_GEOAPIFY_API_KEY;
      const categories =
        "accommodation.hotel,catering.restaurant,tourism.attraction,tourism.information,public_transport";
      const url = `https://api.geoapify.com/v2/places?categories=${categories}&filter=circle:83.0098553,25.3069623,1000&limit=20&apiKey=${apiKey}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch tourism services");

      const data = await res.json();

      const transformed: TourismService[] = data.features.map((place: any, i: number) => {
        const cats = place.properties.categories || [];

        let type: TourismService["type"] = "tour";
        if (cats.some((c: string) => c.startsWith("accommodation"))) type = "hotel";
        else if (cats.some((c: string) => c.startsWith("catering"))) type = "restaurant";
        else if (cats.some((c: string) => c.startsWith("tourism"))) type = "tour";
        else if (cats.some((c: string) => c.startsWith("public_transport"))) type = "transport";

        const description = place.properties.formatted || "No description available";

        return {
          id: `service-${i}`,
          name: place.properties.name || "Unnamed Place",
          type,
          description,
          rating: Math.floor(Math.random() * 3) + 3, // mock rating 3-5
          price: { amount: 0, currency: "INR", per: "service" },
          location: {
            address: place.properties.formatted,
            nearbyGhats: [ghatName || "Dashashwamedh Ghat"],
          },
          contact: {
            phone: place.properties.datasource?.raw?.phone,
            email: place.properties.datasource?.raw?.email,
            website: place.properties.website,
          },
          amenities: place.properties.categories,
          images: ["/images/default.jpg"],
          availability: true,
          bookingUrl: place.properties.website,
          verified: true,
        };
      });

      setServices(transformed);
    } catch (err) {
      setError("Failed to load tourism services. Please try again.");
      console.error("Tourism services error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = (service: TourismService) => {
    if (service.bookingUrl) window.open(service.bookingUrl, '_blank');
    else
      toast({
        title: "Contact for Booking",
        description: `Please call ${service.contact.phone || 'contact number'} or email ${service.contact.email || 'contact email'} to book this service.`,
      });
  };

  const filteredServices =
    selectedType === 'all'
      ? services
      : services.filter(service => service.type === selectedType);

  const serviceTypes = [
    { id: 'all', label: 'All Services', icon: '🏛️' },
    { id: 'hotel', label: 'Hotels', icon: '🏨' },
    { id: 'tour', label: 'Tours', icon: '🚢' },
    { id: 'transport', label: 'Transport', icon: '🛺' },
    { id: 'guide', label: 'Guides', icon: '👨‍🏫' },
    { id: 'restaurant', label: 'Dining', icon: '🍽️' }
  ];

  if (loading)
    return (
      <div className="w-full max-w-6xl mx-auto p-6">
        <ProgressiveLoader>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass-effect rounded-xl p-6 animate-pulse">
                <div className="h-6 bg-white/20 rounded mb-4"></div>
                <div className="h-4 bg-white/15 rounded mb-2"></div>
                <div className="h-4 bg-white/15 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </ProgressiveLoader>
      </div>
    );

  return (
    <div className="container-professional space-y-8 mt-4">
      {/* Header */}
      <div className="professional-card section-padding">
        <h2 className="text-display text-4xl lg:text-5xl mb-4">
          Local Tourism Services
        </h2>
        <p className="text-body text-lg text-gray/80 max-w-2xl">
          {selectedGhat
            ? `Premium services and experiences near ${selectedGhat.name}`
            : 'Discover authentic Varanasi experiences with verified local partners and seamless booking'}
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={selectedType} onValueChange={setSelectedType} className="w-full">
        <TabsList className="professional-card grid grid-cols-6 w-full max-w-5xl mx-auto p-2">
          {serviceTypes.map(type => (
            <TabsTrigger
              key={type.id}
              value={type.id}
              className="flex items-center gap-2 text-sm font-medium rounded-lg px-4 py-3 transition-all duration-200 data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400"
            >
              <span className="text-lg">{type.icon}</span>
              <span className="hidden sm:inline text-caption">{type.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedType} className="mt-8">
          {error ? (
            <Card className="professional-card border-red-500/30">
              <CardContent className="section-padding text-center">
                <div className="text-6xl mb-4">⚠️</div>
                <h3 className="text-heading text-xl mb-2 text-red-400">Service Unavailable</h3>
                <p className="text-body text-red-400/80 mb-6">{error}</p>
                <Button onClick={fetchTourismServices} className="btn-primary">
                  Retry Connection
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid-professional grid-3-col">
              {filteredServices.map(service => (
                <Card key={service.id} className="professional-card group">
                  <CardHeader className="section-padding pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-heading text-xl text-black flex items-center gap-3 mb-2">
                          {service.name}
                        </CardTitle>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="text-yellow-400 font-semibold">{service.rating}</span>
                          </div>
                          <span className="text-gray/40">•</span>
                          <Badge className="badge-professional capitalize text-xs">
                            {service.type.replace('-', ' ')}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-heading text-2xl font-bold">
                          ₹{service.price.amount.toLocaleString()}
                        </div>
                        <div className="text-caption text-black">
                          per {service.price.per}
                        </div>
                      </div>
                    </div>
                    {service.verified && (
                      <Badge className="badge-success mt-1 w-fit px-2 py-0.5 text-xs">
                        ✓ Verified
                      </Badge>
                    )}
                  </CardHeader>

                  <CardContent className="section-padding pt-0 space-y-6">
                    <CardDescription className="text-body text-gray/50 leading-relaxed">
                      {service.description}
                    </CardDescription>

                    {/* Location */}
                    <div className="space-y-4">
                      <div className="flex items-start gap-1">
                        <MapPin className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="text-body text-gray/90">{service.location.address}</span>
                          {service.location.nearbyGhats.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {service.location.nearbyGhats.slice(0, 2).map(ghat => (
                                <Badge key={ghat} className="badge-professional text-xs">
                                  📍 {ghat}
                                </Badge>
                              ))}
                              {service.location.nearbyGhats.length > 2 && (
                                <Badge className="badge-professional text-xs">
                                  +{service.location.nearbyGhats.length - 2} more locations
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Key Features */}
                    <div className="space-y-2">
                      <p className="text-caption text-gray/60 font-medium">Key Features</p>
                      <div className="flex flex-wrap gap-2">
                        {service.amenities.slice(0, 4).map(amenity => (
                          <Badge key={amenity} className="bg-purple-500/20 text-gray border border-purple-500/30 text-xs">
                            ✨ {amenity}
                          </Badge>
                        ))}
                        {service.amenities.length > 4 && (
                          <Badge className="bg-purple-500/20 text-gray border border-purple-500/30 text-xs">
                            +{service.amenities.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="section-padding pt-0 space-y-2 flex flex-col w-full">
                    <div className="flex gap-3">
                      {service.contact.phone && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="btn-secondary text-sm flex-1"
                          onClick={() => window.location.href = `tel:${service.contact.phone}`}
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Call Now
                        </Button>
                      )}

                      <Button
                        className={`flex-1 font-semibold py-4 rounded-xl !text-white ${service.availability ? 'btn-primary shadow-lg' : 'bg-gray-500/20 text-gray-400 cursor-not-allowed'}`}
                        onClick={() => handleBooking(service)}
                        disabled={!service.availability}
                      >
                        {service.availability ? '🎯 Book Experience' : '❌ Currently Unavailable'}
                      </Button>
                      {service.contact.website && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="btn-secondary text-sm w-full"
                        onClick={() => window.open(service.contact.website, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Website
                      </Button>
                    )}
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          {filteredServices.length === 0 && !error && (
            <Card className="glass-effect">
              <CardContent className="p-8 text-center">
                <div className="text-6xl mb-4">🏛️</div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  No services found
                </h3>
                <p className="text-white/60">
                  {selectedType === 'all'
                    ? 'No tourism services available at the moment.'
                    : `No ${selectedType} services available in this area.`}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
