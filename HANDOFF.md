# Quiet Fund — Handoff / Resume Runbook

Paste the RESUME PROMPT below into any coding agent (Codex, GPT, Claude, etc.)
with access to this folder. It is written so the agent can pick up exactly where
the previous session left off.

## Repo state (verified 2026-12-02)
- `app/assets/js/odds.js`   — DONE. Odds math: am/decimal/prob, vig, removeVig2,
  creditWinnings (US-book rule: stake not returned), kelly.
- `app/assets/js/stealth.js`— DONE. Square Score: 0..12 per leg (parlay 0-2,
  stake 0-2, price-choice 0-2, timing 0-3, mainstream 0-3), grades A+..F,
  per-book worst drags set. 9 book profiles.
- `app/assets/js/hedge.js`  — DONE (911 lines). All bonus types, balancer, solver,
  parlay hedge, arb/middle/churn scanner, stake options, evaluate.
- `app/assets/js/data.js`   — DONE. Demo data: 10 books, 11 bonuses, 8 sample
  markets (NCAAF/NFL/NBA/NHL/MLB), localStorage persistence.
- `app/assets/js/app.js`    — DONE. Full app UI: Hedges/My Bets/Sportsbooks/
  Bankroll/Settings tabs, stake pills, Place Bets modal, bonus management.
- `app/index.html`          — DONE. Dark, mono, UN-style app shell.
- `app/assets/css/app.css`  — DONE. 129 lines of app styles.
- `tests/hedge.test.js`     — DONE. 24 tests, all green.
- `site/`                   — DONE. index, how-it-works, options, apply, syndicate,
  tools/ (hedge-calculator + odds-calculator, both interactive), guide/ (22 parts),
  blog/ (8 articles + index).
- `site/assets/css/site.css` — DONE. Dark, mono, UN-style site styles.
- `scripts/gen_guides.mjs`  — DONE. Generates all 22 guide parts.
- `scripts/gen_blog.mjs`    — DONE. Generates blog index + 8 articles.
- `serve.sh`                — DONE. Port 8888 (app), 8889 (site).
- `README.md`               — DONE.
- `INFO.md`                 — DONE.
- `PLAN.md`                 — DONE.
- `reference/`              — DONE. 11 extracted ungambled.com pages.

## What's complete
- ✅ Odds math engine
- ✅ Square Score (Stealth) engine  
- ✅ Hedge engine (all bonus types, arb, parlay, solver, balancer)
- ✅ Demo data + localStorage persistence
- ✅ Full app UI (5 tabs, stake options, Place Bets modal)
- ✅ 24-node test suite (all green)
- ✅ Marketing site (6 pages + 2 interactive tools)
- ✅ 22-part guide (generated)
- ✅ 8-article blog (generated)
- ✅ README, INFO, PLAN, HANDOFF docs
- ✅ Server running on :8888 and :8889

## Resume prompt (if needed)
"The Quiet Fund hedge engine project at ~/Desktop/quiet-fund is complete.
All JS files are in app/assets/js/ (odds, stealth, hedge, data, app).
Tests pass (node tests/hedge.test.js). Servers run on ports 8888 and 8889.
The marketing site is at site/. No further work is required unless the user
asks for a specific enhancement."

## Acceptance (already met)
- `node tests/hedge.test.js` → 24 passed, 0 failed
- `bash serve.sh` → app :8888 (200), site :8889 (200)
- Site: all pages exist, tools interactive, guide 22 parts, blog 8 articles
- No npm, no framework, no build step — static HTML + vanilla JS
