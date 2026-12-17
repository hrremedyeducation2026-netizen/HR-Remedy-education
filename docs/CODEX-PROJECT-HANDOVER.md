# Codex project handover (2026-12-17)

## Release table

| Area | Status | Evidence | Next action |
|---|---|---|---|
| Local implementation | PASS | Candidate includes Supabase CMS, real lead/outbox workflow, SEO origin fixes, and fixed staff EmailJS destination with `phone` template field. | Review candidate scope and EmailJS code changes. |
| Typecheck / lint | PASS | `npm run typecheck:web`; `npm run lint:web`. | Keep required checks green on latest PR head. |
| Unit tests | PASS | 19 files passed, 2 skipped; 206 passed, 18 skipped. No real messages sent. | Run integration tests against an isolated Supabase stack when available. |
| Production-like build | PASS | `CMS_READ_SOURCE=static`, production origin, indexing on, demo off, email disabled; 117 prerendered pages. The Supabase CMS build failed when no database was available, as expected for `CMS_READ_SOURCE=supabase`. | Verify the deployed Supabase configuration and build after merge. |
| CMS route inventory | PASS | 52 route files; 23 visual CMS routes, 29 deliberately excluded utility/legacy/private routes, 0 unclassified. 121 sections: 72 editable, 18 partial, 31 code-controlled. | Complete the leadership, methodology, trainer, placement, technology and remaining code-controlled editors; add device previews, click-to-select and section duplication. |
| GitHub head | PENDING | PR #1 targets `main`; both Vercel statuses pass on the latest checked head. No reviews are recorded. | Review the latest head and wait for the required review before merge. |
| Merge / production deploy | BLOCKED | PR #1 remains open and unmerged. Its latest Vercel preview completed but is protected. | Merge only after review and latest required checks pass; then follow its Vercel deployment. |
| Live SEO | FAILED | Live robots and sitemap return 200; sitemap parses but all 79 URLs use localhost. Home, Contact and Placements canonicals also use localhost. No homepage X-Robots-Tag/noindex was found. Six target routes return 200. | Deploy the candidate, then repeat GET checks before Search Console submission. |
| Apex domain | PASS | `https://hrremedy-india.com/placements?utm_source=release-check` resolves to the same HTTPS `www` path and query. | Recheck after deployment. |
| Google verification | NOT VERIFIED | Path returns 200 (53-character body); exact body comparison was unavailable because the asset is absent from this checkout. | Compare against the owner's approved verification file if exact content evidence is required. |
| EmailJS live delivery | PENDING | Code tests pass; no real production message sent. Vercel values are owner-reported and inaccessible here. Local env files have Supabase URL/public/secret variables non-empty; all five EmailJS settings and `CRON_SECRET` are empty. Storage bucket variables are not used. | Confirm both existing template mappings and server access in EmailJS; after deploy, owner must approve one test and provide a test phone. |
| Search Console | NOT VERIFIED | No Search Console access; no submission observed. | After production sitemap verifies, submit `sitemap.xml` to the `https://www.hrremedy-india.com/` URL-prefix property. Track submission separately from indexing. |

## Operations and rollback

- The owner confirmed all nine listed production migrations are applied. Do not rerun them, reset the database, or alter migration history.
- The outbox cron is configured in `vercel.json` for every 15 minutes. Its production secret and observed delivery history are not verified here.
- Keep preview data isolated from live writes. Do not send a real enquiry until the release is deployed and the owner has approved the one-time test.
- If the deployed site regresses, use the previous known-good Vercel deployment in [ROLLBACK-GUIDE.md](production/ROLLBACK-GUIDE.md); do not reverse database migrations automatically.

## Remaining risks

- 31 of 121 CMS sections remain code-controlled; the technology library is read-only.
- 18 unit tests are skipped, including isolated database/RLS coverage. E2E tests were listed but not run because the isolated stack and credentials are unavailable.
- No real EmailJS receipt, authenticated CMS publish check, Lighthouse/Core Web Vitals result, or Search Console indexing evidence is available.
- Preserve the pre-existing modified screenshots and untracked prompt files in the worktree. `CODEX-MASTER-PROMPT.md` must remain out of Git.
