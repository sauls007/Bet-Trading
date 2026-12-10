# Quick Start Guide

## Running Locally
```bash
cd /Users/alextorres/Desktop/quiet-fund
bash serve.sh
```

Open http://localhost:8888/index.html in your browser

## Adding New Bonuses
1. Open the app in browser
2. Go to Settings tab
3. Fill in bonus details (book, type, amount)
4. Click "Add Bonus"
5. Bonuses are saved to localStorage

Or edit `app/assets/js/data.js`:
```javascript
const DEFAULT_BONUSES = [
  {
    bookId: 'draftkings',
    type: 'free_bet',
    credit: 50,
    expiry: '2026-12-31',
    minOdds: 1.5,
  },
  // Add more bonuses here
];
```

## Adding New Markets
Edit `app/assets/js/data.js` and add to SAMPLE_FEED:
```javascript
{
  id: 'm9',
  name: 'Team A vs Team B',
  league: 'NBA',
  start: '2026-12-15T19:00:00-05:00',
  lines: {
    draftkings: { A: -110, B: -110 },
    fanduel: { A: -105, B: -115 },
  },
},
```

## Configuration
- Bankroll: Default $10,000 (Settings > Bankroll)
- Auto-refresh: 30 seconds
- Max positions: 10

## Troubleshooting
- If no opportunities show: Add bonuses in Settings
- If odds seem wrong: Update SAMPLE_FEED in data.js
- Console errors: Check browser dev tools (F12)
