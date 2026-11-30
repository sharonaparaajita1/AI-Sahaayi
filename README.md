# AI SAHAAYI 2.0
**Your AI Companion. Your Support. Your Growth.**

AI SAHAAYI 2.0 is a full-stack, multilingual, privacy-first support and productivity web platform built for women, college students, and young professionals. It combines context-aware Google Gemini intelligence, a 6-language localized UI, OpenPlanner productivity & focus timers, a dedicated Student Hub, a 10-part AI Career & Placement Blueprint generator, a visual Guided Breathing Studio, a verified support & helpline directory, a transparent Trust Manifesto, and a secured Admin Dashboard backed by Firebase Authentication & Cloud Firestore.

---

## Key Features

### Implemented Full-Stack Features
- **Intelligent Context-Aware AI Assistant (`/api/chat`, `/api/chat/stream`, `/api/triage`)**:
  - Multi-turn conversation memory, intent/urgency/emotional tone classification, clarifying follow-up questions, step-by-step action items, follow-up prompt chips, copy, regenerate, voice input (Web Speech API), text-to-speech playback (`speechSynthesis`), and model toggle (`gemini-4-hydrogen` / `gemini-3.1-flash-lite`).
  - Automatic safety/crisis detection highlighting human helplines (`112`, `181`, `1930`, `14416`).
- **Complete 6-Language Localization (`src/i18n/translations.ts`)**:
  - Full UI translation & AI fluency across **English (`en`)**, **Tamil (`ta`)**, **Hindi (`hi`)**, **Telugu (`te`)**, **Malayalam (`ml`)**, and **Kannada (`kn`)**, plus automatic language & mixed-script detection.
- **Privacy-First Architecture & User-Controlled Storage**:
  - AI chat sessions stay temporary in browser memory by default—conversations are **never** automatically saved.
  - Explicit **Save Response**, **Save Blueprint**, and **Save to Planner** actions write to the user's **Saved Items Vault** or **OpenPlanner** (synced to Cloud Firestore for verified signed-in users, or temporary local storage for Guests).
- **OpenPlanner Productivity System**:
  - Split layout with Daily / Weekly / Monthly calendar views, custom tasks with priority, category, due date/time, recurring frequency, inline editing, Goals & Milestones progress tracker, **Working Persistent Timers** (Pomodoro 25m, Study Sprint 45m, Countdown, Short/Long Breaks, Custom minutes with soft WebAudio chime), and an **AI Planner Assistant** side panel.
- **Support Modules (Categories A–F) & Dedicated Domain AI Chats**:
  - **A. Academic Assistance**, **B. Career Guidance & Placement** (10-part AI Career Blueprint via `/api/career-blueprint`, job tracker), **C. Emotional Wellbeing** (Breathing Studio, private mood check-in journal), **D. Digital Safety & Cyber Awareness** (5-point 2FA audit, 1930/NCRP steps), **E. Financial Awareness** (50/30/20 student budget calculator), **F. Personal Development** (habit consistency tracker).
- **Guided Breathing & Grounding Studio (`src/components/BreathingStudio.tsx`)**:
  - Animated visual breathing circle (`INHALE → HOLD → EXHALE → REST`), 5 modes (Basic Relaxation, Box 4-4-4-4, 4-7-8 Deep Calm, Short Stress-Relief, Custom), 1–10 min duration selector, Start/Pause/Resume/Restart/Finish controls, optional soft chimes, and non-medical safety notice.
- **Student Hub (`src/components/StudentHubView.tsx`)**:
  - Academic Hub, Career Hub, Skill Development Hub, Opportunity Hub (linking strictly to official portals such as `scholarships.gov.in`, `aicte-india.org`, `swayam.gov.in`, `startuptn.in`), Productivity Hub with Exam Countdown, and Student AI Assistant.
- **Verified Support & Helpline Directory (`src/components/VerifiedResourcesView.tsx`)**:
  - Real verified Indian emergency & student contacts with attribution & verification dates, `Call Now` (`tel:`) links, Official Website links, Copy Number, Category & Region filters, optional geolocation discovery, and outdated-info reporting.
- **Interactive Demo Experience (`src/components/DemoScenariosView.tsx`)**:
  - 5 live interactive scenarios powered by Gemini with follow-up chat, Breathing Studio / Helpline shortcuts, and OpenPlanner sync.
- **Trust Manifesto & Secured Admin Dashboard**:
  - 10 Trust Principles, Privacy Dashboard, JSON data export, Report submission (`/reports`), grounded Trust AI Assistant, plus a secured Admin Console (`/api/analytics/summary`, Resource CRUD, Report triage, Announcements, Users, and Audit Logs).

### Features Requiring External Configuration / Credentials
- **`GEMINI_API_KEY`**: Server-side Gemini endpoints (`/api/triage`, `/api/chat`, `/api/chat/stream`, `/api/career-blueprint`) require `GEMINI_API_KEY` set in Secrets / environment variables.
- **Email/Password Firebase Sign-In**: Google Sign-In works immediately via Firebase Auth. If using Email/Password registration or sign-in, verify that the **Email/Password** sign-in provider is toggled ON in **Firebase Console → Authentication → Sign-in method**.

---

## Local Setup & Running

### 1. Prerequisites
- Node.js 20+ (tested on Node v22)
- npm 10+

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` or ensure your environment contains:
```env
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```
> **Security Note**: `GEMINI_API_KEY` is read strictly on the Express backend (`server.ts`) and is never exposed to client bundles.

### 4. Firebase Setup
- Client Firebase configuration is stored in `/firebase-applet-config.json`.
- Security rules live in `/firestore.rules` and schema definitions in `/firebase-blueprint.json`.
- **Google Auth**: Enabled out of the box with `signInWithPopup`.
- **Email/Password Auth**: In Firebase Console → Authentication → Sign-in method, enable **Email/Password** if you want users to register with standalone email/password credentials.
- **Admin Access**: Bootstrapped for verified admin email `sharon.aparaajita1@gmail.com` or UIDs listed in `/admins/{uid}`.

### 5. Run Development Server
```bash
npm run dev
```
The full-stack Express + Vite application runs on **http://localhost:3000**.

### 6. Build & Production Run
```bash
npm run build
npm run lint
npm start
```

---

## Folder Structure
- `server.ts` — Express server, rate limiter, runtime analytics (`/api/analytics/summary`), health check (`/api/health`), and server-side Gemini endpoints.
- `firestore.rules` & `firebase-blueprint.json` — Firestore schema & owner-only/admin-verified security rules.
- `src/firebase.ts` — Firebase App, Auth, and Firestore SDK initialization.
- `src/contexts/AuthContext.tsx` — Authentication provider (Google Sign-In, Email Registration/Verification/Login/Reset, Guest mode).
- `src/i18n/translations.ts` — Complete 6-language translation bundle (`en`, `ta`, `hi`, `te`, `ml`, `kn`).
- `src/data/sahaayiData.ts` — Domain types, verified directory defaults, support modules (A–F), 5 demo scenarios, FAQs, and Trust principles.
- `src/components/` — Modular views (`HomeView`, `AiAssistantView`, `InteractivePlannerView`, `StudentHubView`, `ModulesHubView`, `BreathingStudio`, `VerifiedResourcesView`, `SavedItemsView`, `DemoScenariosView`, `AdminTrustView`, `AdminDashboardView`, `AuthModal`, `SearchAndSessionModals`, `DomainAiChat`, `ErrorBoundary`, `Header`, `Footer`).
