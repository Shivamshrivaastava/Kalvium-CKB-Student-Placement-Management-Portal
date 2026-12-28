import admin from "firebase-admin";

// Firebase project configuration
const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
const storageBucket = process.env.FIREBASE_STORAGE_BUCKET;

// Validate required environment variables
if (!projectId || !clientEmail || !privateKey || !storageBucket) {
  throw new Error(
    "Missing Firebase Admin configuration. Check FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY and FIREBASE_STORAGE_BUCKET.",
  );
}

// Prevent accidental connection to another Firebase project
if (projectId !== "full-stack-project-64671") {
  throw new Error("Unexpected Firebase project ID.");
}

// Initialize Firebase Admin only once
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

// Firebase service references
const firebaseAdmin = admin;
const db = admin.firestore();
const bucket = admin.storage().bucket();

// Named export required by auditService.js,
// studentService.js and routes/api.js
export function getAdmin() {
  return {
    admin: firebaseAdmin,
    db,
    bucket,
  };
}

// Default export required by authenticate.js
export default admin;
