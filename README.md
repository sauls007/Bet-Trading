# Quiet Fund — Sports Bonus Hedge Dashboard

[![GitHub](https://img.sh007/Bet-Trading)](https://github.com/sauls007/Bet-Trading)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A turnkey hedge fund software for sportsbook bonus arbitrage. Find guaranteed profit opportunities by hedging bonuses across multiple sportsbooks.

## 🎯 What This Does

This tool scans sportsbook bonuses and odds to find **arbitrage opportunities** where you can:
- Place bets across different sportsbooks
- Hedge every bonus to guarantee profit
- Keep the value regardless of who wins

**Legal** in regulated U.S. states and Ontario. 21+ / 19+.

If it stops being fun: call or text 1-800-GAMBLER (U.S.) or ConnexOntario 1-866-531-2600.

## 🚀 Quick Start

### Run Locally
```bash
cd ~/Desktop/quiet-fund
bash serve.sh
```

**Ports:**
- App (Dashboard): http://localhost:8888/
- Site (Marketing): http://localhost:8889/

### Access from Network
Your IP: `http://172.20.4.91:8888/index.html`
(Only works on same WiFi network)

## ✨ Features

- **🏆 Best Trades Section** - Shows top 3 opportunities by Expected Value (EV)
- **📊 Step-by-Step Instructions** - Clear bet instructions for each opportunity
- **💰 Cash Needed Labels** - Shows exactly how much you need to bet
- **🔄 Auto-Refresh** - Updates every 30 seconds with countdown timer
- **🎯 MAKE MONEY ONLY Filter** - Shows only profitable trades
- **📈 EV Calculation** - Expected value and ROI for each hedge
- **🎲 Multiple Bonus Types** - Free bets, no-sweat, bet-and-get, profit boosts

## 📁 Project Structure

```
quiet-fund/
├── app/                      # Main dashboard application
│   ├── index.html           # Dashboard entry point
│   ├── dashboard.html       # Full hedge dashboard
│   └── assets/
│       ├── js/
│       │   ├── app.js       # Main UI controller
│       │   ├── hedge.js     # Hedge calculation engine
│       │   ├── data.js      # Sample markets and bonuses
│       │   ├── odds.js      # Odds conversion utilities
│       │   └── stealth.js   # Account stealth scoring
│       └── css/
│           └── app.css      # Styling
├── site/                     # Marketing website
│   ├── index.html
│   ├── blog/
│   ├── guide/
│   └── tools/
├── reference/                # Reference documentation
├── scripts/                  # Build and utility scripts
├── tests/                    # Test suite
├── AGENTS.md                 # Quick reference for agents
├── QUICKSTART.md             # Step-by-step guide
├── AGENT_GUIDE.md            # Detailed agent documentation
└── README.md                 # This file
```

## 🛠️ How It Works

### 1. Data Sources
- **Markets**: Sports events with odds from multiple books (DraftKings, FanDuel, BetMGM, etc.)
- **Bonuses**: Sportsbook promotions (free bets, no-sweat bets, bet-and-get, profit boosts)

### 2. Opportunity Detection
The engine finds opportunities by:
1. Scanning all bonus + market combinations
2. Calculating hedge bets to lock in profit
3. Sorting by Expected Value (EV)
4. Filtering for positive EV trades

### 3. Bet Execution
For each opportunity:
- **Step 1**: Place qualifier bet at bonus book (often using bonus credit)
- **Step 2**: Place hedge bet at opposing book (cash bet)
- **Result**: Guaranteed profit regardless of outcome

## 📊 Example Opportunity

```
Market: Chiefs vs Bills
EV: +$20.90
Cash Needed: $22.58

Step 1: Hard Rock - Team A -115 (free bet)
Step 2: BetMGM - Hedge -108 ($22.58 cash)

Guaranteed Profit: +$20.90
ROI: 92.6%
```

## 🔧 Configuration

### Adding Bonuses
Use the Settings tab in the dashboard, or edit `app/assets/js/data.js`:

```javascript
const DEFAULT_BONUSES = [
  {
    bookId: 'draftkings',
    type: 'free_bet',
    credit: 50,
    expiry: '2026-12-31',
    minOdds: 1.5,
  },
];
```

### Adding Markets
Edit `app/assets/js/data.js` → `SAMPLE_FEED` array:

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

### Bankroll Settings
Default: $10,000 total
- DraftKings: $5,000
- FanDuel: $2,000
- BetMGM: $2,000
- Reserve: $1,000

Adjust in Settings > Bankroll.

## 🧪 Testing

```bash
cd /Users/alextorres/Desktop/quiet-fund
node tests/hedge.test.js
```

## 📚 Documentation

- **AGENTS.md** - Quick reference for working with the codebase
- **QUICKSTART.md** - Step-by-step guide for common tasks
- **AGENT_GUIDE.md** - Detailed guide for agents
- **reference/** - Strategy guides and documentation

## 🌐 Deployment

### Local (Recommended)
```bash
bash serve.sh
```

### GitHub
Repository: https://github.com/sauls007/Bet-Trading

**Note:** GitHub Pages requires Pro subscription. Use local deployment.

### Other Options
- **Netlify**: Drag-and-drop deploy (free)
- **Vercel**: Connect to GitHub (free)
- **Surge.sh**: Command-line deploy (free)

## 🤝 For Other Agents/LLEs

This repository is designed to be agent-friendly:

1. **Clone and run**:
   ```bash
   git clone https://github.com/sauls007/Bet-Trading.git
   cd Bet-Trading
   bash serve.sh
   ```

2. **Read the docs**:
   - Start with `AGENTS.md`
   - Check `QUICKSTART.md` for common tasks
   - Read `AGENT_GUIDE.md` for detailed understanding

3. **Modify data**:
   - Edit `app/assets/js/data.js` for markets and bonuses
   - Changes reflect immediately on refresh

4. **Test changes**:
   - Run `node tests/hedge.test.js`
   - Check browser console for errors

## 📄 License

MIT License - feel free to use, modify, and distribute.

## 🙏 Credits

Inspired by ungambled.com - a working clone with enhanced dashboard and agent-friendly documentation.

## 📞 Support

- GitHub Issues: https://github.com/sauls007/Bet-Trading/issues
- Responsible Gambling: 1-800-GAMBLER (U.S.) or 1-866-531-2600 (Ontario)

---

**Built with ❤️ for sharp bettors who want to look square.**
