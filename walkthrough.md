# Security Summary

## Scope & Threat Model
BIO-INEXA is a full-stack biotechnology career, education, and opportunity platform with public browsing and submission endpoints (`/api/opportunities`, `/api/workshops/submit`, `/api/courses/submit`), student and employer authentication portals, and role-based administrator endpoints (`/api/admin/*`) served via Express in development and Netlify Functions in production.

Key security boundaries audited:
- **Public submission & URL handling**: Prevent unsafe URL schemes (`javascript:`, `data:`, malformed links) from being stored in opportunities, workshops, courses, or rendered into clickable links.
- **Administrator write & media upload paths**: Enforce RBAC permission checks, CSRF Origin verification, explicit field allowlisting (preventing mass assignment of internal fields), and binary file-signature validation on uploaded banner images.
- **Error hygiene & database integrity**: Use parameterized SQL queries throughout, keep secrets strictly server-side, and return generic client error messages on unexpected HTTP 500 failures without leaking internal stack or SQL error details.

## Remediated Findings

1. **Unvalidated `sourceUrl` on Opportunity Submissions (Medium)**
   - **Where**: `server.ts` (`POST /api/opportunities`) and `netlify/functions/opportunities.ts` (`POST /api/opportunities`).
   - **Risk**: While `applicationUrl` was checked with `isValidHttpUrl`, an optional `sourceUrl` field was stored directly without protocol validation, allowing an attacker to submit a `javascript:` link or invalid URL.
   - **Fix**: Validated `sourceUrl` with `isValidHttpUrl` whenever provided in both Express and Netlify handlers, rejecting invalid values with HTTP `400` (`INVALID_URL`).

2. **Mass Assignment, Unvalidated Image/Source URLs, and Missing Binary Signature Check on Serverless Admin Endpoints (Medium)**
   - **Where**: `netlify/functions/admin-workshops.ts`, `netlify/functions/admin-courses.ts`, `netlify/functions/admin-jobs.ts`, `netlify/functions/admin-internships.ts`, and `server.ts` workshop admin create/update routes.
   - **Risk**: Serverless admin create/update handlers forwarded raw request body objects (`...body` / `parsed.data`) to the repository layer, did not validate optional secondary URLs (`imageUrl`, `officialSource`, `originalJobUrl`, `sourceUrl`), and `upload-image` endpoints relied only on a base64 regex rather than verifying actual binary image magic bytes.
   - **Fix**: Replaced object spreads with explicit allowlisted field mapping across `admin-workshops`, `admin-courses`, `admin-jobs`, and `admin-internships`; enforced URL and image URL validation; and routed both workshop and course `upload-image` handlers through `parseAndValidateImageDataUrl` and `storeUploadedImage` (verifying PNG/JPEG/WEBP/GIF magic-byte headers and supporting Supabase Storage).

3. **Raw Internal Error Messages in HTTP 500 Responses (Low–Medium)**
   - **Where**: `server.ts` workshop and opportunity routes (`GET/POST /api/workshops`, `POST /api/opportunities`, `POST/PUT/PATCH/DELETE /api/admin/workshops/*`).
   - **Risk**: Returning raw `err.message` in HTTP `500` JSON responses could expose internal database schema details or runtime diagnostics to untrusted callers.
   - **Fix**: Logged full error objects server-side via `console.error(...)` and returned safe generic client error messages.

## Verified Security Controls & Limitations
- **Confirmed clean**: No raw HTML injection sinks (`dangerouslySetInnerHTML`, `innerHTML`, `document.write`) or dynamic code execution (`eval`, `new Function`) appear in `src/`, `netlify/`, or `server.ts`. All SQLite queries are parameterized. Admin sessions use `HttpOnly` cookies, RBAC permission checks, and Origin validation.
- **Dependency audit note**: `npm audit` could not be executed in this workspace because no `package-lock.json` lockfile is present; generate a lockfile and run `npm audit` in CI before production releases.

## PoC Verification

All remediations were verified with automated tests executed via `npm run test` (`npm run test:unit && npm run test:integration`):

1. **`sourceUrl` Unsafe Protocol Rejection (`POST /api/opportunities`, `PUT /api/admin/jobs/:id`, `PUT /api/admin/internships/:id`)**
   - **Tests**: `Security Hardening: POST /api/opportunities rejects javascript: sourceUrl with 400 INVALID_URL` and `Security Hardening: admin-courses rejects spoofed image signature and admin-jobs/internships reject javascript: URLs` in `netlify/functions/_tests/netlifyFunctions.test.ts`.
   - **Payloads**: `sourceUrl: "javascript:alert(document.domain)"` and `originalJobUrl: "javascript:alert(1)"`.
   - **Observed Result**: HTTP `400`, `{ code: "INVALID_URL" }` — **PASS**.

2. **Spoofed Image Upload Magic-Byte Rejection (`POST /api/admin/workshops/upload-image` & `POST /api/admin/courses/upload-image`)**
   - **Tests**: Authenticated admin POSTs with non-image payloads (`<script>alert(1)</script>` and `<svg onload=alert(1)>`) disguised under `data:image/png;base64,...`.
   - **Observed Result**: HTTP `400`, `{ code: "INVALID_IMAGE_UPLOAD", message: "Image binary signature does not match the declared image format." }` — **PASS**.

3. **Full Suite Verification Output**
   - `npm run test:unit`: `222/222` tests passed (`fail 0`).
   - `npm run test:integration`: `8/8` integration security, auth, database, and routing checks passed (`fail 0`).
