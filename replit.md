# SRI SAI TEX - Textile Management System

## Overview

SRI SAI TEX is a full-stack textile business management application for a textile manufacturer/exporter. It handles billing (invoice creation and PDF generation), sales tracking with analytics, and inventory/stock management (purchase recording and tracking). The application follows a monorepo structure with a React frontend, Express backend, and PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Monorepo Structure
The project uses a three-folder monorepo pattern:
- **`client/`** — React SPA frontend
- **`server/`** — Express API backend
- **`shared/`** — Shared types, schemas, and route definitions used by both client and server

### Frontend (`client/src/`)
- **Framework**: React with TypeScript, bundled by Vite
- **Routing**: `wouter` (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management. No global client state library — auth state is derived from a React Query cache entry.
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives, styled with Tailwind CSS and CSS variables for theming
- **Forms**: react-hook-form with zod resolvers for validation
- **Icons**: lucide-react
- **Date Handling**: date-fns
- **Key Pages**: Login, Bills (list), NewBill (create), BillDetails (view + PDF), Sales (analytics), StockAdd (purchase entry), StockTracking (inventory log)
- **Design Approach**: Mobile-first with responsive sidebar navigation. Custom theme with Inter + Playfair Display fonts and an indigo/slate color scheme.

### Backend (`server/`)
- **Framework**: Express 5 running on Node.js with TypeScript (executed via `tsx`)
- **API Pattern**: RESTful JSON API under `/api/` prefix. Route definitions are shared between client and server via `shared/routes.ts`.
- **Authentication**: Passport.js with local strategy (username/password). Sessions stored in PostgreSQL via `connect-pg-simple`. Passwords hashed with scrypt.
- **PDF Generation**: Server-side PDF creation using `pdfmake` with Roboto fonts for bill/invoice downloads
- **Dev Server**: Vite dev server is integrated as middleware in development mode (via `server/vite.ts`). In production, pre-built static files are served from `dist/public`.

### Database
- **Database**: PostgreSQL (required — `DATABASE_URL` environment variable must be set)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-validation bridging
- **Schema** (`shared/schema.ts`): 
  - `users` — authentication (id, username, hashed password)
  - `bills` — invoice headers (billNo, companyName, billDate, totalAmount, finalized)
  - `billItems` — line items per bill (colour, count, weight, quantity, amount)
  - `purchases` — stock purchase headers (purchaseRefNo, supplierName, purchaseDate, totalAmount)
  - `purchaseItems` — line items per purchase (colour, count, weight, quantity, amount)
- **Migrations**: Managed via `drizzle-kit push` (`npm run db:push`). Migration files output to `./migrations/`.
- **Storage Layer**: `server/storage.ts` implements an `IStorage` interface with a `DatabaseStorage` class, providing a clean abstraction over database operations.

### Build System
- **Development**: `npm run dev` — runs the Express server with Vite middleware for HMR
- **Production Build**: `npm run build` — Vite builds the client to `dist/public`, esbuild bundles the server to `dist/index.cjs`. Frequently-used server dependencies are bundled (not externalized) to reduce cold-start time.
- **Production Start**: `npm start` — runs the bundled server from `dist/index.cjs`

### Shared Code (`shared/`)
- `schema.ts` — Drizzle table definitions, Zod validation schemas, and TypeScript types
- `routes.ts` — API route definitions (paths, methods, input/output schemas) used by both frontend hooks and backend handlers to maintain type safety

### Path Aliases
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets` → `attached_assets/`

## External Dependencies

### Required Services
- **PostgreSQL Database**: Required. Connection via `DATABASE_URL` environment variable. Used for all data storage and session management.

### Key NPM Packages
- **Server**: express, passport, passport-local, express-session, connect-pg-simple, drizzle-orm, pg, pdfmake, zod
- **Client**: react, react-dom, wouter, @tanstack/react-query, react-hook-form, @hookform/resolvers, recharts, date-fns, framer-motion, lucide-react
- **UI**: Full shadcn/ui component library (Radix UI primitives, tailwindcss, class-variance-authority, clsx, tailwind-merge, vaul, cmdk, embla-carousel-react)
- **Build**: vite, @vitejs/plugin-react, esbuild, tsx, typescript, drizzle-kit

### Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (required)
- `SESSION_SECRET` — Session encryption secret (falls back to a default in development)