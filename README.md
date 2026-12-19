# TechnoKraft Marketing Hub

Centralized WhatsApp and Email Marketing Campaign Management Dashboard built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Overview Dashboard** — Monitor WhatsApp and email outreach metrics, campaign trends, channel performance, recent activity, and service status from one place.
- **Student Management** — Browse and filter students by course or batch, register new students, and bulk import admissions/enquiries from CSV spreadsheets.
- **WhatsApp Marketing** — Manage WhatsApp dashboards, campaigns, template broadcasts, reusable message templates, delivery/read logs, and Cloud API settings.
- **Email Marketing** — Manage email dashboards, campaigns, bulk email composer, reusable HTML templates, delivery/open/bounce logs, and SMTP settings.
- **Reports & Analytics** — Review WhatsApp and email delivery rates, engagement metrics, and batch outreach summaries.
- **Billing & Usage** — Track WhatsApp and email API requests, configure per-request costs, and reconcile totals across custom date ranges.
- **Monitoring & Administration** — Inspect system health and error logs, manage staff user accounts, and configure branding, timezone, and notification preferences.
- **Auth & Theming** — Includes login, signup, OTP verification, and password reset flows with responsive light/dark mode support.

## Tech Stack

- **Frontend:** React 19, TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS 4
- **Icons:** Lucide React

## Getting Started

### Prerequisites

- Node.js (v20.19+ or v22.12+ recommended)
- npm

### Installation

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

The development server starts on port `3000` (`http://localhost:3000`).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port `3000` (`--host=0.0.0.0`). |
| `npm run build` | Build the production bundle into `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`). |
| `npm run clean` | Remove build artifacts (`dist`, `server.js`). |

## Project Structure

```text
├── docs/          # Integration and backend setup guides
├── public/        # Static public assets
└── src/
    ├── assets/    # App media assets
    ├── components/# Reusable UI, layout, dashboard, modal, table, and module components
    ├── contexts/  # React context providers
    ├── hooks/     # Custom React hooks
    ├── pages/     # Dashboard, module, and authentication pages
    ├── types/     # Shared TypeScript interfaces and types
    └── utils/     # Data helpers, validation, navigation config, and unit tests
```
