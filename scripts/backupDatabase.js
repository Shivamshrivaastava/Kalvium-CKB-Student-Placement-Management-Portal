import "dotenv/config";
import fs from "node:fs/promises";
import admin from "firebase-admin";
const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } =
  process.env;
if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY)
  throw new Error("Firebase Admin credentials are required.");
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: FIREBASE_PROJECT_ID,
    clientEmail: FIREBASE_CLIENT_EMAIL,
    privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});
const db = admin.firestore();
const collections = [
  "students",
  "staff",
  "beltTestAttempts",
  "studentBeltStatus",
  "studentActivity",
  "systemConfig",
  "importJobs",
  "studentEmailLookup",
];
const output = {
  createdAt: new Date().toISOString(),
  projectId: FIREBASE_PROJECT_ID,
  collections: {},
};
for (const name of collections) {
  const snap = await db.collection(name).get();
  output.collections[name] = snap.docs.map((d) => ({
    id: d.id,
    data: d.data(),
  }));
}
await fs.mkdir("backups", { recursive: true });
const file = `backups/firestore-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
await fs.writeFile(file, JSON.stringify(output, null, 2));
console.log(`Backup written to ${file}`);
