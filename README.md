# HCAMS — Hospital Clinic Appointment Management System

A premium React frontend for hospital clinic appointment management, featuring a glassmorphism UI with green & blue medical theme.

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** — utility styling & glass effects
- **Framer Motion** — animations & page transitions
- **Recharts** — dashboard analytics charts
- **React Router v7** — client-side routing
- **Lucide React** — medical & UI icons

## Features

- Role-based login (Admin / Nurse In-Charge)
- Nurse name capture with audit trail on login
- Dashboard with animated stat cards & charts
- Patient registration, search & profile timeline
- Visual appointment booking with session time slots
- Appointment management (attendance, reschedule, cancel)
- Treatment summary with rich text areas & follow-up scheduling
- **Dynamic Template Builder** (Admin) — drag-and-drop form fields, 11 field types
- **Nurse Activity Dashboard** (Admin) — performance stats & live timeline
- **Audit Log System** (Admin) — permanent action tracking with IP/device
- Nurse treatment workflow: Present → Start Treatment → Complete → Follow-up
- Reports with PDF/Excel export UI
- Admin settings for session configuration
- Fully responsive with mobile sidebar drawer

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Demo Credentials

| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | admin    | admin123  |
| Nurse | nurse    | nurse123  |

Nurse login requires entering your name after authentication (audit trail).

### Admin-only pages

| Page | Route |
|------|-------|
| Template Builder | `/admin/templates` |
| Nurse Activity | `/admin/nurse-activity` |
| Audit Logs | `/admin/audit-logs` |

### Nurse workflow (simplified)

1. **Appointments** → **Mark Attendance** → click **Present**
2. **Treatment Summary popup opens immediately** (mandatory)
3. Fill all required fields → **Save**
4. If Follow-Up Required = **Yes**, Next Appointment Date is required
5. Summary saved to patient history → popup closes → visit marked **Completed**

No Start Treatment / In Treatment / Complete Treatment steps.

## Project Structure

```
src/
├── components/
│   ├── auth/          # Protected & admin routes
│   ├── layout/        # Sidebar, header, background
│   └── ui/            # Reusable glass UI components
├── context/           # Auth context (JWT-ready)
├── data/              # Mock data (replace with API)
├── pages/             # Application pages
└── types/             # TypeScript interfaces
```

## Backend Integration

This frontend uses mock data. Connect to your **Spring Boot** API and **Supabase PostgreSQL** by replacing functions in `src/data/mockData.ts` with API calls.

## Build

```bash
npm run build
npm run preview
```
