import admin from "firebase-admin";

// ============================================
// 1. Read Firebase environment variables
// ============================================

const projectId = process.env.FIREBASE_PROJECT_ID?.trim();

const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim().replace(
  /^["']|["']$/g,
  "",
);

const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

const storageBucket = process.env.FIREBASE_STORAGE_BUCKET?.trim();

// ============================================
// 2. Normalize Firebase private key
// ============================================

const privateKey = rawPrivateKey
  ?.trim()
  .replace(/^["']|["']$/g, "")
  .replace(/\\n/g, "\n")
  .replace(/\r\n/g, "\n")
  .trim();

// ============================================
// 3. Validate required environment variables
// ============================================

if (!projectId || !clientEmail || !privateKey || !storageBucket) {
  throw new Error(
    "Missing Firebase Admin configuration. Check FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY and FIREBASE_STORAGE_BUCKET.",
  );
}

// ============================================
// 4. Validate Firebase project ID
// ============================================

if (projectId !== "full-stack-project-64671") {
  throw new Error("Unexpected Firebase project ID.");
}

// ============================================
// 5. Validate private key formatting
// ============================================

if (
  !privateKey.startsWith("-----BEGIN PRIVATE KEY-----") ||
  !privateKey.endsWith("-----END PRIVATE KEY-----")
) {
  throw new Error(
    "FIREBASE_PRIVATE_KEY has invalid PEM formatting. Check the Render environment variable.",
  );
}

// ============================================
// 6. Initialize Firebase Admin SDK
// ============================================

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

// ============================================
// 7. Initialize Firebase services
// ============================================

const db = admin.firestore();
const bucket = admin.storage().bucket();

// ============================================
// 8. Export Firebase Admin references
// ============================================

export function getAdmin() {
  return {
    admin,
    db,
    bucket,
  };
}

// Default export for authentication middleware
export default admin;

// Named exports for direct service access
export { db, bucket };
