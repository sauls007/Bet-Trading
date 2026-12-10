import fs from 'fs';
import path from 'path';

const OUT = path.join(import.meta.dirname, '..', 'site', 'guide');
fs.mkdirSync(OUT, { recursive: true });

const PARTS = [
  { n:1, title:'Products', slug:'products',
    body:'Quiet Fund ships as three options — App, App+Consulting, Business — all by application. The App finds and sizes hedges for every bonus you hold. Consulting adds 8 weeks of personal coaching. Business adds partner accounts and a shared dashboard.\n\nAll three include the full engine: free-bet deployments, no-sweat hedges, bet-and-get math, profit boosts, arbitrage scanning, parlay hedging, Square Score grading, and CLV tracking. The difference is coaching and scale.' },
  { n:2, title:'Onboarding', slug:'onboarding',
    body:'After you apply and are accepted, you receive a one-time invoice. Payment by ACH or wire. Within 2 business days your account is active and you log in to the app.\n\nYour first task is to add your sportsbook accounts and bonuses in Settings. The demo data shows what typical new-account offers look like — replace with your real terms. Then go to the Hedges tab and review the first opportunity.' },
  { n:3, title:'Brand-New Account', slug:'brand-new-account',
    body:'A brand-new sportsbook account is your most valuable asset. The signup bonus alone is often worth $150–$1,500 depending on the book. The first bet at each book must use the bonus — that is the rule.\n\nThis means your first hedge set typically involves two books simultaneously: one bonus credit and one cash hedge. The engine finds the pair that maximizes your locked profit.' },
  { n:4, title:'First Two Signups', slug:'first-two-signups',
    body:'The canonical first hedge uses DraftKings and FanDuel. Both offer bet-$5-get-bonus bets. You place $5 at each book, apply the bonus, and the engine solves the hedge stakes.\n\nDraftKings typically offers $150 in bonus bets on a $5 bet. FanDuel offers $250. The engine finds the best market pair — usually a total (over/under) where the books have slightly different lines — and sizes the stakes so both outcomes pay the same.' },
  { n:5, title:'Your First Hedge', slug:'your-first-hedge',
    body:'Your first hedge screen shows: expected value at the top, the two bets in the middle, possible outcomes below, and the Place Bets button.\n\nClick Place Bets to see the exact stake and odds for each sportsbook. The launch button pre-fills the bet slip. Check the odds match before placing. Apply your bonus. Save the bet when both are placed.' },
  { n:6, title:'Your First Hedge Pro', slug:'your-first-hedge-pro',
    body:'The pro version uses a three-book setup: a parlay credit at one book, a parlay cash hedge at a second, and a single cash hedge at a third. This covers all four outcomes of two games with three bets.\n\nThe math: P1 (credit) on A1&A2, P2 (cash) on B1&A2, S (cash) on B2. The stakes solve so all four outcomes are profitable. The Square Score is typically A+ because parlays read very recreational.' },
  { n:7, title:'Open Bets', slug:'open-bets',
    body:'Once you save a hedge, it appears in My Bets as open. The screen shows your EV, the two outcomes, and which side to root for (if any).\n\nWhen the game settles, mark the bet as won or lost. The P&L updates. Open bets with negative EV are flagged — review whether the market moved against you or whether the hedge was mis-priced.' },
  { n:8, title:'Bankroll', slug:'bankroll',
    body:'The standard split: DraftKings $5,000 · FanDuel $2,000 · BetMGM $2,000 · $1,000 reserve. Never deposit exactly the minimum — that is a red flag. Round up: $5,500 at DK, $2,200 at FD.\n\nYour bankroll determines the maximum stake the engine will suggest. The Square Score engine also considers stake size — $100+ reads square, <$10 reads nervous.' },
  { n:9, title:'Sportsbook Page', slug:'sportsbook-page',
    body:'The Sportsbooks tab shows all your books with current balances and a Target this sportsbook toggle. Targeted books receive hedge action; untargeted books are ignored.\n\nYou can also edit balances here if you deposit or withdraw. Changes propagate to the hedge engine immediately.' },
  { n:10, title:'Opt-In Bonuses', slug:'opt-in-bonuses',
    body:'Some bonuses require you to opt in before placing your bet — usually in the promotions section of the sportsbook app. If you place the bet without opting in, you forfeit the bonus.\n\nThe Quiet Fund Settings page lists your bonuses. Mark each as opted-in once you have. The engine only considers opted-in bonuses.' },
  { n:11, title:'Arbitrage', slug:'arbitrage',
    body:'Arbitrage requires no bonus. When two books disagree on a line, bet both sides and lock a profit. Typical ROI: 0.3–0.9% per bet.\n\nThe engine scans every market in the feed for arb opportunities. They appear in the Hedges tab alongside bonus hedges, tagged ARBITRAGE. Arb bets have no Square Score concern — they look like normal opposite-side betting.' },
  { n:12, title:'Churning', slug:'churning',
    body:'Churning is a balanced bet with 0% ROI — you neither win nor lose on the bet itself. The profit comes from the rewards card cashback on your sportsbook deposit, typically 1%.\n\nA $1,000 churning bet on a rewards card earns $10 risk-free. Do this every time you deposit, and the rewards add up fast.' },
  { n:13, title:'Middles', slug:'middles',
    body:'A middle occurs when two books have spread lines that create a profitable range between them. Example: Book A has Team X -8.5, Book B has Team X +9.5. If Team X wins by exactly 9, both bets win.\n\nThe engine flags middles when the line gap is large enough. Middling is lower-frequency than arb but can yield 5–15% ROI when it hits.' },
  { n:14, title:'Add Your Own Bonus', slug:'add-your-own-bonus',
    body:'Sportsbook offers change constantly. The demo data shows typical new-account bonuses, but your real offers may differ. Use Settings to add your actual terms: book, type, amount, minimum odds.\n\nSupported types: Free Bet (credit), No-Sweat (refund if loses), Bet-and-Get, Qualify Bets (bet $X get $Y), Deposit Bonus, Profit Boost.' },
  { n:15, title:'CLV Strategy', slug:'clv-strategy',
    body:'CLV = Closing Line Value. It measures how much better your odds were compared to the closing line. Positive CLV means you got a better price than the market — the hallmark of a sharp bettor.\n\nThe engine tracks CLV for every saved bet. Over time, your average CLV tells you whether your hedge selections are improving or deteriorating.' },
  { n:16, title:'CLV', slug:'clv',
    body:'To calculate CLV: record the American odds at bet placement, record the closing American odds, convert both to decimal, compare. CLV = (decYouGot - decClosing) / decClosing.\n\nA CLV of +5% means you got odds 5% better than closing. Sustained positive CLV is the strongest signal that your strategy is sound.' },
  { n:17, title:'Bonus Farming', slug:'bonus-farming',
    body:'Bonus farming is the practice of cycling through sportsbook accounts, using bonuses, and closing accounts when they get limited. A well-run operation maintains 10–20 active accounts across all major books.\n\nThe Quiet Fund engine prioritizes bonuses by locked-in profit. The highest-locked opportunities are always at the top of the feed.' },
  { n:18, title:'Parlay Hedging', slug:'parlay-hedging',
    body:'Parlay hedging uses 3 bets to cover all 4 outcomes of 2 games. Parlay 1 (credit) on A1&A2, Parlay 2 (cash) on B1&A2, Single (cash) on B2.\n\nAll four outcomes are profitable. The Square Score is A+ because parlays read maximally recreational. This is the most stealthy hedge type available.' },
  { n:19, title:'Sportsbook Priming', slug:'sportsbook-priming',
    body:'Priming means directing square-looking action to your weakest book to keep it open longer. The engine can add a priming option to every hedge set: a small standalone bet at your weakest book on a mainstream market.\n\nThis costs a few dollars in EV but can extend the life of a book by months. The tradeoff is built into the engine ranking.' },
  { n:20, title:'Square Score', slug:'square-score',
    body:'The Square Score grades each hedge set A+ through F based on how recreational it looks to a risk desk. Factors: parlay-ness (0–2), stake size (0–2), price choice (0–2), timing (0–3), mainstream (0–3).\n\nA+ means the bet looks like a casual bettors. F means it reads sharp and may trigger limits. The set grade uses the worst book score — one conspicuous book drags the whole set down.' },
  { n:21, title:'Install the App', slug:'install-the-app',
    body:'Quiet Fund runs in any browser. No install, no framework, no build step.\n\n1. Open serve.sh from the project folder. 2. Navigate to http://localhost:8888/. 3. Add the page to your browser home screen for app-like access. The app runs entirely client-side — no server, no data leaves your machine.' },
  { n:22, title:'Partners', slug:'partners',
    body:'The Business plan supports up to 4 partner accounts. Each partner gets their own login, their own bonus catalog, and access to the shared odds feed.\n\nPartners are ideal for friends or associates who want to run their own operation alongside yours. The shared dashboard shows all accounts in one view. You control which partners can see which data.' },
];

for (const part of PARTS) {
  const prev = PARTS[part.n - 2];
  const next = PARTS[part.n];
  const allPartsNav = PARTS.map(p =>
    `<a href="${p.slug}.html" style="color:${p.n===part.n?'#4a9eff':'#666'};">${p.n} // ${p.title}</a>`
  ).join('\n');
  const bodyP = part.body.split('\n').map(p => `<p>${p}</p>`).join('\n');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Part ${part.n} — ${part.title} — Quiet Fund</title>
  <link rel="stylesheet" href="../assets/css/site.css">
</head>
<body>
  <header class="site-header">
    <div class="site">
      <div class="logo">QUIET <span>FUND</span></div>
      <nav class="header-nav">
        <a href="../index.html">Home</a>
        <a href="../index.html">Guide</a>
      </nav>
    </div>
  </header>
  <div class="container">
    <div class="site" style="max-width:700px;">
      <div class="article">
        <div class="article-header">
          <div class="section-label">Guide · Part ${part.n} of ${PARTS.length}</div>
          <h1>${part.title}</h1>
          <div class="article-meta">Written by Quiet Fund</div>
        </div>
        <div class="article-body">${bodyP}</div>
        <div class="article-nav">
          ${prev ? '<a href="'+prev.slug+'.html">← '+prev.n+' // '+prev.title+'</a>' : '<span></span>'}
          ${next ? '<a href="'+next.slug+'.html">'+next.n+' // '+next.title+' →</a>' : '<span></span>'}
        </div>
      </div>
      <div style="padding:24px 0;border-top:1px solid #2a2a2a;">
        <div class="section-label">All Parts</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:8px;font-size:11px;">
${allPartsNav}
        </div>
      </div>
    </div>
  </div>
  <footer class="site-footer">
    <div class="site">
      <p>© 2026 Quiet Fund Inc. 21+ / 19+.</p>
      <p class="gambling">If betting stops being fun, call or text 1-800-GAMBLER (U.S.) or ConnexOntario 1-866-531-2600.</p>
    </div>
  </footer>
</body>
</html>`;
  fs.writeFileSync(path.join(OUT, part.slug + '.html'), html, 'utf8');
}
console.log('Generated', PARTS.length, 'guide parts in', OUT);
