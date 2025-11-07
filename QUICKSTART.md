# Quick Start Guide

Get your Next.js + Firebase app running in 5 minutes.

## Prerequisites

- Node.js 22 ([download](https://nodejs.org/))
- pnpm (`npm install -g pnpm`)
- Firebase project ([create](https://console.firebase.google.com/))

## ⚡ Setup (3 minutes)

### 1. Clone & Install

```bash
git clone <your-repo-url> my-app
cd my-app
pnpm install
```

### 2. Configure Firebase

1. **Create Firebase project** at [Firebase Console](https://console.firebase.google.com/)
2. **Enable services:**
   - Authentication (Email/Password)
     **Password policy**: The default Firebase password policy for this project requires passwords to be at least **6 characters** long and include at least one **uppercase**, one **lowercase**, and one **numeric** character. The app validates the same rules on both client and server to ensure consistent UX. To change these requirements, update **Authentication → Password policy** in the Firebase Console.
   - Firestore Database (test mode)
   - Storage (test mode)
3. **Create a web app within the project** follow the below command line instructions

```bash
pnpm install firebase
npm install -g firebase-tools
firebase login
firebase apps:create web "My Web App"
cp .env.example .env.local
```

3. **Get config** from Project Settings → Web app (don't create a new web app - this was done via CLI previously)
4. **Set environment variables** in `.env.local`:

### 4. Set Up Firebase Admin SDK (Required for Server-Side Features)

**Why needed:** Enables server-side authentication, session management, and secure API routes.

#### Get Admin Credentials

1. In Firebase Console, go to **Project Settings** → **Service Accounts**
2. Click **"Generate new private key"**
3. Download the JSON file (keep it secure!)

#### Set Admin Environment Variables

Add these to your `.env.local`:

**Option 1: Service Account JSON (Recommended)**

```bash
# Paste the entire JSON content as a single line
FIREBASE_SERVICE_ACCOUNT='{"type":"service_account","project_id":"your-project","private_key_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com","client_id":"...","auth_uri":"...","token_uri":"...","auth_provider_x509_cert_url":"...","client_x509_cert_url":"..."}'
```

**Option 2: Individual Credentials (Development)**

```bash
# Extract these values from the service account JSON
FIREBASE_ADMIN_PROJECT_ID=your-project-id
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Private_Key_Here\n-----END PRIVATE KEY-----\n"
```

### 5. Run the App

### Run the App (recommended: emulators + dev server)

We provide a cross-platform helper that starts the Firebase emulators and then runs Next.js. It uses `pnpm dlx` to run the Firebase CLI (no global install required).

1. Install dependencies (if you haven't already):

```bash
pnpm install
```

2. Start emulators and Next.js together (recommended):

```bash
pnpm run dev:emu
# or directly: pnpm run start-dev
```

This will:

- start the Firestore, Auth and Storage emulators
- wait for emulator ports to be ready
- then launch the Next.js dev server at `http://localhost:3000`

If you prefer to run Next.js against your real Firebase project (no emulators), use:

```bash
pnpm run dev:real
```

Notes & troubleshooting

- The Firestore emulator requires a Java runtime available on your system.
- The first run of `pnpm dlx firebase-tools` may download the Firebase CLI — subsequent runs are faster.
- If emulator ports do not become ready, the starter script will fail fast and exit with a non-zero status to avoid accidentally talking to production.
- If you need to start emulators manually in a separate terminal, you can still run:

```bash
pnpm dlx firebase-tools@latest emulators:start --only firestore,auth,storage
```

Open [http://localhost:3000](http://localhost:3000)

Firebase Admin SDK still operates normally and requires the necessary credentials.

## Quick Customization

### Update App Info

**`package.json`:**

```json
{
  "name": "my-awesome-app",
  "description": "My app description"
}
```

**`src/app/layout.tsx`:**

```tsx
export const metadata = {
  title: 'My App',
  description: 'My awesome app',
};
```

## Deploy

### Firebase App Hosting

```bash
firebase init apphosting ##create a new backend
```

1. **Set up Firebase Admin SDK secrets in Cloud Secret Manager:**

   **First, download your service account JSON:**
   - Go to [Firebase Console](https://console.firebase.google.com/) → Your Project → Project Settings → Service Accounts
   - Click "Generate new private key" → Download the JSON file
   - Save it as `firebase-service-account.json` (keep it secure!)

   **Then create the secret:**

   ```bash
   # First, ensure gcloud is in your PATH (run this in each new terminal session):
   source /c/Users/wisem/AppData/Local/Google/Cloud\ SDK/google-cloud-sdk/path.bash.inc

   # Using the downloaded file, run the following command:
   gcloud secrets create firebase-service-account-key --data-file="C:\Users\wisem\Downloads\firebase-service-account.json"

   ```

   ⚠️ IMPORTANT: Delete the firebase-service-account.json file immediately after running the gcloud secrets create command. You won't need it anymore - the secret is stored securely in Google Cloud.
   //HERE
   **Grant Firebase App Hosting access to the secret:**

   ````bash
   gcloud secrets add-iam-policy-binding firebase-service-account-key \
     --member="serviceAccount:firebase-app-hosting-compute@meals-421aa.iam.gserviceaccount.com" \
     --role="roles/secretmanager.secretAccessor"
   ```2. **Update the apphosting.yaml with the environment variables and secrets:**

   ```yaml
   env:
     # Firebase Client SDK (public values)
     - variable: NEXT_PUBLIC_FIREBASE_API_KEY
       value: your_api_key
       availability:
         - BUILD
         - RUNTIME

     # Firebase Admin SDK (secure secret)
     - variable: FIREBASE_SERVICE_ACCOUNT
       secret: firebase-service-account-key
       availability:
         - RUNTIME
   ````

2. **Deploy:**
   In firebase app hosting backend, link to the github main branch and publish on all commits to that branch

## Set up coding agents

1. Add the environment variables to codex and github

## Learn More

- [Full Guide](USER_GUIDE.md) - Complete setup & customization
- [Firebase Docs](https://firebase.google.com/docs)
- [Next.js Docs](https://nextjs.org/docs)

---

**Happy coding!** ���
