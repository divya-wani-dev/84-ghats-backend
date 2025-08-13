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
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6" data-testid="tourism-booking-container">
      {/* Header */}
      <div className="glass-effect rounded-xl p-6">
        <h2 className="text-3xl font-bold sacred-text mb-2">
          Local Tourism Services
        </h2>
        <p className="text-white/80">
          {ghatName ? `Services near ${ghatName}` : 'Discover authentic Varanasi experiences and book local services'}
        </p>
      </div>

      {/* Service Type Tabs */}
      <Tabs value={selectedType} onValueChange={setSelectedType} className="w-full">
        <TabsList className="glass-effect grid grid-cols-6 w-full max-w-4xl mx-auto">
          {serviceTypes.map((type) => (
            <TabsTrigger 
              key={type.id} 
              value={type.id}
              className="flex items-center gap-2 text-sm"
              data-testid={`tab-${type.id}`}
            >
              <span>{type.icon}</span>
              <span className="hidden sm:inline">{type.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedType} className="mt-6">
          {error ? (
            <Card className="glass-effect border-red-500/30">
              <CardContent className="p-6 text-center">
                <p className="text-red-400">{error}</p>
                <Button 
                  onClick={fetchTourismServices} 
                  className="mt-4 divine-button"
                  data-testid="button-retry"
                >
                  Try Again
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <Card key={service.id} className="divine-card">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-white flex items-center gap-2">
                          {service.name}
                          {service.verified && (
                            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                              Verified
                            </Badge>
                          )}
                        </CardTitle>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-yellow-400 font-medium">{service.rating}</span>
                          <span className="text-white/60 text-sm ml-2 capitalize">
                            {service.type.replace('-', ' ')}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-emerald-400 font-bold text-lg">
                          ₹{service.price.amount.toLocaleString()}
                        </div>
                        <div className="text-white/60 text-sm">
                          per {service.price.per}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <CardDescription className="text-white/80">
                      {service.description}
                    </CardDescription>

                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                        <span className="text-white/70 text-sm">{service.location.address}</span>
                      </div>
                      
                      {service.location.nearbyGhats.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {service.location.nearbyGhats.slice(0, 2).map((ghat) => (
                            <Badge key={ghat} className="bg-blue-500/20 text-blue-400 text-xs">
                              {ghat}
                            </Badge>
                          ))}
                          {service.location.nearbyGhats.length > 2 && (
                            <Badge className="bg-blue-500/20 text-blue-400 text-xs">
                              +{service.location.nearbyGhats.length - 2} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {service.amenities.slice(0, 3).map((amenity) => (
                        <Badge key={amenity} className="bg-purple-500/20 text-purple-400 text-xs">
                          {amenity}
                        </Badge>
                      ))}
                      {service.amenities.length > 3 && (
                        <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                          +{service.amenities.length - 3}
                        </Badge>
                      )}
                    </div>
                  </CardContent>

                  <CardFooter className="space-y-3">
                    <div className="flex gap-2 w-full">
                      {service.contact.phone && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-1 glass-effect hover:bg-emerald-500/20"
                          onClick={() => window.location.href = `tel:${service.contact.phone}`}
                          data-testid={`button-call-${service.id}`}
                        >
                          <Phone className="h-4 w-4 mr-1" />
                          Call
                        </Button>
                      )}
                      
                      {service.contact.website && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-1 glass-effect hover:bg-blue-500/20"
                          onClick={() => window.open(service.contact.website, '_blank')}
                          data-testid={`button-website-${service.id}`}
                        >
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Visit
                        </Button>
                      )}
                    </div>

                    <Button
                      className="w-full divine-button"
                      onClick={() => handleBooking(service)}
                      disabled={!service.availability}
                      data-testid={`button-book-${service.id}`}
                    >
                      {service.availability ? 'Book Now' : 'Not Available'}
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