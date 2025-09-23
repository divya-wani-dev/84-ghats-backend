# DataNexus - Varanasi Ghats GPS Audio Guide

A comprehensive GPS-enabled audio guide application for exploring the 84 sacred ghats of Varanasi, integrated with PostgreSQL database.

## Features

- **GPS-Enabled Audio Tours**: Location-based audio content that automatically plays when near a ghat
- **Multi-language Support**: Audio guides available in English and Hindi
- **Interactive Map**: Visual representation of all 84 ghats with real-time user location and marker clustering
- **User Progress Tracking**: Track visited ghats, listening time, and personal journey
- **Tourism Integration**: Connect with hotels, restaurants, transport, trains, local guides, and UP Tourism partners
- **AI Chatbot**: Powered by Perplexity AI for answering questions about ghats, spiritual guidance, and cultural information
- **Offline Support**: Download content for offline access
- **Admin Dashboard**: Manage ghats, view analytics, monitor user feedback, and oversee system operations
- **Audio Player**: Advanced audio controls with playback, pause, seek, and volume management
- **Ghat Browser**: Comprehensive interface for exploring and filtering the 84 sacred ghats
- **Voice Search**: Voice-activated search functionality for hands-free navigation
- **Smart Recommendations**: Personalized ghat recommendations based on user preferences and history
- **User Analytics**: Detailed insights into user behavior, engagement, and journey patterns
- **Feedback System**: Collect and manage user feedback for continuous improvement
- **Dark Mode Toggle**: Seamless switching between light and dark themes
- **Animated Backgrounds**: Spiritual and culturally inspired animated backgrounds
- **Spiritual UI Elements**: Custom UI components with spiritual motifs and animations
- **Tourism Booking**: Integrated booking system for hotels, restaurants, transport, and guides
- **Train Search**: Search and book train tickets with IRCTC integration
- **UP Tourism Partners**: Official partnerships with UP Tourism for verified services
- **Audio Upload and Management**: Upload and manage audio content for ghats
- **Image Upload and Management**: Upload and manage images for ghats and content
- **User Sessions Management**: Track and manage user sessions for better experience
- **Real-time Location Tracking**: Continuous GPS tracking for location-based features
- **Progressive Loading**: Optimized loading with progressive enhancement
- **Advanced Features Panel**: Additional tools and features for enhanced user experience
- **Status Bar**: Real-time status indicators for connection, location, and audio
- **Control Panel**: Centralized controls for map, audio, and settings
- **Enhanced Header**: Improved navigation header with quick access features
- **Ghat Buffer Layer**: Advanced mapping layer for ghat proximity detection
- **Spiritual Backgrounds**: Themed backgrounds reflecting Varanasi's spiritual essence

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Wouter, React Query
- **Backend**: Express.js, TypeScript
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM
- **UI Components**: Radix UI, Shadcn/ui
- **Build Tools**: Vite, ESBuild

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL database (or Neon account)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/datanexus.git
cd datanexus
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your database URL:
```
DATABASE_URL=postgresql://username:password@host/database
PERPLEXITY_API_KEY=your_api_key_here
PORT=5000
```

4. Push database schema:
```bash
npm run db:push
```

5. Seed the database (optional):
```bash
npm run db:seed
```

## Development

Start the development server:
```bash
npm run dev
```

The application will be available at http://localhost:5000

## Database Management

- **Generate migrations**: `npm run db:generate`
- **Run migrations**: `npm run db:migrate`
- **Push schema changes**: `npm run db:push`
- **Seed database**: `npm run db:seed`

## Project Structure

```
datanexus/
├── client/              # Frontend React application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── hooks/       # Custom React hooks
│   │   └── lib/         # Utilities and helpers
├── server/              # Backend Express server
│   ├── routes.ts        # API routes
│   ├── storage.ts       # Storage interface
│   ├── db.ts           # Database connection
│   └── db-storage.ts   # Database implementation
├── shared/             # Shared types and schemas
│   └── schema.ts       # Database schema definitions
└── migrations/         # Database migrations
```

## Available Routes

### Frontend Routes
- `/` - Home page with map and audio player
- `/ghat/:id` - Individual ghat details page
- `/admin` - Admin dashboard

### API Endpoints
- `GET /api/ghats` - List all ghats
- `GET /api/ghats/:id` - Get specific ghat details
- `GET /api/progress/:userId` - Get user progress
- `POST /api/progress/:userId/:ghatId` - Update user progress
- `POST /api/sessions` - Create user session
- `PUT /api/sessions/:sessionId` - Update user session
- `GET /api/sessions/:sessionId` - Get user session details
- `POST /api/feedback` - Submit user feedback
- `GET /api/feedback/recent` - Get recent feedback
- `GET /api/feedback/ghat/:ghatId` - Get feedback for specific ghat
- `GET /api/audio/:ghatId` - Get audio content for ghat
- `GET /api/audio/:ghatId/:language` - Get audio content for ghat in specific language
- `GET /api/audio/language/:language` - Get all audio content in specific language
- `POST /api/chat` - AI chatbot endpoint
- `GET /api/analytics/:userId` - Get user analytics
- `GET /api/recommendations/:userId` - Get personalized recommendations
- `POST /api/upload-audio` - Upload audio files
- `POST /api/upload-images` - Upload image files
- `GET /api/fetch-images` - Fetch image files
- `GET /api/fetch-audios` - Fetch audio files
- `POST /api/register` - User registration
- `POST /api/tourism/hotels` - Search and book hotels
- `POST /api/tourism/restaurants` - Search restaurants
- `POST /api/tourism/transport` - Book transport services
- `POST /api/tourism/trains` - Search train tickets
- `POST /api/tourism/book` - General booking endpoint
- `POST /api/tourism/guides` - Search local guides
- `GET /api/tourism/up-partners` - Get UP Tourism partners

## Building for Production

```bash
npm run build
npm start
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Inspired by the sacred city of Varanasi and its rich cultural heritage
- Built with modern web technologies for optimal performance
- Designed to enhance the spiritual journey of visitors to Varanasi's ghats
