# Quiet Fund - Hedge Dashboard

## Overview
This is a sports bonus hedge finding tool that helps users find arbitrage opportunities across sportsbooks.

## Quick Start
```bash
cd /Users/alextorres/Desktop/quiet-fund
bash serve.sh
```
- App: http://localhost:8888/ (hedge dashboard)
- Site: http://localhost:8889/ (marketing site)

## Key Files
- `app/index.html` - Main dashboard HTML
- `app/assets/js/app.js` - Main application logic
- `app/assets/js/hedge.js` - Hedge calculation engine
- `app/assets/js/data.js` - Sample data and bonuses
- `app/assets/css/app.css` - Styling

## Features
- Best Trades section (top 3 by EV)
- Step-by-step bet instructions
- Auto-refresh every 30 seconds
- MAKE MONEY ONLY filter
- Cash Needed labels for clarity

## For Agents
- Use `bash serve.sh` to start the local server
- The dashboard runs on port 8888
- Data is in `app/assets/js/data.js` (SAMPLE_FEED array)
- Bonuses are configured in `getSavedBonuses()` function
- To add new markets, edit the SAMPLE_FEED array in data.js
- To add new bonuses, use the Settings tab in the UI or edit DEFAULT_BONUSES

## Testing
```bash
cd /Users/alextorres/Desktop/quiet-fund
node tests/hedge.test.js
```

## GitHub
- Repository: https://github.com/sauls007/Bet-Trading
- GitHub Pages: Not available on free tier (requires Pro subscription)
- Use local deployment for now
