# Agent Guide - Quiet Fund Hedge Dashboard

## Purpose
This repository contains a sports betting hedge finder tool. Agents can use this to:
1. Find arbitrage opportunities
2. Calculate hedge bets
3. Display step-by-step betting instructions

## For New Agents

### Understanding the Code
1. **Read AGENTS.md first** - Contains quick start and key files
2. **Check QUICKSTART.md** - For common tasks
3. **Review app/assets/js/hedge.js** - Core calculation engine
4. **Check app/assets/js/data.js** - Sample data structure

### Common Tasks

#### Adding a New Bonus
```javascript
// In app/assets/js/data.js
const DEFAULT_BONUSES = [
  // ... existing bonuses
  {
    bookId: 'fanduel',
    type: 'free_bet',
    credit: 100,
    expiry: '2026-12-31',
    minOdds: 1.5,
  },
];
```

#### Adding a New Market
```javascript
// In app/assets/js/data.js
const SAMPLE_FEED = [
  // ... existing markets
  {
    id: 'm9',
    name: ' Lakers vs Celtics',
    league: 'NBA',
    start: '2026-12-15T19:00:00-05:00',
    lines: {
      draftkings: { A: -110, B: -110 },
      fanduel: { A: -105, B: -115 },
    },
  },
];
```

#### Running Tests
```bash
cd /Users/alextorres/Desktop/quiet-fund
node tests/hedge.test.js
```

## Data Structure

### Market
```javascript
{
  id: 'm1',
  name: 'Michigan vs Ohio State',
  league: 'NCAAF',
  start: '2026-12-09T19:00:00-05:00',
  lines: {
    draftkings: { A: -140, B: +120 },
    fanduel: { A: -130, B: +110 },
  },
  spreads: { draftkings: -2.5, fanduel: -2.0 },
}
```

### Bonus
```javascript
{
  bookId: 'draftkings',
  type: 'free_bet', // or 'no_sweat', 'bet_and_get'
  credit: 50,
  expiry: '2026-12-31',
  minOdds: 1.5,
}
```

## API Functions

### Hedge.evaluate(opp, size, ctx)
Returns hedge evaluation:
- `ev`: Expected value
- `cash`: Total cash needed
- `legs`: Array of bet legs with stakes and payouts
- `floor`: Minimum guaranteed outcome
- `roi`: Return on investment

### Hedge.findOpportunities(bonuses, markets, ctx)
Returns array of opportunities sorted by EV.

## Best Practices
1. Always test changes with `node tests/hedge.test.js`
2. Keep sample data realistic
3. Update expiry dates for bonuses
4. Use American odds format (+/-) in data
5. Document any new features in AGENTS.md

## Deployment
- Local: `bash serve.sh`
- GitHub: https://github.com/sauls007/Bet-Trading
- Note: GitHub Pages requires Pro subscription
