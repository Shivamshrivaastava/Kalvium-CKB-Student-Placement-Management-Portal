# Kalvium CKB Student & Placement Management Portal

A single-service React + Express application for internal Kalvium CKB staff. The Express server serves the built Vite application and owns all sensitive business operations. Firebase Authentication handles Google sign-in; Firebase Admin verifies ID tokens and accesses Cloud Firestore and private Firebase Storage.

> **Deployment status:** This repository is application source and deployment configuration. It is not yet a live production system. A Firebase project, Google sign-in provider, Firestore database, Storage bucket, authorized staff provisioning and Render environment variables must be configured by an organization administrator before staff can sign in. No credentials or fabricated offer-letter URLs are included.

## Stack

- React 18, Vite, React Router, Tailwind CSS, Recharts, Lucide React
- Node.js, Express, Helmet, CORS, rate limiting, Multer
- Firebase Authentication, Cloud Firestore, Firebase Admin SDK, Firebase Storage
- Zod validation, Papa Parse CSV parsing, Axios
- One Render Web Service

## Local development

Requirements: Node.js 20 or newer and npm.

```bash
cp .env.example .env
npm install
npm --prefix client install
```

Fill in the Firebase client values (`VITE_FIREBASE_*`) and server Admin credentials in `.env`. The Admin private key must remain server-side. For local development, set `FRONTEND_URL=http://localhost:5173`.

```bash
npm run dev
```

Vite runs on `http://localhost:5173`; Express runs on `http://localhost:10000`.

## Firebase setup

1. Create an organization-owned Firebase project.
2. Enable Google as a Firebase Authentication provider.
3. Create a Cloud Firestore database and Firebase Storage bucket.
4. Create a Firebase Admin service account and securely copy its project ID, client email and private key to server environment variables.
5. Set the Firebase web app configuration in `VITE_FIREBASE_*` variables. These are public client configuration values, unlike the Admin private key.
6. Add the deployed Render origin to Firebase Authentication's authorized domains.
7. Deploy `firestore.rules` and `firestore.indexes.json` using the Firebase CLI.
8. Configure a verified email domain in `ALLOWED_EMAIL_DOMAINS` only after the organization confirms the Workspace domain. The explicit `staff/{lowercase-email}` allowlist remains mandatory.
9. Provision initial staff access and the reference dataset (see below).

### First administrator

Set the Admin credentials and `INITIAL_ADMIN_EMAIL` in a secure local environment, then run:

```bash
node scripts/createAdmin.js
```

This creates an explicit administrator allowlist profile. It does not create a Google account; the user must authenticate with the matching Google identity.

### Initial reference data

The prompt supplies 31 reference student records and four staff profiles. Review the supplied snapshot with the organization before importing it, because it may no longer reflect current employment/placement status. The seed script is idempotent by normalized email and never invents offer-letter URLs. The offer-letter label is retained as a label only.

```bash
node scripts/initializeDatabase.js
```

Existing email lookup records are skipped rather than overwritten. The script provisions the four reference staff profiles only when they do not already exist. Confirm that the initial access assignments remain approved before running this script in a production project.

## Render deployment

1. Push this repository to GitHub.
2. In Render, create a Blueprint from the repository using `render.yaml`, or create a Node Web Service with the same build/start commands.
3. Set the required Firebase server environment variables in Render. Set all `VITE_FIREBASE_*` values as build-time environment variables because Vite embeds them into the frontend bundle.
4. Set `FRONTEND_URL` to the deployed service origin.
5. Deploy. Express serves `client/dist` and the `/api` routes from the same service.
6. Verify `GET /api/health` and the React application URL.

Build command: `npm install && npm --prefix client install && npm run build`

Start command: `npm start`

## Security model

- Every non-health API route requires a Firebase ID token.
- The backend verifies the token and loads `staff/{lowercase-email}` on every request.
- Inactive or unapproved accounts are rejected.
- Squad access, full access, placement edits, mentor edits, belt-test imports and administrator access are checked on the server. Browser-provided role/squad claims are not trusted.
- Firestore rules deny direct client access to all collections. Admin SDK bypasses rules, so Express authorization remains mandatory.
- Student deletion is a soft delete and requires full access.
- Uploaded documents are private in Firebase Storage; only PDF, PNG and JPEG up to 8 MB are accepted. Store the returned storage path in the authorized student record; do not publish public URLs.
- Do not commit `.env`, service-account JSON, private keys or Render secrets.

## Data model

| Collection | Purpose |
|---|---|
| `students` | Student profile, internship details, placement object, mentor notes, growth status |
| `studentEmailLookup` | Normalized email uniqueness index |
| `staff` | Approved staff identities, roles, squad scope and permissions |
| `beltTestAttempts` | Immutable imported attempt history, including unmatched attempts |
| `studentBeltStatus` | Separate manual assessment status, notes and cleared date |
| `studentActivity` | Append-only application audit events |
| `importJobs` | CSV import summaries and processing metadata |
| `systemConfig` | Reserved application configuration |

Internship fields and placement pipeline fields are separate. Manual belt-test assessment is separate from imported test attempts.

## API overview

- `GET /api/health`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET/POST /api/students`, `GET/PATCH/DELETE /api/students/:id`
- `GET /api/placements`, `PATCH /api/placements/:studentId`
- `GET /api/internships`, `PATCH /api/internships/:studentId`
- `GET /api/belt-tests`, `POST /api/belt-tests/import`, `PATCH /api/belt-tests/status/:studentId`, `GET /api/belt-tests/stats`, `GET /api/belt-tests/import-jobs`
- `GET/POST /api/staff`, `PATCH/DELETE /api/staff/:id` (admin)
- `GET /api/activity`, `GET /api/activity/student/:studentId`
- `GET /api/exports/students|placements|belt-tests`
- `POST /api/storage/upload`

All successful responses use `{ success, message, data }`; errors use `{ success:false, message, data:null }`.

## Testing

```bash
npm test
npm run build
```

See [TESTING.md](./TESTING.md) for the manual security and deployment checklist. Firebase integration tests require a configured Firebase project or Firebase Emulator Suite.

## Backup and recovery

Create a server-side Firestore export snapshot:

```bash
node scripts/backupDatabase.js
```

The script preserves document IDs and serializes all listed collections into a timestamped JSON file under `backups/`. Backups are intentionally ignored by Git. Restrict access to backup files because they contain personal and employment information. Store encrypted copies in an organization-controlled location and periodically test restoration. For production-grade recovery, prefer scheduled Firebase managed exports to a restricted Cloud Storage bucket. The JSON script is a logical snapshot helper, not a substitute for managed point-in-time recovery.

## Limitations to resolve before production

- Confirm the authoritative staff access assignments and email domain with Kalvium IT.
- Validate the 31-record seed snapshot against the current source of truth before importing.
- Configure Firebase and Render secrets; none can be safely guessed or committed.
- Configure Firestore indexes as prompted by the deployed queries.
- Add organization-specific retention, privacy, and data-processing approvals before storing student employment documents.
- Search currently filters the permitted student set server-side after Firestore retrieval; for very large datasets, add a dedicated normalized search index or approved search service and cursor pagination.

## Firebase web-app configuration

The supplied Firebase Web App configuration for project `full-stack-project-64671` is wired into `client/src/services/firebase.js` as a public client configuration fallback and is also listed in `.env.example` and `render.yaml`. Firebase client API keys identify the web app; they are not authorization credentials. Restrict the API key in Google Cloud Console to the required APIs and approved website referrers.

The Firebase Admin SDK uses a separate service account. Configure `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, and `FIREBASE_STORAGE_BUCKET` as private Render environment variables. The supplied web configuration does not include these Admin credentials. Never put the service-account JSON/private key in source control or the browser.

Enable Google as a Firebase Authentication provider, create Firestore and Storage, configure the project's authorized domains to include the deployed Render hostname, deploy `firestore.rules`, `storage.rules`, and `firestore.indexes.json`, then provision the first administrator using `scripts/createAdmin.js`. The initial staff seed script is intended for a deliberate one-time setup; review its staff records against current organizational authorization before running it.

The `/api/health` endpoint is public for Render health checks and deliberately does not initialize Firebase or return configuration/secrets. All data APIs remain protected by verified Firebase ID tokens and server-side staff authorization.
