// Quiet Fund - App UI Controller
(function() {
  'use strict';

  // ---- state ----
  let currentOpp = null;
  let currentScale = 1;
  let hedgePage = 0;
  const PAGE_SIZE = 10;
  let allOpps = [];
  let hedgeBalances = {};

  // ---- tabs ----
  document.querySelectorAll('.nav button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav button').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('panel-' + btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'books') renderBooks();
      if (btn.dataset.tab === 'bankroll') renderBankroll();
      if (btn.dataset.tab === 'settings') renderSettings();
      if (btn.dataset.tab === 'bets') renderBets();
    });
  });

  // ---- feed time ----
  function updateFeedTime() {
    const now = new Date();
    document.getElementById('feedTime').textContent =
      now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'America/New_York' }) + ' ET';
  }
  updateFeedTime();
  setInterval(updateFeedTime, 30000);

  // ---- card HTML factory ----
  function makeCardHTML(opp, idx, scale, balances) {
    const evResult = Hedge.evaluate(opp, scale, { balances, bankroll: 10000 });
    const isArb = opp.type === 'arb';
    const isParlay = opp.type === 'parlay';
    const typeLabel = isArb ? 'ARBITRAGE' : isParlay ? 'PARLAY HEDGE' : (opp.type || 'HEDGE').toUpperCase();
    const evVal = evResult.ev.toFixed(2);
    const floorVal = evResult.floor.toFixed(2);
    const grade = evResult.stealth.grade;
    const gradeClass = 'grade-' + grade.replace('+', 'plus');

    // Build DraftKings bet summary
    // Build DraftKings bet summary
    const dkLeg = evResult.legs && evResult.legs.find(l => l.bookId === 'draftkings');
    const dkOdds = dkLeg ? Odds.decToAm(dkLeg.dec) : 0;
    const dkOddsStr = dkLeg ? (dkOdds > 0 ? '+' : '') + dkOdds : '';
    const dkIsBonus = dkLeg ? !!dkLeg.bonusToApply : false;
    const dkCashNote = dkIsBonus ? 'Use your bonus credit - $0 cash' : (dkLeg ? 'Cash needed: $' + dkLeg.stake.toFixed(2) : 'N/A');
    
    const hedgeLeg = evResult.legs && evResult.legs.find(l => l.bookId !== 'draftkings');
    const hedgeBook = (DemoData.getBooks()[hedgeLeg?.bookId] || {}).name || hedgeLeg?.bookId || '';
    const hedgeOdds = hedgeLeg ? Odds.decToAm(hedgeLeg.dec) : 0;
    const hedgeOddsStr = hedgeLeg ? (hedgeOdds > 0 ? '+' : '') + hedgeOdds : '';

    
    const primaryLeg = evResult.legs && evResult.legs[0];
    const hedgeLeg2 = evResult.legs && evResult.legs.find(l => l !== primaryLeg);
    const primaryBook = DemoData.getBooks()[primaryLeg && primaryLeg.bookId] && DemoData.getBooks()[primaryLeg.bookId].name || primaryLeg && primaryLeg.bookId || '';
    const primaryOdds = primaryLeg ? Odds.decToAm(primaryLeg.dec) : 0;
    const primaryOddsStr = primaryLeg ? (primaryOdds > 0 ? '+' : '') + primaryOdds : '';
    const primaryIsBonus = primaryLeg && primaryLeg.bonusToApply;
    const hedgeBook2 = DemoData.getBooks()[hedgeLeg2 && hedgeLeg2.bookId] && DemoData.getBooks()[hedgeLeg2.bookId].name || hedgeLeg2 && hedgeLeg2.bookId || 'Hedge Book';
    const hedgeOdds2 = hedgeLeg2 ? Odds.decToAm(hedgeLeg2.dec) : 0;
    const hedgeOddsStr2 = hedgeLeg2 ? (hedgeOdds2 > 0 ? '+' : '') + hedgeOdds2 : '';

    const dkSummaryHTML = primaryLeg ? '<div class="dk-summary">' +
        '<div class="dk-summary-title">STEP-BY-STEP: WHAT TO BET</div>' +
        '<div class="dk-step">' +
          '<div class="dk-step-header">STEP 1 - ' + primaryBook.toUpperCase() + '</div>' +
          '<div class="dk-step-detail">' +
            '<span class="dk-side">' + (primaryLeg.side === 'A' ? 'Team A' : 'Side B') + '</span> ' +
            '<span class="dk-odds">' + primaryOddsStr + '</span>' +
            (primaryIsBonus ? ' <span class="bonus-tag">' + primaryLeg.bonusToApply.replace('_', '-') + '</span>' : ' <strong>$' + primaryLeg.stake.toFixed(2) + '</strong> cash') +
          '</div>' +
          '<div class="dk-step-detail dk-payout">Pays: $' + primaryLeg.payout.toFixed(2) + '</div>' +
        '</div>' +
        (hedgeLeg2 ? '<div class="dk-step-arrow">\u2193</div>' : '') +
        (hedgeLeg2 ? '<div class="dk-step">' +
          '<div class="dk-step-header">STEP 2 - ' + hedgeBook2.toUpperCase() + '</div>' +
          '<div class="dk-step-detail">' +
            '<span class="dk-side">Hedge</span> ' +
            '<span class="dk-odds">' + hedgeOddsStr2 + '</span>' +
            ' <strong>$' + hedgeLeg2.stake.toFixed(2) + '</strong> cash' +
          '</div>' +
          '<div class="dk-step-detail dk-payout">Pays: $' + hedgeLeg2.payout.toFixed(2) + '</div>' +
        '</div>' : '') +
        '<div class="dk-result">' +
          '<span class="dk-result-label">GUARANTEED PROFIT</span>' +
          '<span class="dk-result-cash">Total Cash Needed: $' + evResult.cash.toFixed(2) + '</span>' +
          '<span class="dk-result-profit">Profit: +$' + evResult.ev.toFixed(2) + '</span>' +
        '</div>' +
        '</div>' : '';
    const legsHTML = evResult.legs.map(leg => {
      const oddsStr = Odds.decToAm(leg.dec);
      const stakeStr = '$' + leg.stake.toFixed(2);
      const payoutStr = '$' + leg.payout.toFixed(2);
      const bonusTag = leg.bonusToApply ? '<span class="bonus-tag">' + leg.bonusToApply.replace('_', '-') + '</span>' : '';
      const isDK = leg.bookId === 'draftkings';
      return '<div class="leg-card' + (isDK ? ' leg-card-dk' : '') + '">' +
        '<div class="book">' + ((DemoData.getBooks()[leg.bookId] || {}).name || leg.bookId) + (isDK ? ' <span style="color:#4a9eff;font-size:9px;">← BET HERE</span>' : '') + '</div>' +
        '<div class="odds">' + (typeof oddsStr === 'number' ? (oddsStr > 0 ? '+' : '') + oddsStr : oddsStr) + bonusTag + '</div>' +
        '<div class="stake">Stake: ' + stakeStr + '</div>' +
        '<div class="payout">Payout: ' + payoutStr + '</div>' +
        '<div class="leg-launch"><button data-book="' + leg.bookId + '" data-opp-idx="' + idx + '">Launch Slip</button></div>' +
        '</div>';
    }).join('');

    const outcomesHTML = evResult.outcomes.map(o => {
      const netClass = o.net >= 0 ? 'positive' : 'negative';
      return '<div class="outcome-row"><span>' + o.label + '</span><span class="net ' + netClass + '">' + (o.net >= 0 ? '+' : '') + '$' + o.net.toFixed(2) + '</span></div>';
    }).join('');

    const stakeOpts = Hedge.stakeOptions({ bookId: evResult.legs[0] && evResult.legs[0].bookId }, { bankroll: 10000, balances });
    const stakePills = stakeOpts.map((so, si) =>
      '<button class="stake-pill' + (si === 0 ? ' active' : '') + '" data-scale="' + (so.stake / (evResult.legs[0] && evResult.legs[0].stake || 1)) + '">' + so.label + '</button>'
    ).join('');

    const perBookHTML = Object.entries(evResult.stealth.perBook).map(([bookId, info]) => {
      const b = DemoData.getBooks()[bookId] || {};
      return '<div class="per-book-row"><span>' + (b.name || bookId) + '</span><span class="grade-badge grade-' + info.grade.replace('+','plus') + '">' + info.grade + '</span><span style="color:#888">' + info.score.toFixed(1) + '/12</span></div>';
    }).join('');

    return '<div class="hedge-card" data-idx="' + idx + '">' +
      '<div class="hedge-card-header">' +
        '<div class="hedge-card-title">' + typeLabel + ' - ' + (opp.market && opp.market.name ? opp.market.name : 'Market') + '</div>' +
        '<div class="hedge-card-meta">' +
          '<span class="ev">EV +$' + evVal + '</span>' +
          '<span class="floor">Floor $' + floorVal + '</span>' +
          '<span class="grade-badge ' + gradeClass + '">' + grade + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="hedge-card-body">' +
        dkSummaryHTML + '<div class="legs-grid">' + legsHTML + '</div>' +
        '<details class="outcomes-section"><summary>Possible Outcomes</summary>' +
        '<div style="padding:8px 0">' + outcomesHTML + '</div></details>' +
        '<div style="font-size:11px;color:#888;margin:8px 0">Stake: EV $' + evVal + ' · Floor $' + floorVal + ' · Cash Needed: $' + evResult.cash.toFixed(2) + ' · ROI ' + (evResult.roi ? (evResult.roi*100).toFixed(1)+'%' : '-') + '</div>' +
        '<div class="stake-pills" data-opp-idx="' + idx + '">' + stakePills + '</div>' +
        '<div class="per-book"><h4>Square Score by Book</h4>' + perBookHTML + '</div>' +
      '</div>' +
    '</div>';
  }

  // ---- make money filter ----
  let makeMoneyOnly = false;

  // ---- render hedges (paginated) ----
  function renderHedges() {
    const markets = DemoData.getFeed();
    const bonuses = DemoData.getSavedBonuses();
    hedgeBalances = DemoData.getBalances();
    let opps = Hedge.findOpportunities(bonuses, markets, { balances: hedgeBalances });
    
    // Filter for positive EV trades only
    if (makeMoneyOnly) {
      opps = opps.filter(opp => {
        const ev = Hedge.evaluate(opp, 1, { balances: hedgeBalances, bankroll: 10000 });
        return ev.ev > 0;
      });
    }
    allOpps = opps;
    const feed = document.getElementById('hedgeFeed');
    const empty = document.getElementById('hedgeEmpty');
    const countEl = document.getElementById('oppCount');
    const n = allOpps.length;
    countEl.textContent = n + (n === 1 ? ' opportunity' : ' opportunities');
    
    // Render best trades section
    const bestContainer = document.getElementById('bestTradesContainer');
    if (bestContainer) {
      bestContainer.innerHTML = renderBestTrades(allOpps);
    }

    if (allOpps.length === 0) {
      feed.innerHTML = '';
      empty.style.display = 'block';
      const pg = document.getElementById('hedgePagination');
      if (pg) pg.remove();
      return;
    }
    empty.style.display = 'none';

    const totalPages = Math.ceil(allOpps.length / PAGE_SIZE);
    if (hedgePage >= totalPages) hedgePage = totalPages - 1;
    if (hedgePage < 0) hedgePage = 0;

    const start = hedgePage * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, allOpps.length);
    const pageOpps = allOpps.slice(start, end);

    feed.innerHTML = pageOpps.map((opp, i) => makeCardHTML(opp, start + i, currentScale, hedgeBalances)).join('');

    // Attach listeners
    feed.querySelectorAll('.hedge-card-header').forEach(h => {
      h.addEventListener('click', () => h.parentElement.classList.toggle('open'));
    });
    feed.querySelectorAll('.stake-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const oppIdx = parseInt(pill.dataset.oppIdx || pill.closest('.stake-pills').dataset.oppIdx);
        const scale = parseFloat(pill.dataset.scale);
        pill.closest('.stake-pills').querySelectorAll('.stake-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        renderHedgeCard(oppIdx, scale);
      });
    });
    feed.querySelectorAll('[data-book]').forEach(btn => {
      btn.addEventListener('click', () => {
        const oppIdx = parseInt(btn.dataset.oppIdx);
        showPlaceBets(allOpps[oppIdx], currentScale);
      });
    });

    // Open first card
    const firstCard = feed.querySelector('.hedge-card');
    if (firstCard) firstCard.classList.add('open');

    // Pagination controls
    let pg = document.getElementById('hedgePagination');
    if (!pg) {
      pg = document.createElement('div');
      pg.id = 'hedgePagination';
      pg.className = 'pagination';
      feed.insertAdjacentElement('afterend', pg);
    }
    pg.innerHTML =
      '<button id="pgPrev" ' + (hedgePage === 0 ? 'disabled' : '') + '>Prev</button>' +
      '<span class="page-info">Page ' + (hedgePage + 1) + ' of ' + totalPages + '</span>' +
      '<button id="pgNext" ' + (hedgePage >= totalPages - 1 ? 'disabled' : '') + '>Next</button>';
    pg.querySelector('#pgPrev').addEventListener('click', () => { hedgePage--; renderHedges(); });
    pg.querySelector('#pgNext').addEventListener('click', () => { hedgePage++; renderHedges(); });
  }

  // ---- render best trades (top 3 by EV) ----
  function renderBestTrades(opps) {
    if (!opps || opps.length === 0) return '';
    
    // Evaluate all opportunities and sort by EV
    const evaluated = opps.map(opp => {
      const evResult = Hedge.evaluate(opp, 1, { balances: hedgeBalances, bankroll: 10000 });
      // Get market name from various possible structures
      let marketName = 'Market';
      if (opp.market && opp.market.name) marketName = opp.market.name;
      else if (opp.marketName) marketName = opp.marketName;
      else if (opp.name) marketName = opp.name;
      return { opp, ev: evResult.ev, marketName, evResult };
    });
    
    const sorted = evaluated.filter(e => e.ev > 0).sort((a, b) => b.ev - a.ev).slice(0, 3);
    
    if (sorted.length === 0) return '';
    
    const cards = sorted.map((item, i) => {
      const { opp, ev, marketName, evResult } = item;
      const legs = evResult.legs || [];
      const primaryLeg = legs[0];
      const hedgeLeg = legs.find(l => l && l.bookId !== (primaryLeg && primaryLeg.bookId));
      
      const books = DemoData.getBooks();
      const primaryBook = primaryLeg && books[primaryLeg.bookId] ? books[primaryLeg.bookId].name : (primaryLeg && primaryLeg.bookId || 'Book 1');
      const primaryOdds = primaryLeg ? Odds.decToAm(primaryLeg.dec) : 0;
      const primaryOddsStr = primaryLeg ? (primaryOdds > 0 ? '+' : '') + primaryOdds : '';
      const hedgeBook = hedgeLeg && books[hedgeLeg.bookId] ? books[hedgeLeg.bookId].name : (hedgeLeg ? hedgeLeg.bookId : 'Hedge');
      const hedgeOdds = hedgeLeg ? Odds.decToAm(hedgeLeg.dec) : 0;
      const hedgeOddsStr = hedgeLeg ? (hedgeOdds > 0 ? '+' : '') + hedgeOdds : '';
      
      return '<div class="best-trade-card">' +
        '<div class="best-trade-rank">#' + (i + 1) + '</div>' +
        '<div class="best-trade-info">' +
          '<div class="best-trade-market">' + marketName + '</div>' +
          '<div class="best-trade-ev">EV +$' + ev.toFixed(2) + '</div>' +
        '</div>' +
        '<div class="best-trade-steps">' +
          '<div class="best-trade-step">1. ' + primaryBook + ': ' + primaryOddsStr + '</div>' +
          '<div class="best-trade-step">2. ' + hedgeBook + ': ' + hedgeOddsStr + ' ($' + (hedgeLeg && hedgeLeg.stake ? hedgeLeg.stake.toFixed(2) : '0.00') + ')</div>' +
        '</div>' +
        '<div class="best-trade-profit">Profit: +$' + ev.toFixed(2) + ' | Cash Needed: $' + (item.evResult.cash || 0).toFixed(2) + '</div>' +
        '</div>';
    }).join('');
    
    return '<div class="best-trades-section">' +
      '<h3>🏆 BEST TRADES (Top 3 by EV)</h3>' +
      cards +
      '</div>';
  }



  // ---- re-render a single card at new scale ----
  function renderHedgeCard(oppIdx, scale) {
    if (oppIdx >= allOpps.length) return;
    currentScale = scale || 1;
    const opp = allOpps[oppIdx];
    const card = document.querySelectorAll('.hedge-card')[oppIdx - hedgePage * PAGE_SIZE];
    if (!card) return;
    const body = card.querySelector('.hedge-card-body');
    const temp = document.createElement('div');
    temp.innerHTML = makeCardHTML(opp, oppIdx, currentScale, hedgeBalances);
    const newBody = temp.querySelector('.hedge-card-body');
    if (!newBody) return;
    while (body.firstChild) body.removeChild(body.firstChild);
    while (newBody.firstChild) body.appendChild(newBody.firstChild);
    body.querySelectorAll('.stake-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const s = parseFloat(pill.dataset.scale);
        pill.closest('.stake-pills').querySelectorAll('.stake-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        renderHedgeCard(oppIdx, s);
      });
    });
    body.querySelectorAll('[data-book]').forEach(btn => {
      btn.addEventListener('click', () => showPlaceBets(allOpps[oppIdx], currentScale));
    });
  }

  // ---- place bets modal ----
  function showPlaceBets(opp, scale) {
    const balances = hedgeBalances || DemoData.getBalances();
    const evResult = Hedge.evaluate(opp, scale || 1, { balances, bankroll: 10000 });
    currentScale = scale || 1;
    currentOpp = { opp, scale: currentScale };

    const content = document.getElementById('placeBetsContent');
    content.innerHTML = evResult.legs.map(leg => {
      const oddsStr = Odds.decToAm(leg.dec);
      const amStr = typeof oddsStr === 'number' ? (oddsStr > 0 ? '+' : '') + oddsStr : String(oddsStr);
      const b = DemoData.getBooks()[leg.bookId] || {};
      return '<div style="background:#252525;border:1px solid #333;border-radius:4px;padding:12px;margin-bottom:8px;">' +
        '<div style="font-size:10px;color:#888;text-transform:uppercase;">' + (b.name || leg.bookId) + '</div>' +
        '<div style="font-size:20px;font-weight:700;margin:4px 0;">' + amStr + (leg.bonusToApply ? ' <span style="font-size:10px;background:#4a9eff;color:#000;padding:1px 4px;border-radius:2px;">' + leg.bonusToApply.replace('_','-') + '</span>' : '') + '</div>' +
        '<div style="font-size:12px;color:#888;">Stake: <strong style="color:#e8e8e8;">$' + leg.stake.toFixed(2) + '</strong></div>' +
        '<div style="font-size:12px;color:#22c55e;">Payout: <strong>$' + leg.payout.toFixed(2) + '</strong></div>' +
        '<div style="margin-top:8px;"><button class="btn" data-launch="' + leg.bookId + '">Launch Bet Slip</button></div>' +
        '</div>';
    }).join('') +
    '<div style="font-size:11px;color:#888;margin-top:12px;">Outcomes: ' + evResult.outcomes.map(o => o.label + ' → ' + (o.net >= 0 ? '+' : '') + '$' + o.net.toFixed(2)).join(' · ') + '</div>' +
    '<div style="font-size:11px;color:#888;">EV: +$' + evResult.ev.toFixed(2) + ' · Floor: $' + evResult.floor.toFixed(2) + ' · Square Score: ' + evResult.stealth.grade + '</div>';

    content.querySelectorAll('[data-launch]').forEach(btn => {
      btn.addEventListener('click', () => {
        const book = btn.dataset.launch;
        const leg = evResult.legs.find(l => l.bookId === book);
        if (leg) {
          const slip = JSON.stringify({ book, odds: Odds.decToAm(leg.dec), stake: leg.stake.toFixed(2), bonus: leg.bonusToApply });
          navigator.clipboard.writeText(slip).catch(() => {});
          alert('Bet slip copied to clipboard:\n' + slip);
        }
      });
    });

    document.getElementById('placeBetsModal').style.display = 'flex';
  }

  document.getElementById('closeModalBtn').addEventListener('click', () => {
    document.getElementById('placeBetsModal').style.display = 'none';
  });
  document.getElementById('saveBetsBtn').addEventListener('click', () => {
    if (!currentOpp) return;
    const bets = DemoData.getSavedBets();
    const balances = hedgeBalances || DemoData.getBalances();
    const evResult = Hedge.evaluate(currentOpp.opp, currentOpp.scale, { balances, bankroll: 10000 });
    bets.push({
      id: 'bet-' + Date.now(),
      market: currentOpp.opp.market && currentOpp.opp.market.name ? currentOpp.opp.market.name : 'Market',
      type: currentOpp.opp.type,
      legs: evResult.legs.map(l => ({ bookId: l.bookId, odds: l.odds, stake: l.stake, credit: l.credit })),
      ev: evResult.ev,
      floor: evResult.floor,
      grade: evResult.stealth.grade,
      savedAt: new Date().toISOString(),
      status: 'open',
    });
    DemoData.saveBets(bets);
    document.getElementById('placeBetsModal').style.display = 'none';
    renderBets();
    alert('Bets saved! Check the My Bets tab.');
  });

  // ---- render books ----
  function renderBooks() {
    const books = DemoData.getBooks();
    const balances = DemoData.getBalances();
    const grid = document.getElementById('bookGrid');
    grid.innerHTML = Object.entries(books).map(([id, b]) => {
      const bal = balances[id] || 0;
      return '<div class="book-card">' +
        '<div class="book-name" style="color:' + b.color + '">' + b.name + '</div>' +
        '<div class="book-detail">' + (b.recreational ? 'Mass-market' : 'Sharp') + '</div>' +
        '<div class="book-balance">$' + bal.toLocaleString() + '</div>' +
        '<div class="book-target"><button class="targeted">Targeted</button></div>' +
      '</div>';
    }).join('');
  }

  // ---- render bankroll ----
  function renderBankroll() {
    const bk = DemoData.getBankroll();
    const balances = DemoData.getBalances();
    const savedBets = DemoData.getSavedBets();
    const openPnl = savedBets.filter(b => b.status === 'open').reduce((s, b) => s + (b.ev || 0), 0);
    const total = bk.total || 10000;
    const bookTotal = Object.values(balances).reduce((s, v) => s + v, 0);
    const reserve = total - bookTotal;

    document.getElementById('bankrollSummary').innerHTML =
      '<div class="bankroll-box"><div class="label">Total Bankroll</div><div class="value">$' + total.toLocaleString() + '</div></div>' +
      '<div class="bankroll-box"><div class="label">Book Balances</div><div class="value">$' + bookTotal.toLocaleString() + '</div></div>' +
      '<div class="bankroll-box"><div class="label">Reserve</div><div class="value">$' + reserve.toLocaleString() + '</div></div>' +
      '<div class="bankroll-box"><div class="label">Open Bet EV</div><div class="value ' + (openPnl >= 0 ? 'green' : 'red') + '">' + (openPnl >= 0 ? '+' : '') + '$' + openPnl.toFixed(2) + '</div></div>';
  }

  // ---- render bets ----
  function renderBets() {
    const bets = DemoData.getSavedBets();
    const list = document.getElementById('betList');
    const empty = document.getElementById('betEmpty');
    if (bets.length === 0) { list.innerHTML = ''; empty.style.display = 'block'; return; }
    empty.style.display = 'none';
    list.innerHTML = bets.slice().reverse().map(b => {
      const legsStr = b.legs.map(l => l.bookId + ' $' + l.stake.toFixed(0)).join(' · ');
      return '<div class="bet-item">' +
        '<div class="bet-header">' +
          '<span style="font-size:12px;font-weight:600;">' + b.market + '</span>' +
          '<span class="bet-status ' + b.status + '">' + b.status.toUpperCase() + '</span>' +
        '</div>' +
        '<div style="font-size:11px;color:#888;">' + legsStr + '</div>' +
        '<div style="font-size:11px;color:#888;margin-top:4px;">EV: ' + (b.ev >= 0 ? '+' : '') + '$' + (b.ev||0).toFixed(2) + ' · Floor: $' + (b.floor||0).toFixed(2) + ' · Grade: ' + b.grade + '</div>' +
        '<div style="font-size:10px;color:#555;margin-top:4px;">Saved: ' + new Date(b.savedAt).toLocaleString() + '</div>' +
      '</div>';
    }).join('');
  }

  // ---- render settings ----
  function renderSettings() {
    const bonuses = DemoData.getSavedBonuses();
    const list = document.getElementById('bonusList');
    list.innerHTML = bonuses.map((b, i) => {
      const bk = DemoData.getBooks()[b.bookId] || {};
      return '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #333;font-size:12px;">' +
        '<span>' + (bk.name || b.bookId) + ' · ' + b.type.replace('_', '-') + ' · $' + b.amount + '</span>' +
        '<button class="btn btn-danger" style="padding:3px 8px;font-size:10px;" data-remove="' + i + '">Remove</button>' +
      '</div>';
    }).join('') || '<div style="color:#888;font-size:12px;">No bonuses yet. Add one above.</div>';

    list.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.remove);
        const bs = DemoData.getSavedBonuses();
        bs.splice(idx, 1);
        DemoData.saveBonuses(bs);
        renderSettings();
        renderHedges();
      });
    });

    const bk = DemoData.getBankroll();
    document.getElementById('bkTotal').value = bk.total || 10000;
    document.getElementById('bkDK').value = bk.dk || 5000;
    document.getElementById('bkFD').value = bk.fd || 2000;
    document.getElementById('bkMGM').value = bk.mgm || 2000;
    document.getElementById('bkReserve').value = bk.reserve || 1000;
  }

  // ---- add bonus ----
  document.getElementById('addBonusBtn').addEventListener('click', () => {
    const bonuses = DemoData.getSavedBonuses();
    const newBonus = {
      id: 'custom-' + Date.now(),
      bookId: document.getElementById('bonusBook').value,
      type: document.getElementById('bonusType').value,
      amount: parseFloat(document.getElementById('bonusAmount').value) || 50,
      minOdds: parseFloat(document.getElementById('bonusMinOdds').value) || 1.5,
      status: 'available',
      expiry: null,
    };
    if (newBonus.type === 'no_sweat' || newBonus.type === 'bet_and_get' || newBonus.type === 'qualify_bets') {
      newBonus.stake = newBonus.amount;
      newBonus.credit = newBonus.amount;
    }
    if (newBonus.type === 'profit_boost') {
      newBonus.boostPct = 50;
    }
    bonuses.push(newBonus);
    DemoData.saveBonuses(bonuses);
    renderSettings();
    renderHedges();
  });

  // ---- save bankroll ----
  document.getElementById('saveBankrollBtn').addEventListener('click', () => {
    const bk = {
      total: parseFloat(document.getElementById('bkTotal').value) || 10000,
      dk: parseFloat(document.getElementById('bkDK').value) || 5000,
      fd: parseFloat(document.getElementById('bkFD').value) || 2000,
      mgm: parseFloat(document.getElementById('bkMGM').value) || 2000,
      reserve: parseFloat(document.getElementById('bkReserve').value) || 1000,
    };
    DemoData.saveBankroll(bk);
    const bals = DemoData.getBalances();
    bals.draftkings = bk.dk;
    bals.fanduel = bk.fd;
    bals.betmgm = bk.mgm;
    DemoData.saveBalances(bals);
    renderBankroll();
  });

  // ---- reset ----
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (!confirm('Reset all data? This cannot be undone.')) return;
    localStorage.removeItem('qf_bonuses');
    localStorage.removeItem('qf_bets');
    localStorage.removeItem('qf_balances');
    localStorage.removeItem('qf_bankroll');
    hedgePage = 0;
    renderSettings();
    renderHedges();
    renderBets();
  });

  // ---- make money filter button ----
  document.getElementById('makeMoneyFilter')?.addEventListener('click', () => {
    makeMoneyOnly = !makeMoneyOnly;
    const btn = document.getElementById('makeMoneyFilter');
    if (makeMoneyOnly) {
      btn.style.background = '#ef4444';
      btn.style.color = '#fff';
      btn.textContent = 'SHOW ALL';
    } else {
      btn.style.background = '#22c55e';
      btn.style.color = '#000';
      btn.textContent = 'MAKE MONEY ONLY';
    }
    hedgePage = 0;
    renderHedges();
  });


  // Auto-refresh every 30 seconds with countdown
  let refreshCountdown = 30;
  function updateRefreshIndicator() {
    const indicator = document.getElementById('refreshIndicator');
    if (indicator) {
      indicator.textContent = 'Updates in ' + refreshCountdown + 's';
    }
  }
  
  setInterval(() => {
    refreshCountdown--;
    if (refreshCountdown <= 0) {
      refreshCountdown = 30;
      renderHedges();
    }
    updateRefreshIndicator();
  }, 1000);
  
  updateRefreshIndicator();

  // ---- init ----
  renderHedges();
  renderBets();
})();
