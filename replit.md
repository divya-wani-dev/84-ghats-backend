# 84 Ghats of Varanasi - Sacred Audio Journey

## Overview

A GPS-enabled audio guide application for exploring the 84 sacred ghats of Varanasi. This Progressive Web App (PWA) provides an immersive spiritual journey with multi-language audio content, offline capabilities, and intelligent location-based features. The application serves as a digital companion for pilgrims and tourists visiting the holy city of Varanasi, offering rich cultural and historical information about each ghat through synchronized audio content.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Build System**: Vite for fast development and optimized production builds
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom sacred-themed color palette and gradients
- **State Management**: TanStack Query (React Query) for server state and caching
- **Routing**: Wouter for lightweight client-side routing
- **Progressive Web App**: Service Worker implementation for offline functionality and caching

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **API Design**: RESTful API with JSON responses
- **Development**: Hot module replacement and middleware-based request logging
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Static Assets**: Integrated with Vite for development and production asset serving

### Data Layer
- **ORM**: Drizzle ORM for type-safe database interactions
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema**: Comprehensive data model covering ghats, user progress, sessions, feedback, and audio content
- **Migrations**: Drizzle Kit for database schema management and version control

### Location Services
- **GPS Integration**: Browser Geolocation API with high accuracy positioning
- **Proximity Detection**: Configurable range-based ghat detection (25-200 meters)
- **Location Permissions**: Progressive permission requests with fallback handling

### Audio System
- **Multi-language Support**: 8+ Indian languages including Hindi, English, Marathi, Tamil, Telugu, Gujarati
- **Playback Controls**: Full audio player with play/pause, seek, speed control, and volume adjustment
- **Offline Audio**: Service Worker caching for audio content availability without internet

### PWA Features
- **Offline Functionality**: Service Worker implementation with multiple cache strategies
- **App Manifest**: Complete PWA manifest with icons, shortcuts, and app metadata
- **Install Prompts**: Native app-like installation experience
- **Background Sync**: Offline data synchronization when connectivity returns

### Performance Optimizations
- **Code Splitting**: Vite-based lazy loading and tree shaking
- **Asset Optimization**: Automatic image optimization and compression
- **Caching Strategy**: Multi-layer caching (browser, service worker, API)
- **Bundle Analysis**: Optimized chunk sizes for fast loading

## External Dependencies

### Core Technologies
- **@neondatabase/serverless**: PostgreSQL serverless database connection
- **drizzle-orm**: Type-safe ORM with PostgreSQL adapter
- **@tanstack/react-query**: Server state management and caching
- **express**: Node.js web framework for API routes

### UI and Styling
- **@radix-ui**: Complete set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for styling
- **lucide-react**: Modern icon library

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Type checking and development experience
- **esbuild**: Fast JavaScript bundler for production
- **tsx**: TypeScript execution for development

### Location and Audio
- **Browser Geolocation API**: Native GPS access
- **Web Audio API**: Advanced audio playback controls
- **Service Worker API**: Offline functionality and background sync

### PWA Infrastructure
- **Service Worker**: Custom implementation for offline caching
- **Web App Manifest**: PWA installation and metadata
- **IndexedDB**: Client-side database for offline data storage