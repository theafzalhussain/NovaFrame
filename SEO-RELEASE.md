> See START-HERE.md for this release. The service catalog now upgrades automatically. Skip older manual migration steps.

# Keyword expansion release
 
> Pricing-only update: follow PRICING-RELEASE.md for existing databases. Development plans now start at ₹7,000 across all categories; the two separate digital offers are unchanged.
The eight solution guides now include four additional regional/industry pages. See SEO-KEYWORDS.md for the target query map, checks and production monitoring. This keyword update requires no database migration. The fresh local Node database exposes 39 sitemap entries; production totals depend on published CMS content. Retain current production URLs and data. Follow earlier commercial migration instructions only if the deployed database still uses old offers.

# Service update
Use the offers-only migration below on the previous services build after a backup. The migration renames the legacy invitation slug, updates both service records (including categories and FAQs), display names and booking topics. Review any custom service copy before applying. Portfolio designs are examples. Edit plan prices in src/data/offers.ts and matching CMS starting prices together. Marketing and invitation prices are distinct from website pricing. Check the old link redirects and run node scripts/check-commercial.mjs with the deployed URL.

# Separate service prices
For a CMS already using Growth pricing, back up the database, run npm run reprice -- --offers-only for a preview and npm run reprice -- --offers-only --apply to update the two services, Complete copy, SEO FAQ, marketing estimator and booking topics. Restart Express. This preserves existing website fees. For older installations follow the full migration below instead. New databases seed automatically. Prices are editable in src/data/offers.ts. Keep starting rates in the CMS aligned.

# WebXstudio • SEO and performance release • 22 December 2026

This private source package includes previous SEO work. It contains no live database, customer submissions, credentials or production uploads. Do not overwrite the production environment, CMS, domain or storage. Use Node 26 and the existing Express app. Static dist alone cannot serve the dynamic SEO responses.

## Apply the new offer to an existing Node CMS

New databases use the new plans automatically. Existing CMS data takes priority over the source defaults. Run the following once in a staging copy and then on the intended host during the release window. Use the same Node 26 environment and database as the app. Keep private credentials on the host. Use a direct Turso connection when running the migration, without an embedded replica.

    npm ci --include=dev
    npm run typecheck
    npm run reprice
    npm run reprice -- --apply
    npm run reprice

The first preview lists proposed changes. Review the existing CMS, back up the site settings, advanced settings, affected content and entire database before applying. Pause concurrent editorial updates during migration. The final preview should report zero changes. A custom package ID needs manual mapping. The migration keeps customer records, portfolio and uploaded assets in place. It overwrites the package definitions, service starting prices, SEO service copy, pricing/support/SEO FAQs, announcement, hero intro, site description, founding offer, estimator and budgets. It inserts Digital Marketing if missing and adds its booking topic. Restart the app to clear server caches. If a rollback is necessary restore the affected CMS fields from backup alongside the previous app revision, preserving newer leads and payments.

## Commercial terms

Website packages are Launch INR 7,000, Growth INR 15,000 and Complete INR 25,000. One standard domain is included for year one on each website plan. Complete includes one year of hosting, SSL, SEO and a website launch review. Marketing is separate at INR 5,000 / 7,500 / 10,000 monthly. Invitation design is INR 999 / 1,999 / 3,000 per invitation. The project fee is capped at INR 25,000 for agreed scope. Premium domains, renewals, ad spend, third-party charges and applicable GST are separate. Recurring management and actual domain purchase are not automated. The 20% promotion is disabled. Individual milestones can be below INR 7,000. The Razorpay order limit is INR 25,000 per payment. No money has been collected.

## What changed

- Four new pages under /solutions answer separate questions about e-commerce, small businesses, redesigns and custom apps. Edit src/data/solutions.ts for copy. Express renders the article in initial HTML. React adds the site navigation, footer and interactive features. Other pages use server metadata, a noscript summary and the client app.
- Service pages link to applicable guides. Guide contact buttons prefill an editable project type and record the solution source. A package link takes precedence over an estimator draft.
- The sitemap lists the guides. It avoids global timestamps on unchanged pages. Public case studies, services and articles can start with their own published CMS record while the API refreshes. Navigation clears stale social tags.
- Existing /portfolio, /capabilities, /about and /index.html aliases now permanently redirect to their preferred public destinations on Express. Check CDN redirects for conflicts.
- Route preloads follow pointer or keyboard intent. Reduced motion skips the heavy hero scene. Normal mode still supports the original scene and loads it when visible. Initial font wait is capped at 250 ms.

## Release checklist

1. Save the current app revision, production sitemap and backups of persistent uploads and database. Use a separate staging database with a sanitized copy of published content. Keep staging access controlled. Supply environment variables through the host, using the correct SITE_URL per environment. Use https://webxstudio.me in production.
2. Run npm ci --include=dev, npm run typecheck, npm run build and npm run start:prod in order. Use the same environment for the build and server. Test the following in a second terminal, first substituting the staging origin and then using the public origin after release.

    npm run seo:check -- https://webxstudio.me
    node scripts/check-discovery.mjs https://webxstudio.me
    node scripts/check-solutions.mjs https://webxstudio.me
    node scripts/check-commercial.mjs https://webxstudio.me
    node scripts/check-coverage.mjs https://webxstudio.me

3. Compare URLs, not just totals. The fresh local database now has 39 sitemap entries. Production totals depend on published records and previous releases; compare actual URLs with the existing production sitemap. Eight exported project paths require production CMS verification. For active missing work check publication and slug first. Redirect only to a genuine replacement. Do not copy local defaults over production.
4. Verify enquiry delivery, booking and payment in staging using test integrations. Test the hero on real phones and desktops. Deploy the app with its existing persistent storage. Clear cached HTML/sitemap if needed. If records disappear or forms fail, roll back the app revision and inspect the environment before changing any data.
5. Inspect /services/web, /services/design, /services/app, /services/video, /insights and new guides in Search Console. Check response, rendered content and selected canonical before requesting indexing. Do not remove legitimate exclusions. Compare web design, development and e-commerce related queries separately from brand terms for equal 28-day periods. Track actual enquiries and bookings. No ranking or indexing outcome is guaranteed.
