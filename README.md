# CarePulse

React, Express and MongoDB healthcare portfolio demo. Public pages are open; patient and doctor records require the appropriate signed-in role. Use synthetic accounts and documents only. This is not a clinical service or medical advice.

## Run

Use Node.js 20.19 or newer. Keep the root `.env` private; use `.env.example` to configure MongoDB, a strong JWT signing secret, Cloudinary and Gemini.

```powershell
cd backend
npm ci
npm run dev
```

In another terminal, run `cd frontend`, `npm ci`, then `npm run dev`. Open the Vite URL. Tokens are kept in tab-scoped session storage and expire after eight hours. Existing accounts remain valid; users must sign in again after the signing-secret/session-storage update.

## Deploy

- Backend: install with `npm ci`, start with `npm start`, and configure the root environment values through the host's secret settings.
- Frontend: `npm ci`, `npm run build`, publish `dist`. Check the backend rewrite in `frontend/vercel.json`.
- Set `CORS_ORIGINS` to exact trusted frontend URLs. Set `TRUST_PROXY_COUNT` only after verifying the real hosting proxy chain. Configure TLS, persistent MongoDB storage, backups and provider permissions on the host.
- `JWT_SECRET` must be set to a non-empty value; there is no minimum length requirement. A signing-secret rotation invalidates old sessions, not account passwords. Never expose provider credentials in the frontend.
- Credentials were found in the repository's historical `.env` commits. Rotate the MongoDB password and Cloudinary API secret at their providers, then update local and hosted settings. Local source cleanup does not revoke leaked credentials or rewrite shared Git history.

## Data and AI

AI requests require confirmation that only synthetic data will be sent to Google's Gemini API. The demo includes rate limits, bounded AI concurrency, request/file-size limits and timeouts. AI output is unverified; absent data is not a low-risk assessment. No validated clinical scoring model is provided. Doctor profile details are self-reported, not verified credentials.

New uploads use authenticated Cloudinary storage and owner-authorized downloads. Existing assets uploaded with public URLs require a separate Cloudinary migration to revoke public access; source changes cannot retroactively privatize them. File signatures are checked, but this is not malware scanning or a compliance certification.

Medicine reminders and schedules are browser-local and user-scoped. Reminders work only while the page stays open and notifications are permitted. Old unscoped medicine entries are left untouched and are not automatically assigned to another user. Do not rely on the demo for medication safety.

## Verify

Run `npm run lint` and `npm run build` in `frontend`; run `npm audit` in each package after dependency changes. Keep both package lockfiles. Verification fixtures and audit output are kept outside the application repository.
