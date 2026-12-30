# Threat model: NKTC Student Management System
<!-- threat-model-format: 1 -->

## System
Web application monorepo for managing student attendance, activities, behavior records, home visits, SDQ assessments, academic calendars, and user accounts.
- `frontend/`: Next.js 16 (App Router, React 19, MUI v9) serving UI and same-origin API proxies (`/api/backend/*`, `/api/auth/better-auth/*`, `/api/avatar-proxy/*`).
- `backend-elysia/`: ElysiaJS on Bun with Prisma/PostgreSQL, Better Auth (username/password, TOTP MFA, Passkey), and S3/Silo object storage.
- Exposed over HTTPS via reverse proxy / Cloudflare Tunnel in development and production (assumed). Operated by school IT administrators (assumed).
- Tests (`**/__tests__/**`, `**/*.spec.*`, `**/*.test.*`) and local dev scripts (`scripts/**`) do not ship as production runtime endpoints.

## Principals
- P1 Unauthenticated visitor: anyone reaching public routes or the login page. Controls: HTTP requests, headers, cookies, login/register bodies, public query parameters. Trusted for: nothing.
- P2 Student / Parent (`Student`, `Parent`, `User` roles): authenticated low-privilege user. Controls: API requests within their session, own profile edits, own password changes. Trusted for: viewing only their own records and non-sensitive school metadata as allowed by role permissions.
- P3 Teacher (`Teacher` role): authenticated staff user. Controls: attendance, activities, goodness/badness records, home visits, SDQ assessments, and student queries within granted permissions. Trusted for: recording and managing student-support data for students they advise or hold permission for.
- P4 Administrator (`Admin` role): authenticated privileged operator. Controls: role permissions, system settings, branding, user CRUD, password/MFA/passkey resets, academic year switches. Trusted for: full administrative configuration of the system.
- P5 Local server operator: person with direct shell access to the host running `backend-elysia`. Controls: CLI flags and environment variables for `recover-admin.ts`. Trusted for: emergency account recovery (assumed).

## Assets
- A1 Credentials and session secrets: password hashes, `refreshToken` hashes, JWTs, Better Auth session cookies, MFA TOTP secrets, backup codes, and Passkey credentials.
- A2 Student and staff personal records: PII (names, ID cards, birth dates, addresses, avatars), attendance, behavior scores, home visit reports, and SDQ assessments.
- A3 Authorization state: `rolePermisssion` mappings, `User.role`, `User.status`, and academic year locking/active state.
- A4 Storage objects: avatars and home visit images served via `/statics/*` and `/api/avatar-proxy/*`.
- A5 Audit integrity: `AuditLog` records for logins, security resets, and data mutations.

## Wanted
- W1 Authentication, MFA, or session bypass allowing an unauthenticated or suspended actor to obtain a valid session or act as another user. Where: S1, S2. Why: defeats primary access control (assumed).
- W2 Broken authorization or privilege escalation allowing P2/P3 to read/modify another user's records, mutate an `Admin` account, or grant themselves `Admin` or extra permissions. Where: S2, S3, S4. Why: protects PII and role boundaries (assumed).
- W3 Exposure of password hashes, `refreshToken` hashes, session tokens, or secrets in API responses, client storage, or logs. Where: S1, S2, S3. Why: prevents credential theft and token replay (assumed).
- W4 Cross-site request forgery (CSRF), origin/RP ID confusion, or open redirects in proxy and auth flows. Where: S1, S2. Why: protects cookie-based Better Auth and JWT HttpOnly sessions (assumed).
- W5 Path traversal, SSRF, or unsafe file parsing in file proxies, object storage routes, or Excel/spreadsheet imports. Where: S5. Why: prevents unauthorized file access or server-side damage (assumed).

## Not wanted
(No owner-closed classes recorded yet. Populate this section after owners review findings.)

## Validation
- V1 Every finding must name the principal, concrete request/input, file path and line, handler path to the sink or missing control, and observable security impact.
- V2 Findings that depend on deployment settings absent from the repository (Cloudflare/proxy headers, TLS termination, cookie flags in prod) must be marked as needing validation rather than assumed vulnerable.
- V3 Do not run live probes against shared or production databases/endpoints; verify using static reading and unit tests (`cd backend-elysia && bun test` and `cd frontend && bun run test`).

## Surfaces
### S1 Authentication, Better Auth, and Next.js API Proxy
- paths: `backend-elysia/src/modules/auth/**`, `backend-elysia/src/libs/better-auth.ts`, `backend-elysia/src/libs/security-audit.ts`, `backend-elysia/src/middleware/rate-limiter.ts`, `frontend/src/server/proxy-backend-request.ts`, `frontend/src/server/auth-cookies.ts`, `frontend/src/app/api/backend/**`, `frontend/src/app/api/auth/**`, `frontend/src/libs/better-auth/**`, `frontend/src/views/pages/auth/**`, `frontend/src/@core/utils/http.ts`, `frontend/src/@core/utils/ensure-trailing-slash.ts`, `frontend/src/hooks/usePasskeyRpCheck.ts`
- reached by: P1, P2, P3, P4
- input: credentials, MFA codes, backup codes, WebAuthn responses, `Origin`/`Referer`/`Cookie`/`x-forwarded-*` headers, `returnUrl` query param, proxy path segments.
- invariants:
  - I1 Legacy `/auth/login` refuses to issue JWT tokens when `twoFactorEnabled === true`. Enforced: `backend-elysia/src/modules/auth/index.ts` `AuthService.isMfaEnabled`.
  - I2 `auth` responses (`/auth/login`, `/auth/me`, `/auth/register`, `/auth/token-exchange`) never return `password` or `refreshToken` hash fields. Enforced: `backend-elysia/src/modules/auth/index.ts` and `backend-elysia/src/modules/auth/service.ts`.
  - I3 Browser-held JWT cookies (`nktc_access`, `nktc_refresh`) are `HttpOnly`, `SameSite=Strict`, and attached only for `same-origin` or `none` `Sec-Fetch-Site` requests. Enforced: `frontend/src/server/auth-cookies.ts` `setAuthCookies`, `readAuthTokens`.
  - I4 `returnUrl` after login only redirects to same-origin paths. Enforced: `frontend/src/views/pages/auth/utils/resolve-return-url.ts` `resolveReturnUrl`.
  - I5 Login, refresh, and register endpoints apply rate limiting via `extractIp`; `cf-connecting-ip` is trusted only when `TRUST_CF_HEADERS=true`. Enforced: `backend-elysia/src/middleware/rate-limiter.ts`, `frontend/src/server/proxy-backend-request.ts`.
  - I6 Proxy rejects path segments containing `..` and strips `nktc_access`/`nktc_refresh` cookies before forwarding. Enforced: `frontend/src/server/proxy-backend-request.ts` `proxyBackendRequest`, `removeTokenCookies`.
- sinks: session issuance, password verification/hashing, token exchange, redirect target, cookie setting.

### S2 Central Auth Middleware, Access Policy, and Audit Logging
- paths: `backend-elysia/src/middleware/auth.ts`, `backend-elysia/src/middleware/access-policy.ts`, `backend-elysia/src/middleware/activity-log.ts`, `backend-elysia/src/modules/permissions/**`, `backend-elysia/src/modules/audit-log/**`
- reached by: P1, P2, P3, P4
- input: `Authorization: Bearer` JWT, HTTP method, route path, route params, request body.
- invariants:
  - I7 `authGuard` reads fresh `role` and `status` from the database (cached 60s, invalidated on user mutations via `invalidateAuthUserCache`) and rejects missing, unknown, or non-active users. Enforced: `backend-elysia/src/middleware/auth.ts` `authGuard`, `invalidateAuthUserCache`.
  - I8 Every `/api` route must have an explicit entry in `ACCESS_POLICY`; unmapped routes are denied with 403. Enforced: `backend-elysia/src/middleware/access-policy.ts` `accessPolicy`.
  - I9 Non-admin roles cannot modify `Admin` accounts (matched by `id`, `username`, `account.id`, `teacher.id`, or `student.id`) or assign `role: "Admin"` through `/users`, `/accounts`, or `/teachers` mutations. Enforced: `backend-elysia/src/middleware/access-policy.ts` `reachesAdmin`.
  - I10 Role permission management (`/permissions/roles`) is restricted to `Admin` only. Enforced: `backend-elysia/src/middleware/access-policy.ts` `ACCESS_POLICY`.
- sinks: route authorization decision, database mutation authorization, audit log writes.

### S3 User Directory, Account Management, and CLI Recovery
- paths: `backend-elysia/src/modules/users/**`, `backend-elysia/src/modules/accounts/**`, `backend-elysia/src/scripts/recover-admin.ts`, `frontend/src/views/apps/user/**`
- reached by: P2, P3, P4, P5
- input: search query `q`, filters (`role`, `status`, `security`), user create/update payloads, password resets, CLI args and `RECOVERY_PASSWORD`.
- invariants:
  - I11 `GET /users` and `GET /users/:id/security` require `accounts.read`; `POST /users` requires `accounts.create`; `PATCH /users/:id`, password reset, MFA reset, and passkey reset require `accounts.update`. Enforced: `backend-elysia/src/middleware/access-policy.ts`.
  - I12 Password updates sync both `User.password` and `AuthAccount.password`, clear `refreshToken`, and revoke `AuthSession` rows. Enforced: `backend-elysia/src/modules/users/service.ts`.
  - I13 Admins cannot suspend or demote themselves via `PATCH /users/:id`. Enforced: `backend-elysia/src/modules/users/service.ts` `updateUser`.
  - I14 `recover-admin.ts` requires `--confirm`, reads passwords from `RECOVERY_PASSWORD`, revokes sessions, and records an `AuditLog` entry. Enforced: `backend-elysia/src/scripts/recover-admin.ts`.
- sinks: account creation/suspension, role changes, credential/MFA/passkey resets.

### S4 Student, Teacher, Academic Year, and Support Modules
- paths: `backend-elysia/src/modules/students/**`, `backend-elysia/src/modules/teachers/**`, `backend-elysia/src/modules/classrooms/**`, `backend-elysia/src/modules/visits/**`, `backend-elysia/src/modules/report-check-in/**`, `backend-elysia/src/modules/activity-check-in/**`, `backend-elysia/src/modules/goodness-individual/**`, `backend-elysia/src/modules/badness-individual/**`, `backend-elysia/src/modules/academic-years/**`, `backend-elysia/src/modules/system-settings/**`, `backend-elysia/src/libs/academic-year-context.ts`, `backend-elysia/src/libs/academic-year-extension.ts`
- reached by: P1 (branding only), P2, P3, P4
- input: student/teacher IDs, classroom IDs, attendance/behavior/visit/SDQ payloads, `X-Academic-Year` header.
- invariants:
  - I15 Students only read their own student, attendance, and behavior records. Enforced: `backend-elysia/src/middleware/access-policy.ts` `isOwnStudent`, `recordsOrOwn`.
  - I16 Teachers cannot submit attendance check-ins on behalf of another teacher. Enforced: `backend-elysia/src/middleware/access-policy.ts` `ownCheckIn`.
- sinks: PII reads/exports, behavior/visit mutations, academic year scoping.

### S5 File Proxies, Object Storage, and Spreadsheet Import
- paths: `backend-elysia/src/modules/statics/**`, `backend-elysia/src/libs/spreadsheet-file.ts`, `frontend/src/app/api/avatar-proxy/**`
- reached by: P2, P3, P4
- input: object keys/paths, uploaded `.xlsx`/spreadsheet files.
- invariants:
  - I17 `/statics/*` requires an authenticated session. Enforced: `backend-elysia/src/middleware/access-policy.ts` `ACCESS_POLICY`.
  - I18 Uploaded spreadsheets are validated before import. Enforced: `backend-elysia/src/libs/spreadsheet-file.ts`.
- sinks: object storage reads, proxy fetches, spreadsheet parsing.

## Global invariants
- G1 Errors returned by `errorHandler` hide stack traces and return generic messages for status >= 500. Enforced: `backend-elysia/src/plugins/error-handler.ts` `errorHandler`.
- G2 CORS in `backend-elysia/src/index.ts` only reflects origins matching localhost, `CORS_ALLOWED_DOMAINS`, or `CORS_DEV_ORIGINS`. Enforced: `backend-elysia/src/index.ts`.
- G3 No `.env` files, plaintext passwords, or attribution trailers may be committed to git. Enforced: `.gitignore`, `AGENTS.md`, `CLAUDE.md`.
