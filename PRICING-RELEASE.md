> See START-HERE.md for this release. The service catalog now upgrades automatically. Skip older manual migration steps.

# WebXStudio — Development pricing update

## Approved pricing

Development, websites, mobile apps, web apps/SaaS, backend, UI/UX, standalone SEO and video production follow one-time project plans: Launch ₹7,000, Growth ₹15,000, Complete ₹25,000 maximum for agreed scope. The estimator applies optional extras and priority scheduling within this cap.

Digital Marketing remains separate: Social ₹5,000/month, Studio ₹7,500/month, Reach ₹10,000/month.
Digital Invitation Design remains separate: Classic ₹999, Signature ₹1,999, Cinematic ₹3,000 per invitation. Their existing deliverables are unchanged.

Website builds include an available standard domain for the first year. Complete website builds include standard hosting and SSL. Plan features are adapted to the selected service and agreed scope. Applicable GST, renewal charges, premium domains, advertising spend and third-party fees are separate.

## Updating an existing installation

1. Back up the current source, environment configuration and database. Keep the existing private `.env` file; never share or commit it.
2. Extract this release into a new folder and copy your existing `.env` there. Never overwrite or delete your live database.
3. Run `npm ci` using the project's supported Node version.
4. Set `SITE_URL=https://webxstudio.me` for production in your existing environment.
5. Run `npm run reprice:development` to preview changes against your configured database. The preview does not write content. Review the database target and proposed pricing/CMS changes.
6. With the backup verified, run `npm run reprice:development -- --apply`. This only updates existing development pricing records, FAQ answers, default pricing copy and estimator settings. It preserves digital marketing/invitation service records, projects, users, leads and bookings. It does not reset the database.
7. Run `npm run typecheck`, `npm run build` and `npm run start:prod`. In another terminal run `npm run seo:check` and `node scripts/check-commercial.mjs`.
8. Verify all three pricing tiers, separate marketing/invitation offers, estimator and enquiry forms. Deploy your updated source with the same environment as before.

Fresh databases already seed the new defaults. Existing custom CMS records with different IDs may need manual review instead of the migration. If your announcement or hero copy was customized, review it manually for old rates. The previous SEO release notes still apply to the rest of the SEO implementation, but use the narrow development migration above for this update, not a broad reset/reprice.

No production deployment, database update or real payment test was performed on the live system by this release.
