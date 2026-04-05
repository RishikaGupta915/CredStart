# CredStart

CredStart is a React Native Expo app for mess credit ordering with separate student and admin flows.

## Quick Start

1. Install dependencies.

```bash
npm install
```

2. Create local environment config from [./.env.example](.env.example).

3. Start Expo.

```bash
npx expo start
```

## Firebase Auth Setup

Auth now uses Firebase email-link sign-in and only allows @vitstudent.ac.in addresses.

Required env vars:

- EXPO_PUBLIC_FIREBASE_API_KEY
- EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN
- EXPO_PUBLIC_FIREBASE_PROJECT_ID
- EXPO_PUBLIC_FIREBASE_APP_ID
- EXPO_PUBLIC_FIREBASE_AUTH_REDIRECT_URL

Optional env vars:

- EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
- EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET

### Firebase Console Checklist

1. Enable Email link sign-in method in Firebase Authentication.
2. Add your redirect URL host to Authorized domains.
3. Ensure your redirect URL matches EXPO_PUBLIC_FIREBASE_AUTH_REDIRECT_URL exactly.

## Backend Mode

- Default: local mock backend is used.
- Remote API: set EXPO_PUBLIC_API_BASE_URL to switch to HTTP backend adapter.
