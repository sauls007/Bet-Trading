import fs from 'fs';
import path from 'path';

const OUT = path.join(import.meta.dirname, '..', 'site', 'blog');
fs.mkdirSync(OUT, { recursive: true });

const ARTICLES = [
  { cat:'Hedging', title:'How to Calculate a Hedge Bet', slug:'how-to-calculate-hedge-bet',
    excerpt:'The math behind every sportsbook bonus hedge, from free bets to no-sweat bets.',
    body:'Every hedge bet comes down to one equation: the payout on both outcomes must be equal.\n\nFor a free bet (credit) of C at decimal odds dF, hedged with cash stake sH at decimal odds dH:\n\n  sH = C × (dF − 1) / dH\n\nThe locked cash is: C × (dF − 1) − sH × (dH − 1).\n\nLower locked = better conversion. The engine ranks all markets by locked cash and surfaces the best opportunities first.' },
  { cat:'Hedging', title:'Expected Value of a Hedge', slug:'expected-value-hedge',
    excerpt:'Why EV matters more than floor profit — and when to choose one over the other.',
    body:'Every hedge has two numbers: EV (expected value) and floor (guaranteed minimum). EV weights each outcome by its probability. Floor is the worse of the two outcomes.\n\nHighest-EV picks maximize long-term profit. Highest-floor picks eliminate variance. Both are valid — it depends on whether you want to root or not.' },
  { cat:'Bonuses', title:'What Is Bonus Hedging? The Complete Guide', slug:'what-is-bonus-hedging',
    excerpt:'From signup bonuses to profit boosts: every bonus type and how it hedges.',
    body:'Bonus hedging converts sportsbook credits into riskless cash. The five main types:\n\n1. Free Bet: credit where you keep winnings only. Hedge opposite side with cash.\n2. No-Sweat: refund as credit if your bet loses. Hedge the qualifier.\n3. Bet-and-Get: get a credit after placing a cash bet. Win or lose — both work.\n4. Profit Boost: augmented odds. Hedge the boosted side.\n5. Deposit Bonus: match on deposit. Treated like a free bet.' },
  { cat:'Stealth', title:'How Sportsbooks Decide to Limit You', slug:'how-sportsbooks-limit',
    excerpt:'The risk desk playbook: what patterns trigger limits and how to avoid them.',
    body:'Sportsbooks limit accounts that read sharp. The five signals they watch for:\n\n1. Always taking the best price (price sensitivity)\n2. Betting opposite sides across books (arbitrage pattern)\n3. Small, nervous stakes (professional sizing)\n4. Placing bets at game time (insider knowledge signal)\n5. Betting off-mainline markets (prop bet specialist)\n\nThe Square Score grades each bet on these exact signals.' },
  { cat:'Tools', title:'Understanding Overround and Vig', slug:'understanding-overround-vig',
    excerpt:'The bookmaker edge, how to measure it, and when it works in your favor.',
    body:'Overround is the sum of implied probabilities across all outcomes of a market. For a fair coin flip at even money, each side is 50% — overround = 100%. Books price in a margin, so overround is typically 105–115%.\n\nArbitrage exists when overround < 100% — when two books disagree enough that the sum of the best implied probabilities is less than 1. The engine scans for these moments.' },
  { cat:'Business', title:'Scaling a Bonus Arbitrage Operation', slug:'scaling-bonus-arbitrage',
    excerpt:'From one account to five: the math of scaling without getting limited.',
    body:'The ceiling of a single operation is the number of active bonuses you can hold. More accounts = more bonus inventory = more hedges per day.\n\nBut each additional account adds complexity: more logins, more bet slips, more tracking. The Business plan solves this with a shared dashboard and synchronized bonus farming.' },
  { cat:'Bankroll', title:'How Much Bankroll Do You Really Need?', slug:'how-much-bankroll',
    excerpt:'The minimum to start, the comfortable number, and what happens in between.',
    body:'Minimum: $5,000 across 3 books. Comfortable: $10,000 across 5 books. Ideal: $15,000+ with a $3,000 reserve.\n\nNever deposit exactly the minimum — that reads like a bonus hunter and triggers scrutiny. Round up 10–20% on every book.' },
  { cat:'Hedging', title:'Parlay Hedging: The Stealthiest Strategy', slug:'parlay-hedging-strategy',
    excerpt:'Three bets cover four outcomes. Every result is profitable. Square Score A+.',
    body:'Parlay hedging is the most stealthy hedge type. Three bets — two parlays and a single — cover all four outcomes of two games.\n\nP1 (credit): A1 & A2 at Book 1\nP2 (cash): B1 & A2 at Book 2\nS (cash): B2 at Book 3\n\nThe stakes solve so every outcome pays the same. Parlays read maximally recreational, so the Square Score is typically A+.' },
];

const catColors = { 'Hedging':'#4a9eff', 'Bonuses':'#22c55e', 'Stealth':'#eab308', 'Tools':'#84cc16', 'Business':'#f97316', 'Bankroll':'#a855f7' };

const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Blog — Quiet Fund</title>
  <link rel="stylesheet" href="../assets/css/site.css">
</head>
<body>
  <header class="site-header">
    <div class="site">
      <div class="logo">QUIET <span>FUND</span></div>
      <nav class="header-nav">
        <a href="../index.html">Home</a>
        <a href="../how-it-works.html">How It Works</a>
      </nav>
    </div>
  </header>
  <div class="container">
    <div class="site">
      <div class="section-label">// blog</div>
      <h1 class="section-title">Articles</h1>
      <div class="blog-grid">
${ARTICLES.map(a => `        <div class="blog-card">
          <div class="cat" style="color:${catColors[a.cat]||'#4a9eff'}">${a.cat}</div>
          <h3><a href="${a.slug}.html">${a.title}</a></h3>
          <p>${a.excerpt}</p>
        </div>`).join('\n')}
      </div>
    </div>
  </div>
  <footer class="site-footer">
    <div class="site"><p>© 2026 Quiet Fund Inc. 21+ / 19+.</p>
    <p class="gambling">If betting stops being fun, call or text 1-800-GAMBLER (U.S.) or ConnexOntario 1-866-531-2600.</p></div>
  </footer>
</body>
</html>`;
fs.writeFileSync(path.join(OUT, 'index.html'), indexHtml, 'utf8');

for (const article of ARTICLES) {
  const bodyP = article.body.split('\n').map(p => `<p>${p}</p>`).join('\n');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${article.title} — Quiet Fund Blog</title>
  <link rel="stylesheet" href="../assets/css/site.css">
</head>
<body>
  <header class="site-header">
    <div class="site">
      <div class="logo">QUIET <span>FUND</span></div>
      <nav class="header-nav">
        <a href="../index.html">Home</a>
        <a href="../blog/">Blog</a>
      </nav>
    </div>
  </header>
  <div class="container">
    <div class="site" style="max-width:700px;">
      <div class="article">
        <div class="article-header">
          <div class="section-label" style="color:${catColors[article.cat]||'#4a9eff'}">${article.cat}</div>
          <h1>${article.title}</h1>
          <div class="article-meta">Quiet Fund · Blog</div>
        </div>
        <div class="article-body">${bodyP}</div>
        <div class="article-nav">
          <a href="../blog/">← All Articles</a>
          <span></span>
        </div>
      </div>
    </div>
  </div>
  <footer class="site-footer">
    <div class="site"><p>© 2026 Quiet Fund Inc. 21+ / 19+.</p>
    <p class="gambling">If betting stops being fun, call or text 1-800-GAMBLER (U.S.) or ConnexOntario 1-866-531-2600.</p></div>
  </footer>
</body>
</html>`;
  fs.writeFileSync(path.join(OUT, article.slug + '.html'), html, 'utf8');
}
console.log('Generated blog: index +', ARTICLES.length, 'articles');
