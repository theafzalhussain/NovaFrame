# WebXStudio | Service pages and premium cards

## Upgrade an existing Windows project

1. Stop both old terminals with Ctrl+C. Keep your current folder and back up your database. If your .env uses Turso, even local startup writes to the configured remote database. Test with a separate copy first.
2. Extract this archive to a new folder. Open the folder containing package.json in VS Code. Use Node 26.x. Copy your private .env locally and check the database target. For an existing SQLite setup, preserve the database file and configure DB_PATH. Never commit credentials.
3. Run the following in PowerShell.

```powershell
npm ci
npm run dev
```

The first API startup applies a one-time catalog migration. It adds missing digital services, updates recognized legacy packages, banner and FAQs, refreshes estimator rates and budget choices, and adds booking topics. Review customized pricing after upgrade. Existing hidden services stay hidden. Do not reset the CMS or run separate repricing scripts for this update.

4. Press Ctrl+F5 and test both pages.

- http://localhost:5173/services/digital-marketing
- http://localhost:5173/services/digital-invitations

If either page is missing, check http://localhost:4000/api/health, the active database and the publication status in /admin. Restart both processes from this folder. Check a sample design, a plan, an enquiry and a booking topic.

## Production check

Stop dev. Set SITE_URL=https://webxstudio.me in the production environment. Use the Node API and frontend together for forms, admin and database content.

```powershell
npm run typecheck
npm run build
npm run start:prod
```

In another terminal in the same directory, with the API running on port 4000, run

```powershell
npm run seo:check
node scripts/check-commercial.mjs http://localhost:4000
node scripts/check-solutions.mjs http://localhost:4000
node scripts/check-discovery.mjs http://localhost:4000
```

The route count depends on published CMS content. Local tests used Node 24 and an isolated SQLite catalog with 39 public URLs. Your earlier Turso check listed 49. Confirm your custom work and links before deploying. No live payments, emails or customer bookings were submitted. To roll back, stop the server and restore the matching project and database backup.
