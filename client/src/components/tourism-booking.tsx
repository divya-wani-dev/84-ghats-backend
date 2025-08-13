import { useState, useEffect } from "react";
import { MapPin, Calendar, Users, Clock, Star, ExternalLink, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import ProgressiveLoader from "@/components/progressive-loader";

interface TourismService {
  id: string;
  name: string;
  type: 'hotel' | 'tour' | 'transport' | 'restaurant' | 'guide';
  description: string;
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
  ghatId?: number;
  ghatName?: string;
}

export default function TourismBooking({ ghatId, ghatName }: TourismBookingProps) {
  const [services, setServices] = useState<TourismService[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchTourismServices();
  }, [ghatId]);

  const fetchTourismServices = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // In a real implementation, this would call actual tourism APIs
      // For now, we'll create a realistic service structure
      const mockServices: TourismService[] = [
        {
          id: 'hotel-001',
          name: 'Ganga Heritage Hotel',
          type: 'hotel',
          description: 'Traditional heritage hotel overlooking the sacred Ganges with authentic Varanasi experience',
          rating: 4.5,
          price: { amount: 3500, currency: 'INR', per: 'night' },
          location: {
            address: 'Near Dashashwamedh Ghat, Varanasi, UP 221001',
            nearbyGhats: ['Dashashwamedh Ghat', 'Manikarnika Ghat']
          },
          contact: {
            phone: '+91-9876543210',
            email: 'info@gangaheritage.com',
            website: 'https://gangaheritage.com'
          },
          amenities: ['River View', 'Traditional Decor', 'Spiritual Tours', 'Ayurvedic Spa'],
          images: ['/images/heritage-hotel.jpg'],
          availability: true,
          bookingUrl: 'https://booking.com/hotel/ganga-heritage',
          verified: true
        },
        {
          id: 'tour-001',
          name: 'Sacred Ganga Aarti Tour',
          type: 'tour',
          description: 'Experience the mesmerizing evening Ganga Aarti ceremony with expert spiritual guide',
          rating: 4.8,
          price: { amount: 800, currency: 'INR', per: 'person' },
          location: {
            address: 'Dashashwamedh Ghat, Varanasi',
            nearbyGhats: ['Dashashwamedh Ghat', 'Man Mandir Ghat']
          },
          contact: {
            phone: '+91-9876543211',
            email: 'tours@varanasiexperience.com'
          },
          amenities: ['English Guide', 'Boat Ride', 'Photography', 'Cultural Insights'],
          images: ['/images/aarti-tour.jpg'],
          availability: true,
          bookingUrl: 'https://varanasiexperience.com/aarti-tour',
          verified: true
        },
        {
          id: 'transport-001',
          name: 'Varanasi Heritage Rickshaw',
          type: 'transport',
          description: 'Authentic cycle rickshaw tours through the narrow lanes and ghats of old Varanasi',
          rating: 4.3,
          price: { amount: 500, currency: 'INR', per: 'hour' },
          location: {
            address: 'Multiple pickup points near ghats',
            nearbyGhats: ['All major ghats']
          },
          contact: {
            phone: '+91-9876543212',
            email: 'rides@heritagerickshaw.com'
          },
          amenities: ['Licensed Drivers', 'Multi-language', 'Flexible Routes', 'Safe Travel'],
          images: ['/images/rickshaw.jpg'],
          availability: true,
          verified: true
        },
        {
          id: 'guide-001',
          name: 'Pandit Ram Sharma',
          type: 'guide',
          description: 'Certified spiritual guide with 15+ years experience in Varanasi traditions and history',
          rating: 4.9,
          price: { amount: 1200, currency: 'INR', per: 'day' },
          location: {
            address: 'Available across all ghats',
            nearbyGhats: ['All 84 ghats']
          },
          contact: {
            phone: '+91-9876543213',
            email: 'pandit.ram@spiritualguides.com'
          },
          amenities: ['Sanskrit Scholar', 'English/Hindi', 'Ritual Knowledge', 'Historical Expertise'],
          images: ['/images/spiritual-guide.jpg'],
          availability: true,
          verified: true
        },
        {
          id: 'restaurant-001',
          name: 'Ganga View Restaurant',
          type: 'restaurant',
          description: 'Authentic vegetarian cuisine with panoramic Ganges view and traditional ambiance',
          rating: 4.4,
          price: { amount: 400, currency: 'INR', per: 'meal' },
          location: {
            address: 'Assi Ghat, Varanasi',
            nearbyGhats: ['Assi Ghat', 'Tulsi Ghat']
          },
          contact: {
            phone: '+91-9876543214',
            email: 'dining@gangaview.com',
            website: 'https://gangaview.com'
          },
          amenities: ['River View', 'Pure Vegetarian', 'Traditional Music', 'Cultural Shows'],
          images: ['/images/restaurant.jpg'],
          availability: true,
          bookingUrl: 'https://zomato.com/varanasi/ganga-view',
          verified: true
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setServices(mockServices);
    } catch (err) {
      setError('Failed to load tourism services. Please try again.');
      console.error('Tourism services error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = (service: TourismService) => {
    if (service.bookingUrl) {
      window.open(service.bookingUrl, '_blank');
    } else {
      // Show contact information
      toast({
        title: "Contact for Booking",
        description: `Please call ${service.contact.phone || 'contact number'} or email ${service.contact.email || 'contact email'} to book this service.`,
      });
    }
  };

  const filteredServices = selectedType === 'all' 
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

  if (loading) {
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
  }

  return (
    <div className="container-professional space-y-8" data-testid="tourism-booking-container">
      {/* Professional Header */}
      <div className="professional-card section-padding fade-in">
        <h2 className="text-display text-4xl lg:text-5xl mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
          Local Tourism Services
        </h2>
        <p className="text-body text-lg text-white/80 max-w-2xl">
          {ghatName ? `Premium services and experiences near ${ghatName}` : 'Discover authentic Varanasi experiences with verified local partners and seamless booking'}
        </p>
      </div>

      {/* Professional Service Type Navigation */}
      <Tabs value={selectedType} onValueChange={setSelectedType} className="w-full">
        <TabsList className="professional-card grid grid-cols-6 w-full max-w-5xl mx-auto p-2">
          {serviceTypes.map((type) => (
            <TabsTrigger 
              key={type.id} 
              value={type.id}
              className="flex items-center gap-2 text-sm font-medium rounded-lg px-4 py-3 transition-all duration-200 data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400"
              data-testid={`tab-${type.id}`}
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
                <Button 
                  onClick={fetchTourismServices} 
                  className="btn-primary"
                  data-testid="button-retry"
                >
                  Retry Connection
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid-professional grid-3-col">
              {filteredServices.map((service, index) => (
                <Card key={service.id} className="professional-card slide-up group" style={{ animationDelay: `${index * 0.1}s` }}>
                  <CardHeader className="section-padding pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-heading text-xl text-white flex items-center gap-3 mb-2">
                          {service.name}
                          {service.verified && (
                            <Badge className="badge-success">
                              ✓ Verified
                            </Badge>
                          )}
                        </CardTitle>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="text-yellow-400 font-semibold">{service.rating}</span>
                          </div>
                          <span className="text-white/40">•</span>
                          <Badge className="badge-professional capitalize text-xs">
                            {service.type.replace('-', ' ')}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-heading text-2xl font-bold bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">
                          ₹{service.price.amount.toLocaleString()}
                        </div>
                        <div className="text-caption text-white/60">
                          per {service.price.per}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="section-padding pt-0 space-y-6">
                    <CardDescription className="text-body text-white/80 leading-relaxed">
                      {service.description}
                    </CardDescription>

                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="text-body text-white/90">{service.location.address}</span>
                          {service.location.nearbyGhats.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {service.location.nearbyGhats.slice(0, 2).map((ghat) => (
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

                    <div className="space-y-2">
                      <p className="text-caption text-white/60 font-medium">Key Features</p>
                      <div className="flex flex-wrap gap-2">
                        {service.amenities.slice(0, 4).map((amenity) => (
                          <Badge key={amenity} className="bg-purple-500/20 text-purple-400 border border-purple-500/30 text-xs">
                            ✨ {amenity}
                          </Badge>
                        ))}
                        {service.amenities.length > 4 && (
                          <Badge className="bg-purple-500/20 text-purple-400 border border-purple-500/30 text-xs">
                            +{service.amenities.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="section-padding pt-0 space-y-4">
                    <div className="grid grid-cols-2 gap-3 w-full">
                      {service.contact.phone && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="btn-secondary text-sm"
                          onClick={() => window.location.href = `tel:${service.contact.phone}`}
                          data-testid={`button-call-${service.id}`}
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Call Now
                        </Button>
                      )}
                      
                      {service.contact.website && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="btn-secondary text-sm"
                          onClick={() => window.open(service.contact.website, '_blank')}
                          data-testid={`button-website-${service.id}`}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Website
                        </Button>
                      )}
                    </div>

                    <Button
                      className={`w-full font-semibold py-3 rounded-xl transition-all duration-300 ${
                        service.availability 
                          ? 'btn-primary shadow-lg hover:shadow-xl transform hover:-translate-y-0.5' 
                          : 'bg-gray-500/20 text-gray-400 cursor-not-allowed'
                      }`}
                      onClick={() => handleBooking(service)}
                      disabled={!service.availability}
                      data-testid={`button-book-${service.id}`}
                    >
                      {service.availability ? '🎯 Book Experience' : '❌ Currently Unavailable'}
                    </Button>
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