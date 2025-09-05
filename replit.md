# Overview

This is a decentralized SocialFi (Social Finance) platform called I9TE that combines traditional social media features with blockchain-based token economies. The platform enables users to interact socially while earning and spending tokens, with premium verification tiers available through Stripe subscriptions. Key features include real-time messaging, social posts, quests/challenges, wallet management, and creator monetization tools.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with page-based structure
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI components with Tailwind CSS for styling using shadcn/ui design system
- **Real-time Communication**: WebSocket integration for live chat functionality

## Backend Architecture
- **Server Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API with organized route handlers
- **Real-time Features**: WebSocket server for instant messaging using the 'ws' library
- **Session Management**: Express sessions with PostgreSQL session store using connect-pg-simple
- **Error Handling**: Centralized error handling middleware with structured logging

## Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema Design**: Comprehensive schema supporting users, posts, comments, messages, quests, transactions, and social relationships (follows, likes)

## Authentication and Authorization
- **Payment Processing**: Stripe integration for subscription-based verification tiers
- **User Management**: User accounts with profile management, verification status, and token balances
- **Session Storage**: PostgreSQL-backed sessions for persistent authentication

## External Dependencies
- **Database**: Neon PostgreSQL serverless database
- **Payment Processing**: Stripe for handling subscription payments and customer management
- **Real-time Infrastructure**: WebSocket connections for live chat and notifications
- **CDN/Assets**: Image hosting for user avatars and media content
- **Development Tools**: Replit-specific plugins for development environment integration

The architecture follows a monorepo pattern with shared TypeScript types between frontend and backend, enabling type safety across the full stack. The application uses a mobile-first responsive design with dedicated mobile navigation components.