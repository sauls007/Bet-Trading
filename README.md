# Quiet Fund

Turnkey hedge fund software for sportsbook bonus arbitrage. A working clone of ungambled.com.

## What This Is

You place ordinary-looking (square) bets across your sportsbook accounts, and the math hedges every bonus so you keep the value no matter who wins. Legal only in regulated U.S. states and Ontario. 21+ / 19+.

If it stops being fun: call or text 1-800-GAMBLER (U.S.) or ConnexOntario 1-866-531-2600.

## What You Need

1. **Unopened sportsbook accounts** in your state — free. Each new account pays a signup bonus. One full set ≈ $1,500–$3,000 of free credit.
2. **$10,000 bankroll** — split: DraftKings $5,000 · FanDuel $2,000 · BetMGM $2,000 · $1,000 reserve. Never deposit exactly the minimum.
3. **This tooling** — free (this build).

## Quick Start

```bash
cd ~/Desktop/quiet-fund
bash serve.sh
```

→ App: http://localhost:8888/  
→ Site: http://localhost:8889/

No npm, no build step. Static HTML + vanilla JS.

## Run Tests

```bash
cd ~/Desktop/quiet-fund
node tests/hedge.test.js
```

## Architecture

```
quiet-fund/
├── app/
│   ├── index.html              # Main app UI
│   └── assets/
│       ├── css/app.css         # App styles
│       └── js/
│           ├── odds.js         # Odds math (am/dec/prob, vig, kelly)
│           ├── stealth.js      # Square Score model (A+..F)
│           ├── hedge.js        # Hedge engine (all bonus types, arb, parlay)
│           └── data.js         # Demo data + localStorage persistence
│           └── app.js          # UI controller
├── site/                       # Marketing site (index, guides, tools, blog)
├── tests/hedge.test.js         # 24-node test suite
├── scripts/
│   ├── gen_guides.mjs          # Generates 22-part guide
│   └── gen_blog.mjs            # Generates blog articles
├── reference/                  # Extracted ungambled.com source material
├── serve.sh                    # Start both servers
├── INFO.md                     # What this is and what you need
├── PLAN.md                     # Build plan
└── HANDOFF.md                  # AI handoff/runbook
```

## What's Real vs Demo

- **Odds feed** = realistic sample data. A live backend would replace `DemoData.getFeed()`.
- **No real bet-slip integration** — "Launch Slip" copies JSON to clipboard and deep-links to the book's site.
- **All math is real** — matches the reference product's published examples.
- **localStorage** persists your bonuses, bets, and bankroll between sessions.

## Bonus Types Supported

- Free Bet (credit)
- No-Sweat (refund if loses)
- Bet-and-Get
- Qualify Bets (bet $X get $Y)
- Deposit Bonus
- Profit Boost
- Early Payout (approximated as free bet)

## Strategies

- Bonus hedging (free bet, no-sweat, bet-and-get, profit boost)
- Arbitrage scanning (1/d1 + 1/d2 < 1)
- Middle detection (spread line gaps)
- Churning (balanced arb, rewards card profit)
- Parlay hedging (3 bets, 4 outcomes, all profitable)
- Account Stealth (Square Score A+..F)

## Hard Rules

- No frameworks, no build step, no npm.
- All JS files are UMD (works in browser and Node).
- Every dollar figure comes from the engine, never hardcoded.
- Responsible-gambling footer on every page.

---

Built as a turnkey clone of ungambled.com. All reference material in `reference/`.
