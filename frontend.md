# Frontend Overview

## Purpose
This document summarizes the frontend application: structure, run/build steps, and key notes.

## How to run (development)
- Install dependencies: `npm install` (run in `frontend` directory)
- Start dev server: `npm run dev`

## Build
- Production build: `npm run build`

## Key directories
- `src/` – React source files
- `public/` – static assets

## Notes
- Refer to component-level files in `src/components` for UI logic.

## Backend-driven Email Notifications
- Registration success, login success, and booking confirmation emails are triggered by backend services.
- Frontend does not send emails directly and does not require separate email API calls.
- Existing frontend auth and booking requests remain the same; email behavior is automatic after successful backend operations.
