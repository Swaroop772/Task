# EventFlow - Event Management & Registration Platform

Full-stack event management platform where organizations sign up, create events, build custom no-code landing pages and dynamic registration forms, manage free ticket categories with capacity limits, publish public event URLs (`/event/:slug`), collect registrations with QR passes, and manage attendees from a unified dashboard.

## Tech Stack & Choices

- **Frontend:** Angular 22 (standalone components + signals), Angular Material 22, Bootstrap Icons, `qrcode`
  - Chosen for strict TypeScript templates, built-in client routing/guards/interceptors, and clean Material Design 3 components without paid UI dependencies.
- **Backend:** NestJS 12, Passport JWT (`httpOnly` cookies + `Bearer` tokens), `class-validator`, `multer`, `nodemailer`
  - Chosen for modular domain separation (Auth, Organizations, Events, Landing Pages, Registration Forms, Tickets, Registrations, Public, Admin, Uploads) and built-in Swagger documentation (`/api/docs`).
- **Database:** PostgreSQL with Prisma ORM
  - Chosen over NoSQL because organizations, events, ticket categories, and registrations have strict relational constraints and transactional seat-capacity counts, while JSON/JSON[] columns handle flexible landing-page sections, dynamic form schemas, and submitted participant responses cleanly.

## Database Schema

```mermaid
erDiagram
    Organization ||--o{ User : has
    Organization ||--o{ Event : owns
    Event ||--o| LandingPage : customizes
    Event ||--o| RegistrationForm : defines
    Event ||--o{ TicketCategory : offers
    Event ||--o{ Registration : receives
    TicketCategory ||--o{ Registration : categorizes
```

See [backend/prisma/schema.prisma](backend/prisma/schema.prisma) for the complete model definitions.

## Local Setup

### Prerequisites
- Node.js 22+
- PostgreSQL running locally

### 1. Backend
```powershell
cd backend
npm install
copy .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL, JWT_SECRET, and optional SMTP credentials
npx prisma generate
npx prisma db push
npx nest build
node dist/main.js
```
- API base: `http://localhost:3000/api`
- Swagger docs: `http://localhost:3000/api/docs`

### 2. Frontend
```powershell
cd frontend
npm install
npx ng serve
```
- App URL: `http://localhost:4200`

## Test Credentials & Accounts

- **Organization account:** Register a new organization directly at `http://localhost:4200/auth/signup` (password minimum 8 characters), then sign in at `/auth/login`.
- **Platform Admin account:** Sign in at `http://localhost:4200/admin/login` using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `backend/.env` (see `backend/.env.example`).

## Features Completed

- **Core 1 - Organization Auth & Multi-tenant Isolation:** Signup (name, email, phone, password, logo upload/URL, description), login/logout with bcrypt + JWT, and server-side `organizationId` enforcement across events, tickets, forms, registrations, and landing pages.
- **Core 2 - Organization Dashboard:** Live counts (total events, active/published events, registrations, ticket categories), upcoming events, past events, recent registrations, and quick action to create events.
- **Core 3 - Event Creation:** Name, description, category, date, start/end time, venue/online toggle + meeting link, organizer details, contact info, banner & logo image uploads, and readable URL slugs.
- **Core 4 - Landing Page Builder:** Layout template selection, color & font pickers, ordered sections (About, Highlights, Schedule, Speakers, Sponsors, Venue, FAQs, Contact) with add/remove/move up/down + section image upload, and live preview before publishing.
- **Core 5 - Dynamic Form Builder:** Presets + custom fields (`SHORT_TEXT`, `LONG_TEXT`, `EMAIL`, `PHONE`, `NUMBER`, `DROPDOWN`, `RADIO`, `CHECKBOX`, `DATE`, `FILE_UPLOAD`), custom comma-separated options, field reordering, mandatory toggles, and client + server validation.
- **Core 6 - Ticket Categories & Capacity:** Multiple free ticket tiers, quantity caps, sales start/end windows, remaining seat counts, and automatic registration lock when sold out or closed.
- **Core 7 & 8 - Public Event Page & Participant Registration:** Unauthenticated public page at `/event/:slug`, rendered landing sections + form + ticket availability, unique registration ID generation, confirmation screen, downloadable QR ticket pass (`qrcode`), and Nodemailer email confirmation (with safe sandbox logging when SMTP credentials are placeholders).
- **Core 9 - Event Management Dashboard (`/events/:id`):** Per-event stats, per-ticket remaining seats, participant detail view, search by name/email/phone, filter by ticket category & date, CSV export, and publish/unpublish/close/cancel controls.
- **Core 11 - UI/UX:** Responsive Angular Material layout, sidebar navigation, loading states with request timeout guards, `"No data"` empty states, and top-right toast notifications.
- **Bonus - Platform Admin Panel (`/admin/login` & `/admin`):** Dedicated admin login protected by `AdminGuard` (`SUPER_ADMIN`), platform metrics, organization activation/deactivation, and cross-platform event moderation/takedown.

## Assumptions & Notes

- **Email Delivery:** If `EMAIL_USER` / `EMAIL_PASS` in `backend/.env` are left as placeholder values from `.env.example`, registration succeeds and logs confirmation details to the backend console instead of failing registration on SMTP auth.
- **File Uploads:** Event banners, logos, organization logos, and section/form images upload locally to `backend/uploads/` and are served from `/uploads/...`.
- **Skipped / Deferred Bonus Items:** Drag-and-drop section reordering (implemented with up/down reorder buttons) and registrations-over-time charts.
