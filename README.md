# AEGIS — Wearable Emergency Monitoring Platform

**Admin Login Credentials**
- Email: `admin@aegis.dev`
- Password: `Aegis@Admin2024`

---

## Tech Stack
- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- Firebase Auth + Firestore + Realtime Database
- Framer Motion
- Leaflet (map modal)
- Recharts (analytics)
- Semaphore / Vonage (SMS integration)

---

## Setup Instructions

### 1. Clone & Install
```bash
git clone <your-repo>
cd aegis-platform
npm install
```

### 2. Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project: `aegis-platform`
3. Enable **Authentication** → Email/Password
4. Enable **Firestore Database** (production mode)
5. Enable **Realtime Database**
6. Copy your config to `.env.local`

### 3. Environment Variables
Create `.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com

# SMS Integration (Semaphore PH)
SEMAPHORE_API_KEY=your_semaphore_key
SEMAPHORE_SENDER_NAME=AEGIS

# Or Vonage/Nexmo
VONAGE_API_KEY=your_key
VONAGE_API_SECRET=your_secret
```

### 4. Seed Admin Account
```bash
npm run seed
```
This creates the admin account:
- Email: `admin@aegis.dev`
- Password: `Aegis@Admin2024`

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## Folder Structure
```
aegis-platform/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                # Landing page
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (admin)/
│   │   ├── layout.tsx              # Admin layout + sidebar
│   │   ├── admin/dashboard/page.tsx
│   │   ├── admin/users/page.tsx
│   │   ├── admin/nodes/page.tsx
│   │   ├── admin/alerts/page.tsx
│   │   ├── admin/sms-logs/page.tsx
│   │   └── admin/settings/page.tsx
│   ├── (user)/
│   │   ├── layout.tsx              # User layout + sidebar
│   │   ├── dashboard/page.tsx
│   │   ├── buddy/page.tsx
│   │   ├── nodes/page.tsx
│   │   ├── notifications/page.tsx
│   │   ├── sms-logs/page.tsx
│   │   └── settings/page.tsx
│   ├── (guardian)/
│   │   ├── layout.tsx
│   │   └── guardian/dashboard/page.tsx
│   └── api/
│       └── sms/route.ts            # SMS API route
├── components/
│   ├── ui/                         # Base UI components
│   ├── layout/                     # Sidebar, Header, etc.
│   ├── dashboard/                  # Dashboard widgets
│   ├── modals/                     # Alert, Map modals
│   └── nodes/                      # Node components
├── lib/
│   ├── firebase/
│   │   ├── config.ts
│   │   ├── auth.ts
│   │   ├── firestore.ts
│   │   └── realtime.ts
│   ├── sms/
│   │   └── semaphore.ts
│   └── utils/
├── types/
│   └── index.ts
├── hooks/
│   ├── useAuth.ts
│   ├── useNodes.ts
│   ├── useAlerts.ts
│   └── useSMSLogs.ts
├── scripts/
│   └── seed.ts
└── middleware.ts
```

---

## Firebase Security Rules

### Firestore Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
      allow read: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    match /system/{doc} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

---

## SMS Integration
The platform uses **Semaphore** (Philippine SMS gateway) or **Vonage** for international.

SMS is triggered when:
- DISTRESS_ALERT fires → sends to all Family + Guardian contacts
- CONFIRMED_FALL fires → sends to all protocol groups
- MANUAL_SOS fires → sends to all contacts immediately
- BUZZER_ALERT fires → logs only, no SMS by default (configurable)
