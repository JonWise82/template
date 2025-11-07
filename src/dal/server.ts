import {
  initializeApp,
  getApps,
  App,
  cert,
  ServiceAccount,
} from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getStorage, Storage } from 'firebase-admin/storage';

/**
 * Firebase Admin SDK initialization for server-side operations
 *
 * SECURITY NOTE:
 * - This module should ONLY be imported in server-side code (API routes, server components, server actions)
 * - Never import this in client components
 * - Credentials must be properly secured in environment variables
 *
 * @module dal/server
 */

let _cachedAdminApp: App | null = null;

function buildCredential() {
  // For development, support both service account JSON and individual fields
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const serviceAccount = JSON.parse(
        process.env.FIREBASE_SERVICE_ACCOUNT
      ) as ServiceAccount;
      return cert(serviceAccount);
    } catch (error) {
      throw new Error(
        'Failed to parse FIREBASE_SERVICE_ACCOUNT JSON: ' +
          (error instanceof Error ? error.message : 'Unknown error')
      );
    }
  }

  if (
    process.env.FIREBASE_ADMIN_PROJECT_ID &&
    process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
    process.env.FIREBASE_ADMIN_PRIVATE_KEY
  ) {
    return cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
  }

  return null;
}

function initAdminApp(): App {
  if (_cachedAdminApp) return _cachedAdminApp;

  if (getApps().length > 0) {
    _cachedAdminApp = getApps()[0];
    return _cachedAdminApp;
  }

  const credential = buildCredential();

  if (!credential) {
    throw new Error(
      'Firebase Admin credentials not found. Please set either FIREBASE_SERVICE_ACCOUNT or individual credential environment variables.'
    );
  }

  _cachedAdminApp = initializeApp({
    credential,
    projectId:
      process.env.FIREBASE_ADMIN_PROJECT_ID ||
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket:
      process.env.FIREBASE_ADMIN_STORAGE_BUCKET ||
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });

  return _cachedAdminApp;
}

export function getAdminApp(): App {
  return initAdminApp();
}

export function getAdminAuth(): Auth {
  const app = initAdminApp();
  return getAuth(app);
}

export function getAdminDb(): Firestore {
  const app = initAdminApp();
  return getFirestore(app);
}

export function getAdminStorage(): Storage {
  const app = initAdminApp();
  return getStorage(app);
}

export type { App as AdminApp } from 'firebase-admin/app';
export type { Auth as AdminAuth } from 'firebase-admin/auth';
export type { Firestore as AdminFirestore } from 'firebase-admin/firestore';
export type { Storage as AdminStorage } from 'firebase-admin/storage';
