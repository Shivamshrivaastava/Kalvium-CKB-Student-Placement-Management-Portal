
import admin from "firebase-admin";

const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
  ?.trim()
  .replace(/^["']|["']$/g, "");

const storageBucket = process.env.FIREBASE_STORAGE_BUCKET
  ?.trim()
  .replace(/^["']|["']$/g, "");

function normalizePrivateKey(value) {
  if (!value) return "";

  return value
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\r\n/g, "\n")
    .trim();
}

const privateKey = normalizePrivateKey(
  process.env.FIREBASE_PRIVATE_KEY
);

// Validate Firebase configuration
if (!projectId || !clientEmail || !privateKey || !storageBucket) {
  throw new Error(
    "Firebase Admin configuration is incomplete. Check Render environment variables."
  );
}

if (projectId !== "full-stack-project-64671") {
  throw new Error("Firebase project ID mismatch.");
}

// Validate PEM formatting without logging the key
if (
  !privateKey.startsWith("-----BEGIN PRIVATE KEY-----") ||
  !privateKey.endsWith("-----END PRIVATE KEY-----")
) {
  throw new Error(
    "FIREBASE_PRIVATE_KEY has invalid PEM formatting. Check the Render environment variable."
  );
}

// Initialize Firebase Admin once
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    }),
    storageBucket,
  });
}

const db = admin.firestore();
const bucket = admin.storage().bucket();

// Shared Firebase Admin services
export function getAdmin() {
  return {
    admin,
    db,
    bucket,
  };
}

export default admin;
