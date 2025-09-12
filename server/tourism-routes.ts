import { Router } from 'express';
import { z } from 'zod';

const router = Router();

// Validation schemas
const hotelSearchSchema = z.object({
  location: z.string().min(1),
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.number().min(1).max(20),
  apiKey: z.string().optional()
});

const restaurantSearchSchema = z.object({
  location: z.string().min(1),
  cuisine: z.string().optional(),
  budget: z.string().optional(),
  apiKey: z.string().optional()
});

const transportBookingSchema = z.object({
  pickup: z.string().min(1),
  destination: z.string().min(1),
  serviceType: z.enum(['ola', 'uber', 'auto']),
  apiKey: z.string().optional()
});

const trainSearchSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  date: z.string(),
  apiKey: z.string().optional()
});

const bookingSchema = z.object({
  serviceType: z.enum(['hotel', 'tour', 'transport', 'restaurant', 'guide']),
  location: z.string().min(1),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  guests: z.number().optional(),
  budget: z.object({
    min: z.number(),
    max: z.number()
  }).optional()
});

const guideSearchSchema = z.object({
  location: z.string().min(1),
  specialization: z.string().optional()
});

// Mock data for demonstration - In production, this would come from real APIs
const mockHotels = [
  {
    id: 'hotel-varanasi-001',
    name: 'Taj Ganges Varanasi',
    rating: 4.5,
    price: { amount: 8500, currency: 'INR', per: 'night' },
    location: 'Nadesar Palace Grounds, Varanasi',
    amenities: ['Luxury', 'River View', 'Spa', 'Fine Dining'],
    bookingUrl: 'https://www.tajhotels.com/en-in/taj/taj-ganges-varanasi/',
    verified: true
  },
  {
    id: 'hotel-varanasi-002',
    name: 'BrijRama Palace',
    rating: 4.3,
    price: { amount: 6500, currency: 'INR', per: 'night' },
    location: 'Darbanga Ghat, Varanasi',
    amenities: ['Heritage', 'Ganga View', 'Traditional', 'Cultural Programs'],
    bookingUrl: 'https://www.brijrama.com/',
    verified: true
  }
];

const mockRestaurants = [
  {
    id: 'restaurant-varanasi-001',
    name: 'Kashi Chat Bhandar',
    rating: 4.7,
    cuisine: 'Street Food',
    price: { amount: 150, currency: 'INR', per: 'meal' },
    location: 'Kachori Gali, Varanasi',
    specialties: ['Kachori', 'Chaat', 'Lassi'],
    verified: true
  },
  {
    id: 'restaurant-varanasi-002',
    name: 'Shree Cafe',
    rating: 4.4,
    cuisine: 'Multi-cuisine',
    price: { amount: 400, currency: 'INR', per: 'meal' },
    location: 'Shivala Ghat, Varanasi',
    specialties: ['Italian', 'Indian', 'Continental'],
    verified: true
  }
];

const mockTransportOptions = [
  {
    id: 'transport-ola-001',
    service: 'Ola',
    type: 'Mini',
    estimatedFare: { amount: 120, currency: 'INR' },
    estimatedTime: '8-12 minutes',
    bookingUrl: 'https://book.olacabs.com/'
  },
  {
    id: 'transport-uber-001',
    service: 'Uber',
    type: 'UberGo',
    estimatedFare: { amount: 130, currency: 'INR' },
    estimatedTime: '10-15 minutes',
    bookingUrl: 'https://m.uber.com/'
  }
];

const mockTrains = [
  {
    id: 'train-001',
    trainNumber: '12560',
    trainName: 'Shiv Ganga Express',
    departure: '06:15',
    arrival: '18:45',
    duration: '12h 30m',
    classes: ['3A', '2A', '1A'],
    availability: 'Available',
    bookingUrl: 'https://www.irctc.co.in/'
  },
  {
    id: 'train-002',
    trainNumber: '14258',
    trainName: 'Kashi Vishwanath Express',
    departure: '11:30',
    arrival: '23:15',
    duration: '11h 45m',
    classes: ['SL', '3A', '2A'],
    availability: 'Waiting List',
    bookingUrl: 'https://www.irctc.co.in/'
  }
];

const mockGuides = [
  {
    id: 'guide-001',
    name: 'Pandit Rajesh Kumar',
    specialization: 'Spiritual & Religious',
    experience: '15 years',
    languages: ['Hindi', 'English', 'Sanskrit'],
    rating: 4.9,
    price: { amount: 1500, currency: 'INR', per: 'day' },
    contact: { phone: '+91-9876543210' },
    verified: true
  },
  {
    id: 'guide-002',
    name: 'Dr. Meera Sharma',
    specialization: 'Historical & Archaeological',
    experience: '12 years',
    languages: ['Hindi', 'English', 'French'],
    rating: 4.8,
    price: { amount: 1800, currency: 'INR', per: 'day' },
    contact: { phone: '+91-9876543211' },
    verified: true
  }
];

// UP Tourism official partners data
const upTourismPartners = [
  {
    id: 'up-partner-001',
    name: 'UP State Tourism Development Corporation',
    category: 'Official',
    services: ['Accommodation', 'Tours', 'Transport'],
    website: 'https://www.uptourism.gov.in/',
    bookingUrl: 'https://www.uptourism.gov.in/pages/display/6-booking',
    verified: true,
    govtApproved: true
  },
  {
    id: 'up-partner-002',
    name: 'Incredible India - Varanasi Circuit',
    category: 'Government Initiative',
    services: ['Cultural Tours', 'Heritage Walks', 'River Cruises'],
    website: 'https://www.incredibleindia.org/',
    verified: true,
    govtApproved: true
  }
];

// Hotel search endpoint
router.post('/hotels', async (req, res) => {
  try {
    const validated = hotelSearchSchema.parse(req.body);
    
    // In production, this would call real hotel booking APIs
    // For now, return mock data with location filtering
    const filteredHotels = mockHotels.filter(hotel => 
      hotel.location.toLowerCase().includes(validated.location.toLowerCase())
    );

    res.json({
      success: true,
      results: filteredHotels,
      totalCount: filteredHotels.length,
      searchParams: validated
    });
  } catch (error) {
    console.error('Hotel search error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid search parameters',
      error: error instanceof z.ZodError ? error.errors : error
    });
  }
});

// Restaurant search endpoint
router.post('/restaurants', async (req, res) => {
  try {
    const validated = restaurantSearchSchema.parse(req.body);
    
    // Filter restaurants by location and cuisine
    let filteredRestaurants = mockRestaurants.filter(restaurant => 
      restaurant.location.toLowerCase().includes(validated.location.toLowerCase())
    );

    if (validated.cuisine) {
      filteredRestaurants = filteredRestaurants.filter(restaurant =>
        restaurant.cuisine.toLowerCase().includes(validated.cuisine!.toLowerCase())
      );
    }

    res.json({
      success: true,
      results: filteredRestaurants,
      totalCount: filteredRestaurants.length,
      searchParams: validated
    });
  } catch (error) {
    console.error('Restaurant search error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid search parameters',
      error: error instanceof z.ZodError ? error.errors : error
    });
  }
});

// Transport booking endpoint
router.post('/transport', async (req, res) => {
  try {
    const validated = transportBookingSchema.parse(req.body);
    
    // Filter transport options by service type
    const filteredTransport = mockTransportOptions.filter(option =>
      option.service.toLowerCase() === validated.serviceType
    );

    res.json({
      success: true,
      results: filteredTransport,
      pickup: validated.pickup,
      destination: validated.destination,
      serviceType: validated.serviceType
    });
  } catch (error) {
    console.error('Transport booking error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid booking parameters',
      error: error instanceof z.ZodError ? error.errors : error
    });
  }
});

// Train search endpoint
router.post('/trains', async (req, res) => {
  try {
    const validated = trainSearchSchema.parse(req.body);
    
    // In production, this would integrate with IRCTC API
    res.json({
      success: true,
      results: mockTrains,
      searchParams: validated,
      irctcBookingUrl: 'https://www.irctc.co.in/'
    });
  } catch (error) {
    console.error('Train search error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid search parameters',
      error: error instanceof z.ZodError ? error.errors : error
    });
  }
});

// General booking endpoint
router.post('/book', async (req, res) => {
  try {
    const validated = bookingSchema.parse(req.body);
    
    // Generate booking ID
    const bookingId = `BK${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    // In production, this would integrate with actual booking systems
    res.json({
      success: true,
      bookingId,
      message: 'Booking request submitted successfully',
      serviceType: validated.serviceType,
      location: validated.location,
      confirmationDetails: {
        bookingId,
        status: 'Pending Confirmation',
        estimatedConfirmationTime: '2-4 hours',
        contactSupport: '+91-1800-123-4567'
      }
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(400).json({
      success: false,
      message: 'Booking failed',
      error: error instanceof z.ZodError ? error.errors : error
    });
  }
});

// Local guides search endpoint
router.post('/guides', async (req, res) => {
  try {
    const validated = guideSearchSchema.parse(req.body);
    
    // Filter guides by specialization if provided
    let filteredGuides = mockGuides;
    
    if (validated.specialization) {
      filteredGuides = mockGuides.filter(guide =>
        guide.specialization.toLowerCase().includes(validated.specialization!.toLowerCase())
      );
    }

    res.json({
      success: true,
      results: filteredGuides,
      totalCount: filteredGuides.length,
      searchParams: validated
    });
  } catch (error) {
    console.error('Guides search error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid search parameters',
      error: error instanceof z.ZodError ? error.errors : error
    });
  }
});

// UP Tourism partners endpoint
router.get('/up-partners', async (req, res) => {
  try {
    res.json({
      success: true,
      partners: upTourismPartners,
      totalCount: upTourismPartners.length,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('UP Tourism partners error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load UP Tourism partners'
    });
  }
});

export default router;