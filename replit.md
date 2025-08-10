# Overview

This is a comprehensive HRMS (Human Resource Management System) portal for Induct IP Pvt Ltd, focused on attendance and leave management. The application provides separate interfaces for administrators and employees, enabling efficient workforce management through attendance tracking, leave application processing, and comprehensive reporting capabilities.

The system is built as a full-stack application with a React-based frontend and Express.js backend, designed to handle the complete employee lifecycle from onboarding to daily attendance management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing with role-based navigation
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for consistent, accessible components
- **Styling**: Tailwind CSS with custom design tokens for Induct IP brand colors (navy blue and red color scheme)
- **Form Handling**: React Hook Form with Zod validation for robust form management
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Framework**: Express.js with TypeScript for API development
- **Authentication**: Dual authentication system supporting both Replit OIDC and custom login with bcrypt password hashing
- **Session Management**: Express session with PostgreSQL session store for persistent user sessions
- **Database Layer**: Drizzle ORM for type-safe database operations with PostgreSQL
- **API Design**: RESTful API with role-based access control and comprehensive error handling
- **File Structure**: Modular architecture with separate route handlers, storage layer, and middleware

## Database Schema
- **Users Table**: Stores both admin and employee profiles with role-based access, department assignments, and authentication credentials
- **Departments Table**: Organizational structure management
- **Attendance Table**: Daily check-in/check-out records with status tracking (present, late, half-day, absent, leave)
- **Leaves Table**: Leave applications with approval workflow and type categorization
- **Leave Balances Table**: Annual leave allocation and tracking per employee
- **Sessions Table**: Secure session storage for authentication state

## Role-Based Access Control
- **Admin Role**: Full system access including employee management, attendance oversight, leave approval, and comprehensive reporting
- **Employee Role**: Self-service capabilities for attendance marking, leave applications, and personal profile management
- **Route Protection**: Frontend and backend validation ensuring users only access authorized features

## Key Features Implementation
- **Attendance System**: Real-time check-in/check-out with automatic time calculation and status determination
- **Leave Management**: Complete workflow from application to approval with email notifications and balance tracking
- **Dashboard Analytics**: Role-specific dashboards with real-time statistics and quick action capabilities
- **Responsive Design**: Mobile-first approach ensuring usability across all device types
- **Dark Mode Support**: Theme switching capability for user preference

# External Dependencies

## Database
- **PostgreSQL**: Primary database using Neon serverless PostgreSQL for scalability and reliability
- **Drizzle ORM**: Type-safe database interactions with automatic migration support

## Authentication Services
- **Replit Auth**: OAuth integration for development environment authentication
- **bcrypt**: Password hashing for secure credential storage

## UI and Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first styling framework with custom brand theme
- **Lucide Icons**: Modern icon library for consistent iconography
- **Font Awesome**: Supplementary icons for dashboard and interface elements

## Development Tools
- **TypeScript**: Type safety across frontend and backend
- **Vite**: Development server and build optimization
- **React Query**: Server state management and caching
- **Zod**: Schema validation for forms and API endpoints

## Session and Security
- **connect-pg-simple**: PostgreSQL session store for persistent login sessions
- **express-session**: Session management middleware
- **CORS**: Cross-origin resource sharing configuration for API security

The application is structured to support deployment on platforms like Replit while maintaining compatibility with external hosting services for production use.