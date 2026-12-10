# Quiet Fund — Build Plan (ungambled.com clone)

## What ungambled.com actually is (from full crawl, see reference/)
Turnkey "hedge fund software" for sportsbook **bonus arbitrage**:
- Finds hedges for every bonus in your sportsbook accounts (free-bet, bet-$5-get-$150,
  no-sweat, bet-and-get, profit boost, early payout, deposit bonus)
- Solves stakes so every outcome pays the same (floor) or maximizes EV
- Grades each set with a **Square Score** (A+..F) = how "recreational" it looks to risk desks
- Arbitrage / middles / churning (0% ROI, reward-points profit) from a live 2-book feed
- Stake options: Account Stealth | $10..$1000 | Max (largest pair books will take)
- Tabs: Hedges, My Bets, Sportsbooks, Bankroll + Settings
- Marketing site: "BET SHARP. LOOK SQUARE.", 3 products (App $999 one-time,
  Consulting $2,499 one-time, Business $999/mo), 22-part guide, 2 tools,
  apply (application-only), syndicate page, blog
- Static HTML + vanilla JS, no framework (we match: no build step)

## Already done (previous session)
- [x] app/assets/js/odds.js — odds math (am/decimal/prob, vig, kelly, credit winnings)
- [x] app/assets/js/stealth.js — Square Score model (0..12 per leg, A+..F, per-book worst drags)
- [x] reference/ — extracted text of all key ungambled pages

## Remaining build
- [ ] app/assets/js/hedge.js — HEDGE ENGINE: 2-outcome payoff model; balancer (floor),
      EV solver, bonus types (free-bet, qualify-bet, no-sweat, bet-and-get, boost,
      early-payout), arb/middle/churn scanner, parlay hedge, stake options, sort
- [ ] app/assets/js/data.js — demo bonus catalog (9 books) + 2-book odds feed (NCAAF/NFL)
      + localStorage persistence for user bonuses
- [ ] app/index.html + app/assets/css/app.css + app/assets/js/app.js — full app UI
      (Hedges feed, My Bets, Sportsbooks, Bankroll, add-your-own-bonus, Place Bets screen)
- [ ] tests/hedge.test.js — node tests, run + green
- [ ] site/ — index, how-it-works, options, apply, syndicate, tools/ (2, interactive,
      reuse hedge.js+odds.js), guide/ (all 22 parts via gen script), blog/ (index + articles)
- [ ] site/assets/css/site.css + shared layout (dark, mono, UN-style)
- [ ] scripts/gen_guides.mjs + scripts/gen_blog.mjs — content machine (writes static HTML)
- [ ] README.md — run instructions, architecture, what's real vs demo

## Demo vs real
- Odds feed = realistic sample data (real-time feeds need a backend we don't have).
  App clearly labels it "sample feed" and lets users add their own bonuses/lines.
- No real sportsbook bet-slip integration; "Launch bet slip" deep-links to the book's
  site + copies the slip to clipboard.
- All math is real and matches the reference product's published examples.
