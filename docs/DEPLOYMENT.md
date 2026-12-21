# Deployment and release checklist

This project is an npm-workspaces monorepo. Deploy the React client and Express API as separate services. Do not commit `.env`, upload binaries, admin credentials, or provider keys.

## 1. Before deployment

- Use Node.js 20 or newer and `npm ci` from the repository root.
- Create a production MongoDB database and restrict network access to the API host.
- Choose Cloudinary for production PDF storage (`STORAGE_DRIVER=cloudinary`). Local disk storage is intended for development or hosts with persistent volumes.
- Create the single admin account with the one-time `npm run seed:admin` command after setting the server environment. There is no public registration route.
- Configure an AI provider only if the public assistant should be enabled. Keep its API key in the API host's secret manager.
- Replace every bracketed placeholder with owner-reviewed information and publish only content intended for public visitors.
- Review extracted CV text before enabling its **Use this CV as AI knowledge** approval.

## 2. Environment variables

Set these on the API service (never on the static client host):

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Set to `production`. |
| `PORT` | Port supplied by the hosting platform. |
| `CLIENT_ORIGIN` | Exact public client origin, including scheme. |
| `MONGODB_URI` | Production MongoDB connection string. |
| `JWT_SECRET` | Long, random secret used to sign admin sessions. |
| `COOKIE_SECURE` | `true` when served over HTTPS. |
| `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` | Used only by the admin seed command; do not expose to the client. |
| `STORAGE_DRIVER` / `CLOUDINARY_URL` | Set `cloudinary` and its credential URL for production storage. |
| `AI_PROVIDER` | `disabled`, `openrouter`, or `gemini`. |
| `AI_MODEL` | Provider model identifier; required for OpenRouter. |
| `OPENROUTER_API_KEY` or `GEMINI_API_KEY` | Secret for the selected provider. |
| `AI_MODEL_ALLOWLIST` | Optional comma-separated exact model allowlist. |
| `AI_TIMEOUT_MS` / `AI_MAX_OUTPUT_TOKENS` | Provider request limits. |
| `CHAT_RATE_LIMIT_PER_MIN` | Per-IP chat request limit. |

Use `.env.example` as the variable-name reference. The client needs only its public API base URL (`VITE_API_BASE_URL`, for example `https://api.example.com/api`); never add server credentials to any `VITE_*` variable.

## 3. Build and run

```bash
npm ci
npm run build
npm test
npm run seed:content
npm run seed:admin
```

Run seed commands from the repository root with the production API environment loaded, and only once the database connection has been verified. The admin seed uses insert-only semantics; changing an existing admin password requires a separate deliberate password-management procedure.

Deploy the `client` workspace as a static SPA and configure the host to rewrite unknown paths to `index.html` so `/admin` routes load. Build command: `npm run build --workspace client`; output directory: `client/dist`.

Deploy the `server` workspace as a Node service. Build command: `npm run build --workspace server`; start command: `npm run start --workspace server`. Ensure the platform forwards HTTPS and health checks `GET /api/health`.

## 4. Post-deploy smoke tests

- `GET /api/health` returns `200`.
- Public home page and deep link `/admin/login` load over HTTPS.
- Public API returns only published content; draft content is absent.
- Admin login works; session cookie is HttpOnly + Secure + SameSite=Lax; state-changing admin requests without a valid CSRF token fail.
- Upload a small valid PDF, preview it in the admin workspace, review/edit extracted text, and test AI approval/revocation.
- Activate the intended CV and verify public preview and download.
- With AI disabled, the chat explains that it is not configured and does not expose provider details. With AI enabled, test grounded answers, unknown questions, prompt-injection attempts, provider timeout and rate limiting.
- Verify contact form delivery and inbox status updates.
- Inspect logs for errors; do not log secrets, full CV text, or chat transcripts.

## 5. Responsive and accessibility QA

Run real browser/device checks at widths 320, 375, 390, 430, 768, 1024, 1280, 1440 and wider. Check horizontal overflow, navigation, project dialogs, CV preview/download, contact form, admin navigation/editor, and the assistant panel. Test keyboard-only operation, visible focus, Escape dismissal, screen-reader labels, 200% zoom, reduced-motion preference, touch targets, and mobile safe-area insets. Record browser/device and findings before release; a passing TypeScript build is not a substitute for visual QA.

## 6. Rollback and operations

- Keep the previous client and API release artifacts available for rollback.
- Back up MongoDB before schema or content migrations; current phases do not include automated migrations.
- Keep Cloudinary credentials and AI provider keys in the host's secret manager and rotate them if exposed.
- Monitor API health, rate-limit responses, provider errors and storage failures. The assistant intentionally does not persist chat transcripts.
- Do not enable public CV knowledge until the extracted text has been reviewed for personal information that should not be disclosed.