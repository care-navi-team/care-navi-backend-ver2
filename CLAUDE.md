# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Care Navi 2** is the next iteration of a Korean healthcare management application. The original project consists of:
- **Frontend**: React Native Expo application (`care_navi_expo/carenavi/`)
- **Backend**: Node.js/Express REST API with Prisma ORM (`care_navi_backend/`)

This repository (`care_navi2`) appears to be a new version/iteration of the project.

## Original Project Architecture

### Backend Stack (Node.js)
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with bcrypt password hashing
- **File Handling**: Multer for uploads, PDF processing with pdf2pic
- **Documentation**: Swagger/OpenAPI integration
- **Deployment**: Railway-ready with specific build scripts

### Frontend Stack (React Native Expo)
- **Framework**: React Native Expo (v54) with TypeScript
- **Navigation**: File-based routing with expo-router (v6)
- **React**: Version 19.1.0 with experimental React Compiler
- **Theming**: Custom dual theme system (light/dark)
- **Authentication**: Kakao login integration
- **UI**: Pure React Native StyleSheet, SVG icons, haptic feedback

### Core Application Features
- **User Management**: Patients, caregivers, and admin roles
- **Care Requests**: Medical, daily, emergency, and companion care
- **Health Tracking**: Dashboard with circular progress indicators
- **Daily Routines**: Eating, exercise, sleep, medication, mental health
- **File Uploads**: Medical document processing with OCR capabilities
- **Multi-language**: Korean UI throughout

## Common Development Commands

### Backend Development
```bash
npm install              # Install dependencies
npm run dev             # Start development server with nodemon
npm run build           # TypeScript compilation + Prisma generate
npm start               # Production server (includes Prisma push)
npm run railway:build   # Railway deployment build
npm run railway:start   # Railway deployment start
```

### Frontend Development
```bash
npm install             # Install dependencies
npx expo start          # Start Expo development server
npm run android         # Run on Android device/emulator
npm run ios             # Run on iOS device/simulator
npm run web             # Run in web browser
npm run lint            # Run ESLint
npm run reset-project   # Reset to blank project
```

### Database Operations
```bash
npx prisma generate     # Generate Prisma client
npx prisma db push      # Push schema to database
npx prisma studio       # Open Prisma Studio
```

## Architecture Patterns

### Backend API Structure
- RESTful endpoints with consistent response format
- JWT authentication middleware
- Swagger documentation at `/api-docs`
- File upload handling with structured storage
- Error handling with standardized error responses

### Frontend Component Architecture
- File-based routing in `app/` directory
- Reusable UI components in `/components/ui/`
- Themed components (`ThemedText`, `ThemedView`)
- Custom hooks for theme and color management
- TypeScript strict mode with path aliases (`@/*`)

### Database Schema Patterns
- User roles: patient, caregiver, admin
- Care request workflow with status tracking
- Location data with optional coordinates
- File metadata tracking for uploads

## Key Configuration Notes

### Backend Environment
- **Database**: PostgreSQL connection via DATABASE_URL
- **Authentication**: JWT_SECRET for token signing
- **File Storage**: Local upload directory with organized structure
- **CORS**: Configured for frontend origins
- **Security**: Helmet middleware for security headers

### Frontend Configuration
- **New Architecture**: Enabled for improved performance
- **Cross-platform**: iOS, Android, and web deployment ready
- **Adaptive icons**: Full Android adaptive icon setup
- **Static web output**: Configured for web deployment
- **TypeScript**: Strict mode with comprehensive type checking

## Integration Patterns

### Authentication Flow
- Backend: JWT token generation and validation
- Frontend: Async storage for token persistence
- Kakao login integration for social authentication

### File Upload Process
- Frontend: expo-document-picker for file selection
- Backend: Multer middleware with PDF processing
- OCR integration: Naver Clova OCR for document processing

### API Communication
- Base URL configuration for environment switching
- Standardized request/response patterns
- Error handling with user-friendly messages

## Development Workflow Notes

- **No testing setup**: Consider adding Jest for backend, React Native Testing Library for frontend
- **State management**: Currently uses local state; consider Context API or Redux for complex global state
- **API documentation**: Swagger automatically generated from JSDoc comments
- **Deployment**: Railway configuration ready for backend, Expo build service for mobile app