I've created a comprehensive implementation plan. Here's the summary:

  Plan Summary

  What we're building:
  - Full SaaS job application tracker with Phase 1+2 features
  - shadcn/ui component library throughout
  - AI-powered resume optimization & cover letter generation (OpenAI)
  - Company intelligence (Clearbit logos/data)
  - Multiple views: Cards, Table, Kanban, Timeline
  - Real-time updates, dark/light mode, mobile responsive

  Key decisions:
  - Keep existing Convex schema, constants, validations (they're solid)
  - Delete and rebuild all pages from scratch
  - 25+ shadcn/ui components
  - 13-step implementation order

  New features:
  - Dashboard with analytics charts
  - Applications CRUD with 4 view modes
  - Drag-drop Kanban board
  - Document management with upload
  - AI resume analyzer & cover letter generator
  - Company autocomplete with logos
  - Interview calendar
  - User profile & settings

  Files to delete: 4 page files
  Files to create: ~60+ new files
  Files to keep: Schema, constants, utils, providers

──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
 Ready to code?

 Here is Claude's plan:
╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
 Job Magnet SaaS Platform - Complete Rebuild Plan

 Overview

 Rebuild the Job Application Tracker as a modern SaaS platform with Phase 1 (MVP) + Phase 2 (Core Enhancement) features.

 Tech Stack (Keeping)

 - Next.js 16.1.1 + React 19.2.3
 - Convex 1.31.2 (real-time backend)
 - Clerk (authentication)
 - Tailwind CSS 4
 - Framer Motion, Recharts, TipTap

 Adding

 - shadcn/ui - Component library
 - OpenAI GPT-4 - AI features
 - Clearbit API - Company logos/data
 - @hello-pangea/dnd - Kanban drag-drop
 - next-themes - Dark/light mode

 ---
 Files to DELETE (will rebuild)

 /app/page.tsx
 /app/(auth)/sign-in/page.tsx
 /app/(auth)/sign-up/page.tsx
 /app/(dashboard)/dashboard/page.tsx

 Files to KEEP (already good)

 /convex/schema.ts - comprehensive schema
 /convex/applications.ts - extend with new functions
 /convex/users.ts - extend with new functions
 /lib/constants.ts - status, levels, etc.
 /lib/utils.ts - utility functions
 /lib/validations.ts - Zod schemas
 /providers/* - Convex/Clerk providers
 /app/globals.css - design tokens
 /app/layout.tsx - root layout

 ---
 New Project Structure

 /app
 ├── page.tsx                          # Landing page (rebuild)
 ├── (auth)/
 │   ├── layout.tsx                    # Auth layout
 │   ├── sign-in/[[...sign-in]]/page.tsx
 │   └── sign-up/[[...sign-up]]/page.tsx
 ├── (dashboard)/
 │   ├── layout.tsx                    # Dashboard layout with sidebar
 │   ├── dashboard/page.tsx            # Main dashboard
 │   ├── applications/
 │   │   ├── page.tsx                  # List (cards/table/kanban/timeline)
 │   │   ├── new/page.tsx              # Create form
 │   │   └── [id]/
 │   │       ├── page.tsx              # Detail view
 │   │       └── edit/page.tsx         # Edit form
 │   ├── documents/
 │   │   ├── page.tsx                  # Documents library
 │   │   └── [id]/page.tsx             # Preview
 │   ├── calendar/page.tsx             # Interview calendar
 │   ├── analytics/page.tsx            # Reports & charts
 │   ├── ai/
 │   │   ├── resume/page.tsx           # Resume optimizer
 │   │   └── cover-letter/page.tsx     # Cover letter generator
 │   ├── profile/page.tsx              # User profile
 │   └── settings/page.tsx             # Preferences
 └── api/
     ├── ai/
     │   ├── optimize-resume/route.ts
     │   ├── generate-cover-letter/route.ts
     │   └── analyze-job/route.ts
     ├── company/
     │   ├── logo/route.ts
     │   └── info/route.ts
     └── upload/route.ts

 /components
 ├── ui/                               # shadcn/ui (25+ components)
 ├── layout/
 │   ├── sidebar.tsx
 │   ├── header.tsx
 │   ├── mobile-nav.tsx
 │   ├── user-nav.tsx
 │   └── theme-toggle.tsx
 ├── applications/
 │   ├── application-card.tsx
 │   ├── application-table.tsx
 │   ├── application-kanban.tsx
 │   ├── application-timeline.tsx
 │   ├── application-form.tsx
 │   ├── application-filters.tsx
 │   ├── status-badge.tsx
 │   └── view-toggle.tsx
 ├── documents/
 │   ├── document-card.tsx
 │   ├── document-uploader.tsx
 │   └── document-preview.tsx
 ├── charts/
 │   ├── stats-cards.tsx
 │   ├── conversion-funnel.tsx
 │   ├── applications-chart.tsx
 │   └── status-distribution.tsx
 ├── ai/
 │   ├── resume-analyzer.tsx
 │   ├── resume-suggestions.tsx
 │   ├── cover-letter-generator.tsx
 │   └── cover-letter-preview.tsx
 ├── company/
 │   ├── company-logo.tsx
 │   └── company-search.tsx
 └── shared/
     ├── loading-spinner.tsx
     ├── empty-state.tsx
     ├── page-header.tsx
     └── confirm-dialog.tsx

 /convex (add new files)
 ├── documents.ts                      # Document CRUD
 ├── companies.ts                      # Company cache
 └── analytics.ts                      # Stats queries

 /lib
 ├── hooks/
 │   ├── use-applications.ts
 │   ├── use-documents.ts
 │   ├── use-debounce.ts
 │   └── use-mobile.ts
 └── ai/
     ├── openai.ts                     # OpenAI client
     └── prompts.ts                    # AI prompts

 /providers
 └── theme-provider.tsx                # Dark/light mode

 ---
 Implementation Order

 Step 1: Foundation Setup

 1. Initialize shadcn/ui (npx shadcn@latest init)
 2. Install shadcn components: button, card, input, form, dialog, dropdown-menu, badge, avatar, tabs, skeleton, toast, select, sheet, separator, command, popover, calendar
 3. Add dependencies: @hello-pangea/dnd, next-themes, openai, sonner
 4. Create theme-provider.tsx
 5. Create middleware.ts for auth routes

 Step 2: Layout Components

 1. Build sidebar.tsx (collapsible nav)
 2. Build header.tsx (search, theme toggle, user menu)
 3. Build mobile-nav.tsx (hamburger menu)
 4. Build user-nav.tsx (dropdown)
 5. Create dashboard layout.tsx

 Step 3: Shared Components

 1. Build page-header.tsx
 2. Build empty-state.tsx
 3. Build loading-spinner.tsx
 4. Build confirm-dialog.tsx
 5. Build status-badge.tsx

 Step 4: Applications Feature

 1. Build application-card.tsx
 2. Build application-table.tsx (with sorting)
 3. Build view-toggle.tsx
 4. Build application-filters.tsx
 5. Build application-form.tsx
 6. Create /applications/page.tsx
 7. Create /applications/new/page.tsx
 8. Create /applications/[id]/page.tsx
 9. Create /applications/[id]/edit/page.tsx

 Step 5: Kanban & Timeline Views

 1. Build application-kanban.tsx with drag-drop
 2. Build application-timeline.tsx
 3. Add Convex batchUpdateStatus mutation
 4. Add animations with Framer Motion

 Step 6: Dashboard & Analytics

 1. Build stats-cards.tsx
 2. Build conversion-funnel.tsx
 3. Build applications-chart.tsx
 4. Build status-distribution.tsx
 5. Rebuild dashboard/page.tsx
 6. Create analytics/page.tsx
 7. Add Convex analytics.ts queries

 Step 7: Documents Feature

 1. Create convex/documents.ts
 2. Build document-uploader.tsx
 3. Build document-card.tsx
 4. Build document-preview.tsx
 5. Create /documents/page.tsx

 Step 8: Profile & Settings

 1. Build profile-form.tsx
 2. Create /profile/page.tsx
 3. Create /settings/page.tsx
 4. Add preference mutations

 Step 9: AI Features

 1. Create lib/ai/openai.ts client
 2. Create lib/ai/prompts.ts
 3. Create /api/ai/optimize-resume/route.ts
 4. Create /api/ai/generate-cover-letter/route.ts
 5. Build resume-analyzer.tsx
 6. Build resume-suggestions.tsx
 7. Build cover-letter-generator.tsx
 8. Create /ai/resume/page.tsx
 9. Create /ai/cover-letter/page.tsx

 Step 10: Company Intelligence

 1. Create /api/company/logo/route.ts (Clearbit)
 2. Create /api/company/info/route.ts
 3. Create convex/companies.ts
 4. Build company-logo.tsx
 5. Build company-search.tsx (autocomplete)

 Step 11: Calendar

 1. Build interview-calendar.tsx
 2. Build interview-form.tsx
 3. Create /calendar/page.tsx

 Step 12: Landing Page

 1. Rebuild landing page with sections
 2. Add hero, features, pricing, testimonials
 3. Add Framer Motion animations

 Step 13: Polish

 1. Mobile responsiveness testing
 2. Error boundaries
 3. Loading states everywhere
 4. Performance optimization
 5. Accessibility audit

 ---
 Environment Variables Needed

 # Existing
 CONVEX_DEPLOYMENT=
 NEXT_PUBLIC_CONVEX_URL=
 NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
 CLERK_SECRET_KEY=

 # New
 OPENAI_API_KEY=
 CLEARBIT_API_KEY=
 NEXT_PUBLIC_APP_URL=

 ---
 Key Patterns

 Data Fetching

 - Use Convex useQuery for reads
 - Use Convex useMutation for writes
 - Real-time updates automatic

 Forms

 - React Hook Form + Zod validation
 - Use existing /lib/validations.ts schemas

 Styling

 - shadcn/ui components as base
 - Tailwind utilities for customization
 - CSS variables from globals.css for theming

 State

 - Server state: Convex
 - UI state: React useState/useReducer
 - URL state: for shareable filters

 ---
 Critical Files Reference

 1. /convex/schema.ts - Database schema (keep aligned)
 2. /lib/constants.ts - Status/level constants
 3. /lib/validations.ts - Zod schemas
 4. /app/globals.css - CSS variables for theming
 5. /providers/convex-client-provider.tsx - Auth pattern
