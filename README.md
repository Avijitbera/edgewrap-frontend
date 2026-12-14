# EdgeWrap Frontend

> Modern Next.js dashboard for EdgeWrap — the AI-powered API security and acceleration platform built on Cloudflare Workers.

EdgeWrap is a comprehensive edge computing platform that provides API security, caching, DDoS protection, bot detection, and AI-powered insights at the edge. This frontend application is the management dashboard for configuring projects, monitoring traffic, and managing billing.

---

## 🚀 Overview

EdgeWrap combines **8+ edge services** and **9 AI modules** to protect, accelerate, and optimize your APIs globally. The platform runs on Cloudflare's global edge network across 300+ locations with <10ms average latency.

### Key Features

- **AI-Powered Security** — WAF, bot detection, secret scanning with ML-based threat analysis
- **DDoS Protection** — Adaptive rate limiting with challenge/block/mitigation strategies
- **Edge Cache** — Distributed caching with AI TTL optimization
- **Circuit Breaker** — Self-healing auto-healer with AI diagnosis
- **Smart Routing** — Geo-aware, health-based origin selection with automatic failover
- **Real-time Analytics** — Traffic insights, latency metrics, AI-generated summaries
- **Team Collaboration** — Project sharing, role-based access, invitation system
- **Flexible Billing** — Stripe & Polar integration with pay-as-you-go support

---

## 📋 Table of Contents

- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Features](#features)
- [API Integration](#api-integration)
- [Environment Variables](#environment-variables)
- [Development](#development)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## 🏗 Architecture

The frontend is a **Next.js 16** application using the App Router with React 19 and TypeScript. It communicates with a Cloudflare Workers backend API deployed at `server.edgewrap.pro`.

```
┌─────────────────────────────────────────────────────────┐
│                   Next.js Frontend                       │
│  (React 19 + TypeScript + Tailwind CSS + Framer Motion) │
└──────────────────┬──────────────────────────────────────┘
                   │
                   │ REST API (JWT Auth)
                   │
┌──────────────────▼──────────────────────────────────────┐
│          Cloudflare Workers Backend                      │
│   (Hono + D1 SQLite + KV + R2 + Queues + Durable Objects)│
└──────────────────┬──────────────────────────────────────┘
                   │
                   │ Edge Proxy
                   │
┌──────────────────▼──────────────────────────────────────┐
│              Customer Origin APIs                        │
└─────────────────────────────────────────────────────────┘
```

---

## 🛠 Tech Stack

### Core Framework
- **Next.js 16.2.7** — React framework with App Router
- **React 19.2.4** — UI library
- **TypeScript 5** — Type safety

### Styling & UI
- **Tailwind CSS 4** — Utility-first CSS framework
- **Framer Motion 12** — Animation library
- **shadcn/ui** — Radix UI component library
- **Lucide React** — Icon library
- **Recharts** — Chart library for analytics

### State & Data Fetching
- **TanStack React Query 5** — Server state management
- **next-themes** — Dark/light mode support

### Design System
- **CVA (class-variance-authority)** — Component variants
- **clsx** — Conditional classnames
- **tailwind-merge** — Merge Tailwind classes

---

## 🎯 Getting Started

### Prerequisites

- **Node.js 20+** (or compatible runtime)
- **pnpm** (recommended) or npm/yarn
- Backend API running at `server.edgewrap.pro` or locally

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/edgewrap.git
cd edgewrap/frontend

# Install dependencies
pnpm install

# Start the development server
pnpm dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

### Quick Start Commands

```bash
pnpm dev      # Start development server
pnpm build    # Build for production
pnpm start    # Start production server
pnpm lint     # Run ESLint
```

---

## 📂 Project Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication routes
│   │   ├── login/
│   │   ├── signup/
│   │   ├── verify-email/
│   │   └── reset-password/
│   ├── (dashboard)/              # Authenticated dashboard
│   │   └── dashboard/
│   │       ├── ai-insights/      # AI-powered insights
│   │       ├── alerts/           # Alert management
│   │       ├── analytics/        # Traffic analytics
│   │       ├── api-keys/         # API key management
│   │       ├── billing/          # Subscription & billing
│   │       ├── bot-detection/    # Bot event logs
│   │       ├── cache/            # Cache configuration
│   │       ├── circuit-breaker/  # Circuit breaker events
│   │       ├── ddos/             # DDoS protection
│   │       ├── email/            # Email deliverability
│   │       ├── geo-residency/    # Data residency
│   │       ├── ip-reputation/    # IP threat feeds
│   │       ├── load-balancer/    # Origin balancing
│   │       ├── logs/             # Request logs
│   │       ├── members/          # Team members
│   │       ├── origins/          # Origin management
│   │       ├── replay/           # Request replay
│   │       ├── rules/            # Edge rules engine
│   │       ├── sandbox/          # API testing sandbox
│   │       ├── secret-shield/    # Secret scanning
│   │       ├── settings/         # Project settings
│   │       ├── shadow-traffic/   # Shadow deployments
│   │       ├── threat-feeds/     # Threat intelligence
│   │       └── waf/              # Web Application Firewall
│   ├── (landing)/                # Marketing pages
│   │   ├── pricing/
│   │   ├── privacy/
│   │   ├── terms/
│   │   └── contact-sales/
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
├── components/                   # React components
│   ├── auth/                     # Auth components
│   ├── billing/                  # Billing components
│   ├── layout/                   # Layout components
│   ├── providers/                # Context providers
│   └── ui/                       # UI primitives (shadcn)
├── lib/                          # Utilities
│   ├── api.ts                    # API client & fetch wrapper
│   ├── queries/                  # React Query hooks
│   │   ├── billing.ts
│   │   ├── projects.ts
│   │   ├── analytics.ts
│   │   └── ...
│   └── utils.ts                  # Helper functions
├── public/                       # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.ts
```

---

## ✨ Features

### 🔐 Authentication
- **Email/Password** — Traditional auth with email verification
- **OAuth** — Google & GitHub social login
- **JWT Sessions** — Secure token-based authentication
- **Password Reset** — Email-based recovery flow

### 📊 Dashboard Features

#### Project Management
- Create unlimited projects (plan-based limits)
- Configure custom domains & subdomains
- Multi-origin routing with health checks
- Project transfer & team invitations
- Role-based access control (Owner, Admin, Developer, Viewer)

#### Security & Protection
- **WAF (Web Application Firewall)** — OWASP rules + AI anomaly detection
- **DDoS Shield** — Adaptive rate limiting with JS/managed challenges
- **Bot Detection** — ML-based bot scoring with user-agent analysis
- **Secret Shield** — Regex + AI scanning for exposed secrets/PII
- **IP Reputation** — Threat feed integration & blocklists

#### Performance & Reliability
- **Edge Cache** — Global caching with custom TTL rules
- **Circuit Breaker** — Auto-healing with AI diagnosis
- **Load Balancer** — Health-aware origin routing with EMA latency tracking
- **Geo Routing** — Location-based origin selection

#### Developer Tools
- **API Sandbox** — Test endpoints with live request builder
- **Request Logs** — Detailed logging with filtering & search
- **Request Replay** — Replay historical requests for debugging
- **Shadow Traffic** — Test deployments with production traffic copies
- **Custom Rules** — Conditional request/response transformations

#### Analytics & Insights
- **Real-time Metrics** — Request volume, latency (p50/p95), error rates
- **AI Insights** — Automatic anomaly detection & recommendations
- **Traffic Analysis** — Top paths, origins, status codes, cache performance
- **Usage Tracking** — Quota monitoring for requests, bandwidth, AI calls

#### Billing & Plans
- **Free Tier** — 20K requests/month, 3 projects, basic features
- **Starter Plan** — $19/mo (2M requests, pay-as-you-go enabled)
- **Pro Plan** — $49/mo (10M requests, all 9 AI modules)
- **Team Plan** — $129/mo (50M requests, 50 projects, 1TB bandwidth)
- **Stripe & Polar** — Dual payment provider support
- **Pay-as-you-go** — Overage billing at $0.02 per 10K requests

---

## 🔌 API Integration

The frontend communicates with the backend API using REST endpoints. All requests are authenticated using JWT tokens stored in HTTP-only cookies.

### Base URL
- **Production**: `https://server.edgewrap.pro`
- **Development**: `http://localhost:8790`

### Authentication Flow
```typescript
// Login
POST /v1/auth/login
{ "email": "user@example.com", "password": "***" }
→ Set-Cookie: auth_token=<JWT>

// Authenticated requests include JWT automatically
GET /v1/projects
Authorization: Bearer <JWT>
```

### Key API Endpoints
```bash
# Auth
POST   /v1/auth/login
POST   /v1/auth/signup
POST   /v1/auth/logout
GET    /v1/auth/me

# Projects
GET    /v1/projects
POST   /v1/projects
GET    /v1/projects/:id
PATCH  /v1/projects/:id
DELETE /v1/projects/:id

# API Keys
GET    /v1/projects/:id/api-keys
POST   /v1/projects/:id/api-keys
DELETE /v1/projects/:id/api-keys/:keyId

# Analytics
GET    /v1/projects/:id/analytics/summary
GET    /v1/projects/:id/logs

# Edge Services
GET    /v1/projects/:id/waf/config
PATCH  /v1/projects/:id/waf/config
GET    /v1/projects/:id/cache/config
PATCH  /v1/projects/:id/cache/config
GET    /v1/projects/:id/ddos/config
PATCH  /v1/projects/:id/ddos/config

# Billing
GET    /v1/billing/plans
GET    /v1/billing/subscription
POST   /v1/billing/checkout
POST   /v1/billing/cancel
GET    /v1/billing/usage
```

See the [Backend README](/backend/README.md) for complete API documentation.

---

## 🌍 Environment Variables

The frontend requires the following environment variables:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://server.edgewrap.pro

# Optional: Analytics & Monitoring
NEXT_PUBLIC_ANALYTICS_ID=your-analytics-id
```

For local development, create a `.env.local` file:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8790
```

---

## 🔧 Development

### Project Setup
```bash
# Install dependencies
pnpm install

# Start dev server with hot reload
pnpm dev

# Build for production
pnpm build

# Run production build locally
pnpm start
```

### Code Quality
```bash
# Run ESLint
pnpm lint

# Format code (if configured)
pnpm format
```

### Adding New Features

1. **Create Route** — Add page in `app/(dashboard)/dashboard/feature/page.tsx`
2. **Add API Hooks** — Create React Query hooks in `lib/queries/feature.ts`
3. **Build Components** — Use shadcn/ui components from `components/ui/`
4. **Style with Tailwind** — Follow existing patterns for consistency

### Component Development
```typescript
// Example: Creating a new dashboard page
// app/(dashboard)/dashboard/feature/page.tsx

"use client";

import { useFeatureData } from "@/lib/queries/feature";

export default function FeaturePage() {
  const { data, isLoading } = useFeatureData();
  
  return (
    <div className="container py-6">
      <h1 className="text-3xl font-bold">Feature Page</h1>
      {/* Your content */}
    </div>
  );
}
```

---

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Deploy to Vercel
pnpm vercel

# Or connect GitHub repo for automatic deployments
```

### Manual Deployment
```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

### Docker (Optional)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
EXPOSE 3000
CMD ["pnpm", "start"]
```

---

## 🎨 Design System

EdgeWrap uses a custom design system built on Tailwind CSS with:

- **Dark-first** color palette with OKLCH color space
- **Glass morphism** effects for modern UI
- **Smooth animations** powered by Framer Motion
- **Accessible components** from Radix UI
- **Responsive design** mobile-first approach

### Color Tokens
```css
--background: oklch(0.11 0 0);       /* Deep black */
--foreground: oklch(0.98 0 0);       /* Pure white */
--primary: oklch(0.65 0.22 262);     /* Blue accent */
--accent: oklch(0.65 0.22 30);       /* Orange accent */
```

---

## 📦 Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| next | 16.2.7 | React framework |
| react | 19.2.4 | UI library |
| @tanstack/react-query | 5.101.0 | Data fetching |
| framer-motion | 12.40.0 | Animations |
| tailwindcss | 4 | Styling |
| lucide-react | 1.17.0 | Icons |
| recharts | 3.8.1 | Charts |

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is proprietary software. All rights reserved.

---

## 🔗 Links

- **Production Dashboard**: [https://app.edgewrap.pro](https://app.edgewrap.pro)
- **API Documentation**: [Backend README](/backend/README.md)
- **Changelog**: [Backend Changelog](/backend/changelog.md)
- **Support**: admin@edgewrap.pro

---

## 📊 Statistics

- **8+ Edge Services** protecting your APIs
- **9 AI Modules** for intelligent security
- **300+ Locations** in Cloudflare's global network
- **<10ms Average Latency** at the edge
- **99.9% Uptime SLA** guaranteed

---

Built with ❤️ using Next.js, React, and Cloudflare Workers
