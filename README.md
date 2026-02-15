# FitLog - Workout Tracker

A modern, full-stack workout tracking application built to log diverse workout types, track personal records, and visualize fitness progress with in-depth analytics.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=000)
![Express](https://img.shields.io/badge/Express-000?logo=express&logoColor=fff)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=fff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=fff)

## Features

### Workout Logging
- Support for **strength**, **cardio**, **flexibility**, and **mixed** workout types
- Per-exercise tracking: sets, reps, weight, distance, duration, and category
- Dynamic form fields that adapt to the selected workout type
- Add multiple exercises per session with drag-handle ordering

### Workout Management
- Browse all logged workouts with search and type filtering
- Detailed workout view with full exercise breakdown
- Delete workouts with confirmation dialog

### Analytics Dashboard
- **Summary stats**: total workouts, current streak, best week, total time, average duration, calories burned
- **Weekly Activity**: bar chart showing workout frequency and duration trends
- **Exercise Progress**: line charts tracking improvement over time for individual exercises (weight, distance, duration)
- **Training Balance**: radar chart visualizing muscle group distribution (push/pull/legs/core/cardio/flexibility)
- **Workout Mix**: pie chart of workout type distribution
- **Training Volume**: volume trends over time
- **Personal Records**: weight PRs (kg), distance PRs (km), and duration PRs (min)
- Multi-type filtering that updates all charts and stats in real-time

### Design & UX
- Clean, responsive layout with collapsible sidebar navigation
- Dark and light mode with smooth toggle
- Skeleton loading states throughout
- Meaningful empty states with guided CTAs
- Consistent emerald/teal color theme

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, TypeScript |
| Routing | Wouter |
| State Management | TanStack Query v5 |
| UI Components | Shadcn UI, Radix Primitives |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Forms | React Hook Form + Zod validation |
| Backend | Express.js |
| Database | PostgreSQL |
| ORM | Drizzle ORM |

## Project Structure

```
client/
  src/
    pages/          Dashboard, Workouts, Log Workout, Workout Detail, Analytics
    components/     Reusable UI (StatCard, WorkoutCard, EmptyState, AppSidebar, ThemeToggle)
    lib/            Utilities, constants, theme provider, query client
server/
  routes.ts         REST API endpoints
  storage.ts        Database queries and business logic
  db.ts             Connection pool
  seed.ts           Sample data for initial load
shared/
  schema.ts         Drizzle schema, Zod validators, TypeScript types
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/workouts` | List all workouts with exercises |
| `GET` | `/api/workouts/:id` | Get single workout with exercises |
| `POST` | `/api/workouts` | Create workout with exercises |
| `DELETE` | `/api/workouts/:id` | Delete workout and cascade exercises |
| `GET` | `/api/stats` | Aggregated dashboard statistics |
| `GET` | `/api/analytics?types=strength,cardio` | In-depth analytics with optional type filter |

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL database

### Installation

```bash
npm install
```

### Environment Variables

Set `DATABASE_URL` to your PostgreSQL connection string.

### Run

```bash
npm run dev
```

The application starts on port 5000, serving both the API and frontend.

## Data Model

**Workouts** store session-level data: name, type, date, duration, notes, and calories burned.

**Exercises** belong to a workout and track: name, category (push/pull/legs/core/cardio/flexibility/other), sets, reps, weight, duration, distance, notes, and display order.

## License

MIT
