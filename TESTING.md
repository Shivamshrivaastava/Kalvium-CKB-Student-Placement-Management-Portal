# Testing and release checklist

## Automated checks

- `npm test` runs the Node test suite.
- `npm run build` compiles the React production bundle.

## Authentication and authorization

- [ ] Approved Google account signs in and `/api/auth/me` returns the staff profile.
- [ ] Unlisted account is rejected.
- [ ] Inactive staff profile is rejected.
- [ ] Missing, malformed and expired Firebase ID tokens are rejected.
- [ ] Squad 85 staff cannot query or mutate Squad 84 or Squad 59 records.
- [ ] Squad 84 staff cannot query or mutate Squad 85 or Squad 59 records.
- [ ] Forged browser role, squad list and `fullAccess` fields do not change backend permissions.
- [ ] Only administrators can list or mutate staff access and read global audit logs.

## Student and placement workflows

- [ ] Student create requires a unique normalized email, name and squad.
- [ ] Student search, squad filters and pagination work.
- [ ] Student edits enforce mentor and placement field permissions.
- [ ] Delete archives the student; it does not physically erase history.
- [ ] Six placement stages are represented in dashboard metrics.
- [ ] Placement and internship updates remain separate.
- [ ] Exports contain only records visible to the requesting staff member.

## Belt-test workflows

- [ ] Multiple CSV files can be imported in one job.
- [ ] Quoted CSV fields and JSON belt-level fields parse correctly.
- [ ] Duplicate source IDs are skipped on repeated import.
- [ ] Student matching requires normalized email and exact squad.
- [ ] Unmatched attempts are retained without creating students.
- [ ] Malformed JSON is counted as invalid and is not silently accepted as valid levels.
- [ ] Historical attempts remain after later imports.
- [ ] Manual cleared status, cleared date and notes are stored separately.
- [ ] Unauthorized squad imports are rejected.

## Storage and audit

- [ ] Only PDF, PNG and JPEG uploads are accepted, up to 8 MB.
- [ ] Uploaded files remain private in Firebase Storage.
- [ ] Student, placement, internship, import and staff permission changes create audit entries.
- [ ] Audit records cannot be edited or deleted through the application.

## Deployment

- [ ] Render build succeeds and Express starts on the assigned `PORT`.
- [ ] `/api/health` returns healthy without exposing secrets.
- [ ] React is served from the same Render origin as the API.
- [ ] Refreshing a nested React route works.
- [ ] Firebase Admin credentials are configured only as Render secrets.
- [ ] Vite client config values are set at build time.
- [ ] Firestore rules and indexes are deployed.
- [ ] Backups are encrypted, access-restricted and recovery has been tested.

## Known gaps before a production sign-off

This is a first implementation baseline. The organization should complete a full security review and automated integration test pass against a Firebase Emulator or staging project. For very large student datasets, replace backend full-scope filtering with cursor-based pagination and a normalized search index. Review staff seed privileges before running the initializer in production.
