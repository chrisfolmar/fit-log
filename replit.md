# FitLog - Workout Tracker

## Overview
A modern workout tracking application built with React, Express, and PostgreSQL. Users can log diverse workout types (strength, cardio, flexibility, mixed), track exercises with sets/reps/weight/distance/duration, and view their fitness statistics with in-depth analytics.

## Architecture
- **Frontend**: React + Vite, TanStack Query, Wouter routing, Shadcn UI, Tailwind CSS, Recharts
- **Backend**: Express.js REST API
- **Database**: PostgreSQL with Drizzle ORM
- **Theme**: Emerald/teal primary color, Inter font, dark/light mode

## Project Structure
- `shared/schema.ts` - Drizzle schema, Zod validators, TypeScript types
- `server/db.ts` - Database connection pool
- `server/storage.ts` - Storage interface and database implementation
- `server/routes.ts` - REST API endpoints
- `server/seed.ts` - Seed data for initial load
- `client/src/App.tsx` - Root with sidebar layout, routing, theme
- `client/src/pages/` - Dashboard, Workouts list, Log Workout, Workout Detail, Analytics
- `client/src/components/` - Reusable components (StatCard, WorkoutCard, EmptyState, ThemeToggle, AppSidebar)
- `client/src/lib/` - Utilities (constants, theme-provider, queryClient)

## API Endpoints
- `GET /api/workouts` - List all workouts with exercises
- `GET /api/workouts/:id` - Get single workout with exercises
- `POST /api/workouts` - Create workout with exercises
- `DELETE /api/workouts/:id` - Delete workout (cascade exercises)
- `GET /api/stats` - Aggregated statistics
- `GET /api/analytics?types=strength,cardio` - In-depth analytics with optional multi-type filter (weekly trends, type distribution, category breakdown, top exercises, personal records)

## Data Model
- `workouts` - id, name, type (strength/cardio/flexibility/mixed), date, duration, notes, caloriesBurned
- `exercises` - id, workoutId (FK), name, category, sets, reps, weight, duration, distance, notes, orderIndex
