# Quiet Fund — What This Is And What You Need

A turnkey "hedge fund" for **sportsbook bonus arbitrage** — a working clone of
ungambled.com. You place ordinary-looking (square) bets across your sportsbook
accounts, and the math hedges every bonus so you keep the value **no matter who
wins**. Legal only in regulated U.S. states and Ontario. 21+ / 19+.
If it stops being fun: call or text 1-800-GAMBLER (U.S.) or ConnexOntario 1-866-531-2600.

---

## 1. What you actually need (there is no product to "buy" first)

| # | What | Cost | Why |
|---|------|------|-----|
| 1 | **A full set of unopened sportsbook accounts** in your state | Free | This is the money. Each new account pays a signup bonus (see list below). One full set ≈ $1,500–$3,000 of free credit. |
| 2 | **$10,000 bankroll** | Your cash | The standard split: DraftKings $5,000 · BetMGM $2,000 · FanDuel $2,000 · $1,000 reserve. Never deposit *exactly* the minimum — that is a flag. |
| 3 | **The tooling** | Free here (this build) / $999 at ungambled | Finds the hedge for every bonus you hold, sizes the stakes, and grades how square each set looks. |

### The sportsbooks to open (typical new-account offers)
- **DraftKings** — deposit $5,000 → up to $1,000 bonus + bet $5 → $150 bonus bets
- **FanDuel** — bet $5 → $250 bonus bets (plus a steady email trickle of more)
- **BetMGM** — bet $1,500, get up to $1,500 back **if it loses** (no-sweat)
- **Caesars** — bet $5 → $200 · **BetRivers** — bet $5 → $150 · **Bally Bet** — bet $5 → $100
- **ESPN Bet** — bet $5 → $300 · **Hard Rock** — bet $5 → $120
- **bet365** — $30 free bet · **Fanatics** — $150 + $20 free play

These offers change constantly; enter your *actual* terms in the app's
**Settings → Add your own bonus**.

---

## 2. How the money actually works (the whole game in one page)

**You are not gambling. You are converting free credits into cash.**

- Every bonus is a *credit* (a bonus bet). A $100 credit at +300, hedged against
  a −150 at another book, pays you **$120 of cash whichever side wins**. That is
  ~120% conversion with zero variance — the book's free money, made riskless.
- Each two-sided bet is **balanced**: the engine solves the stakes so both
  outcomes pay the same. You win the lesser of the two outcomes *for sure*
  ("floor profit") or the EV-maximizing split.
- **Arbitrage / middles** (no bonus needed): when two books disagree, bet both
  sides — 0.3–0.9% per bet, as many as you want per day.
- **Churning**: the same, perfectly balanced to 0% — you do it for the 1%
  rewards cards pay on sportsbook deposits.
- **The Square Score (A+ → F)**: how *recreational* each bet looks to a risk
  desk. Parlays, big stakes, game-time placement, mainstream games, paying up
  for the price — all read square. Sharp accounts get limited; square accounts
  get *bigger* bonuses. The score is why the software exists.
- **Parlay hedge**: 3 bets cover all 4 outcomes of two games (parlay + parlay +
  single) — every one of the four results is profitable.
- **Priming**: point the software at your weakest book and every hedge set gets
  an option that sends it square action while you still profit.

---

## 3. File map (what each thing in this folder is)

```
quiet-fund/
├── INFO.md                 ← you are here
├── HANDOFF.md              ← runbook for an AI to resume/finish the build
├── PLAN.md                 ← build plan (order, conventions, done-when)
├── serve.sh                ← run: app on :8888, site on :8889
├── reference/              ← extracted real ungambled.com pages (the source spec)
├── app/                    ← THE PRODUCT (dark, in-browser)
│   └── assets/js/
│       ├── odds.js         ✅ odds math (am/decimal/prob, vig, credit rule)
│       ├── stealth.js      ✅ Square Score model (A+→F)
│       ├── hedge.js        ⬜ the hedge engine (building now)
│       ├── data.js         ⬜ demo books/bonuses/lines feed
│       └── app.js          ⬜ the app UI logic
├── site/                   ← marketing site (home, guides, tools, apply)
├── content/                ← source copy for guides/blog (generated from)
└── scripts/                ← generators for site content
```

✅ = done and tested · ⬜ = in progress

---

## 4. How to run it

```bash
cd ~/Desktop/quiet-fund
bash serve.sh
# App  → http://localhost:8888/
# Site → http://localhost:8889/
```

No install, no npm, no build step — it is static HTML + vanilla JS by design.

---

## 5. Build status (as of 2026-12-01)

- [x] Odds engine, Square Score engine, full source spec captured, handoff docs
- [ ] Hedge engine (all bonus types, floor/EV solver, arb/middle/churn, parlay)
- [ ] Demo data feed + persistence
- [ ] App UI (Hedges / My Bets / Sportsbooks / Bankroll / Settings)
- [ ] Marketing site (home, 22-part guide, 2 interactive tools, apply, syndicate)

> **Real vs. demo:** the math is the real product logic. The odds *feed* is
> sample data until a live market-data backend is attached; everything else
> (sizing, hedging, grading) runs on real calculations in your browser.
