# Job Magnet 🧲

An intelligent job application tracker with AI-powered insights, resume optimization, and email integration.

https://www.perplexity.ai/search/review-this-job-tracker-and-co-unrFcsJTRyKDiXZUlIp_nA?preview=1 

## 🚀 Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **Backend**: Convex (real-time database)
- **Auth**: Clerk (OAuth, email/password, 2FA)
- **AI**: OpenAI GPT-4 (ready to integrate)
- **Styling**: Tailwind CSS 4.0 with custom design system
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod validation

## 📦 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Clone and install dependencies**:
   ```bash
   cd job-magnet
   npm install
   ```

2. **Set up Convex**:
   ```bash
   npx convex dev
   ```
   - Choose "Login or create an account" if you want to deploy
   - Or "Start without an account" for local development
   - Copy the `NEXT_PUBLIC_CONVEX_URL` when provided

3. **Set up Clerk**:
   - Go to [clerk.com](https://clerk.com) and create an account
   - Create a new application
   - Enable OAuth providers (Google, LinkedIn, Microsoft, GitHub)
   - Copy your API keys from the dashboard

4. **Configure environment variables**:
   
   Create `.env.local` in the root directory:
   ```env
   # Convex
   CONVEX_DEPLOYMENT=your_deployment_id
   NEXT_PUBLIC_CONVEX_URL=https://your_deployment.convex.cloud
   
   # Clerk
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   
   # Clerk redirects
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL=/dashboard
   NEXT_PUBLIC_CLERK_SIGN_UP_FORCE_REDIRECT_URL=/dashboard
   ```

5. **Run the development servers**:
   
   You'll need two terminal windows:
   
   **Terminal 1 - Convex**:
   ```bash
   npx convex dev
   ```
   
   **Terminal 2 - Next.js**:
   ```bash
   npm run dev
   ```

6. **Open your browser**:
   ```
   http://localhost:3001
   ```

## 🗂️ Project Structure

```
job-magnet/
├── app/                      # Next.js app directory
│   ├── (auth)/              # Auth pages (sign-in, sign-up)
│   ├── (dashboard)/         # Protected dashboard routes
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Landing page
│   └── globals.css          # Global styles
├── convex/                  # Convex backend
│   ├── schema.ts           # Database schema
│   ├── applications.ts     # Application functions
│   └── users.ts            # User functions
├── lib/                    # Utilities
│   ├── utils.ts           # Helper functions
│   ├── constants.ts       # App constants
│   └── validations.ts     # Zod schemas
├── components/            # React components
├── providers/             # Context providers
└── middleware.ts          # Route protection
```

## 🎯 Features

### ✅ Completed (Phase 1)
- User authentication (Clerk)
- User profile management
- Real-time database (Convex)
- Landing page with modern design
- Dashboard with statistics
- Application tracking schema
- Dark mode support
- Responsive design

### 🚧 Coming Soon (Phase 2)
- Application CRUD interface
- Kanban board view
- Timeline view
- Document management
- AI resume optimization
- Cover letter generation
- Email integration
- Analytics and reporting

## 📝 Database Schema

The application uses Convex with the following tables:

- **users** - User profiles and preferences
- **applications** - Job applications with status tracking
- **companies** - Company information and logos
- **documents** - Resumes, cover letters, certificates
- **emailSync** - Email account connections
- **emails** - Job-related email metadata
- **activityLog** - User action tracking

## 🎨 Design System

- **Primary Color**: Blue to Purple gradient
- **Status Colors**: Blue (Applied), Purple (Interview), Green (Offer), Red (Rejected)
- **Typography**: Inter font family
- **Animations**: Smooth transitions with Framer Motion
- **Dark Mode**: Full support with system preference detection

## 🔒 Security

- Clerk authentication with OAuth support
- Protected routes with middleware
- Environment variable separation
- Type-safe database operations
- Input validation with Zod

## 📚 Documentation

See [walkthrough.md](./.gemini/antigravity/brain/bd86006d-a9d1-42d5-b71b-686bba4782e3/walkthrough.md) for detailed implementation documentation.

## 🤝 Contributing

This is a personal project, but feel free to fork and customize for your own use!

## 📄 License

MIT License - feel free to use this for your own job search!

---

Built with ❤️ using Next.js, Convex, and Clerk
