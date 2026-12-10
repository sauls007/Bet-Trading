// Quiet Fund - hedge engine. Pure functions, no DOM.
//
// Payoff conventions (US-book rules, dollars, net of stake):
//   cash leg:   win -> stake*(dec-1)     lose -> -stake
//   credit leg: win -> credit*(dec-1)    lose -> 0
// A balanced two-leg set pays the same net on both outcomes; that net is the
// "floor" (what you keep no matter who wins).

const Hedge = (() => {
  'use strict';

  const Odds = globalThis.Odds || (typeof require !== 'undefined' ? require('./odds.js') : null);
  const Stealth = globalThis.Stealth || (typeof require !== 'undefined' ? require('./stealth.js') : null);
  // ------------------------------------------------------------ primitives --

  /** Decimal odds from a leg spec. */
  function legDec(leg) {
    if (leg.parlay) {
      let d = 1;
      for (const sub of leg.parlay) {
        const sd = Odds.amToDec(sub.odds);
        if (!sd) return null;
        d *= sd;
      }
      return d;
    }
    return Odds.amToDec(leg.odds);
  }

  /** Net payoff of a leg on an outcome (true=leg wins, false=leg loses). */
  function legPayoff(leg, wins) {
    const d = legDec(leg);
    if (!d) return 0;
    if (leg.credit > 0) return wins ? leg.credit * (d - 1) : 0;
    const s = leg.stake || 0;
    return wins ? s * (d - 1) : -s;
  }

  /** Devigged two-sided probabilities from one book's own quote. */
  function marketProbs(market, bookId) {
    const lines = market.lines && market.lines[bookId];
    if (!lines || lines.A == null || lines.B == null) return null;
    const p = Odds.removeVig2(lines.A, lines.B);
    return p ? { A: p[0], B: p[1] } : null;
  }

  /** Best American odds for a side across all books in the feed. */
  function bestPriceForSide(market, side) {
    let best = null, bestDec = 0;
    for (const bookId of Object.keys(market.lines || {})) {
      const am = market.lines[bookId][side];
      if (am == null) continue;
      const d = Odds.amToDec(am);
      if (d && d > bestDec) { bestDec = d; best = am; }
    }
    return best;
  }

  // ------------------------------------------------------------ balancer --

  /** Payout-equal stakes for a two-sided market with total budget S.
   *  sA = S * dB / (dA + dB), payout = sA * dA = sB * dB */
  function balance2(decA, decB, S) {
    if (!(decA > 1) || !(decB > 1) || !(S > 0)) return null;
    const sA = S * decB / (decA + decB);
    return { sA, sB: S - sA, payout: sA * decA };
  }

  /** Two cash legs: overround T, balanced stakes, implied roi = 1/T - 1. */
  function twoLegMarket(decA, decB, S) {
    const T = 1 / decA + 1 / decB;
    const b = balance2(decA, decB, S);
    if (!b) return null;
    return { sA: b.sA, sB: b.sB, T, payout: b.payout, roi: 1 / T - 1 };
  }

  // ------------------------------------------------------------ solver --

  /** Solve the stake of a variable CASH leg A vs a fixed leg B so both
   *  outcomes pay equal.  s = (payoffB(true) - payoffB(false)) / (decA - 1)
   *  Covers credit-vs-cash, cash-vs-cash-anchored, parlay-leg hedges. */
  function solveStake(legA, legB) {
    const dA = legDec(legA);
    if (!dA || dA <= 1) return null;
    const num = legPayoff(legB, true) - legPayoff(legB, false);
    const s = num / (dA - 1);
    return (isFinite(s) && s > 1e-9) ? s : null;
  }

  /** Evaluate a full set of legs against defined outcomes. */
  function evaluateSet(legs, outcomes) {
    const nets = outcomes.map(o => {
      let n = 0;
      for (const leg of legs) n += legPayoff(leg, o.legWins ? o.legWins[legs.indexOf(leg)] : o.legWins);
      return n;
    });
    let ev = 0;
    for (let i = 0; i < outcomes.length; i++) ev += outcomes[i].prob * nets[i];
    let floor = Infinity;
    for (const n of nets) floor = Math.min(floor, n);
    let cash = 0;
    for (const l of legs) if (!(l.credit > 0)) cash += l.stake || 0;
    return { nets, ev, floor, cash, roi: cash > 0 ? ev / cash : null };
  }

  // ------------------------------------------------------------ free-bet deployment --

  /**
   * Rank free-bet deployments of a credit C.
   * The free bet can only be placed at the bonus's own book; the cash hedge
   * can be at any other book.
   * locked = C*(dF-1) - sCash   (cash outlaid net of hedge profit)
   * lower locked = better.
   * Returns deployments sorted best first, up to maxN.
   */
  function freeBetDeployments(credit, markets, ctx, opts = {}) {
    const freeBook = opts.freeBook;
    if (!(credit > 0) || !freeBook) return [];
    const out = [], minDec = opts.minDec || 0, maxN = opts.maxN || 5;
    for (const m of markets) {
      const fl = m.lines && m.lines[freeBook];
      if (!fl) continue;
      for (const freeSide of ['A', 'B']) {
        const dF = Odds.amToDec(fl[freeSide]);
        if (!dF || dF < minDec + 1) continue;
        const hedgeSide = freeSide === 'A' ? 'B' : 'A';
        for (const hb of Object.keys(m.lines || {})) {
          if (hb === freeBook) continue;
          const dH = Odds.amToDec(m.lines[hb][hedgeSide]);
          if (!dH || dH <= 1) continue;
          // Stake on cash hedge to balance: locked = C*(dF-1) - sH
          // To maximize locked, maximize sH, but sH is capped by book balance.
          // Full-balance stake: sH_full = C*(dF-1)/dH  (zero locked if we can fully balance)
          // If we can't fully balance, locked = C*(dF-1) - sH_capped
          const sFull = credit * (dF - 1) / dH;
          const cap = bookCap(hb, ctx);
          const sH = Math.min(sFull, cap);
          const locked = credit * (dF - 1) - sH * (dH - 1);
          if (locked < 0) continue; // fully hedged, no locked cash - skip (already risk-free)
          out.push({
            marketId: m.id,
            marketName: m.name || '',
            freeBook, freeSide,
            hedgeBook: hb, hedgeSide,
            decFree: dF, decHedge: dH,
            stakeFree: credit,
            stakeHedge: sH,
            locked,
            lockedPct: (locked / credit * 100),
            payoutBoth: sH * dH, // same on both outcomes when fully balanced... adjusted below
          });
        }
      }
    }
    out.sort((a, b) => a.locked - b.locked);
    return out.slice(0, maxN);
  }

  // ------------------------------------------------------------ no-sweat --

  /**
   * No-sweat: you place a cash qualifier at the bonus book.
   * If qualifier wins: you lose the stake (no bonus).
   * If qualifier loses: you get a credit C to bet elsewhere.
   * Hedge the qualifier on the OTHER side at another book.
   * If qualifier loses → credit C deployed at best opportunity.
   * If qualifier wins → you lose stake S but the cash hedge pays S*(dH-1).
   * Net if qual wins: -S + S*(dH-1) = S*(dH-2).  Need dH > 2 for profit.
   * Net if qual loses: -S + (credit deployment net).
   */
  function noSweatDeployments(stake, credit, markets, ctx, opts = {}) {
    const bonusBook = opts.bonusBook;
    if (!(stake > 0) || !(credit > 0) || !bonusBook) return [];
    const out = [];
    for (const m of markets) {
      const fl = m.lines && m.lines[bonusBook];
      if (!fl) continue;
      for (const qualSide of ['A', 'B']) {
        const dQ = Odds.amToDec(fl[qualSide]);
        if (!dQ || dQ <= 1) continue;
        const hedgeSide = qualSide === 'A' ? 'B' : 'A';
        for (const hb of Object.keys(m.lines || {})) {
          if (hb === bonusBook) continue;
          const dH = Odds.amToDec(m.lines[hb][hedgeSide]);
          if (!dH || dH <= 1) continue;
          // Cash hedge on opposite side, stake S to balance qualifier:
          // S*(dH-1) = S*(dQ-1)  =>  balanced when dH = dQ (same price)
          // General: stakeH = stake * (dQ-1) / (dH-1)  to equalize payout
          const cap = bookCap(hb, ctx);
          const sH = stake * (dQ - 1) / (dH - 1);
          if (sH > cap + 1e-9) continue;
          const payoutQualWin = -stake + sH * (dH - 1); // net if qual wins
          const payoutQualLose = -stake; // hedge loses, but get credit C
          // Credit C at best deployment: find best locked from freeBetDeployments
          const bestFree = freeBetDeployments(credit, markets, ctx,
            { freeBook: bonusBook, excludeMarketId: m.id, maxN: 1 });
          const creditNet = bestFree[0] ? bestFree[0].payoutBoth : credit; // conservative: use credit itself
          const payoutQualLoseTotal = -stake + creditNet;
          const ev = 0.5 * payoutQualWin + 0.5 * payoutQualLoseTotal;
          const floor = Math.min(payoutQualWin, payoutQualLoseTotal);
          out.push({
            marketId: m.id, marketName: m.name || '',
            bonusBook, qualSide, hedgeBook: hb, hedgeSide,
            decQual: dQ, decHedge: dH,
            stakeQual: stake, stakeHedge: sH,
            payoutQualWin, payoutQualLose: payoutQualLoseTotal,
            ev, floor,
          });
        }
      }
    }
    out.sort((a, b) => b.ev - a.ev);
    return out.slice(0, opts.maxN || 3);
  }

  // ------------------------------------------------------------ bet-and-get --

  /**
   * Bet-and-get: place cash bet at book, receive credit C if it wins (toggle winOnly=false for "any result").
   * Hedge qualifier on opposite side at another book.
   * If qual wins: you get credit C to deploy. Net = credit deployment - S + S*(dH-1).
   * If qual loses: you lose S, no credit. Net = S*(dH-1) [hedge pays].
   */
  function betAndGetDeployments(stake, credit, markets, ctx, opts = {}) {
    const bonusBook = opts.bonusBook;
    const winOnly = opts.winOnly !== false; // default: credit only if qualifier wins
    if (!(stake > 0) || !(credit > 0) || !bonusBook) return [];
    const out = [];
    for (const m of markets) {
      const fl = m.lines && m.lines[bonusBook];
      if (!fl) continue;
      for (const qualSide of ['A', 'B']) {
        const dQ = Odds.amToDec(fl[qualSide]);
        if (!dQ || dQ <= 1) continue;
        const hedgeSide = qualSide === 'A' ? 'B' : 'A';
        for (const hb of Object.keys(m.lines || {})) {
          if (hb === bonusBook) continue;
          const dH = Odds.amToDec(m.lines[hb][hedgeSide]);
          if (!dH || dH <= 1) continue;
          const cap = bookCap(hb, ctx);
          const sH = stake * (dQ - 1) / (dH - 1);
          if (sH > cap + 1e-9) continue;
          const hedgePayout = sH * (dH - 1); // stake returned + winnings on hedge win
          // Qual wins: you lose stake S, get credit C, hedge pays hedgePayout
          const creditBest = freeBetDeployments(credit, markets, ctx,
            { freeBook: bonusBook, excludeMarketId: m.id, maxN: 1 });
          const creditNet = creditBest[0] ? creditBest[0].payoutBoth : credit;
          const netQualWin = -stake + hedgePayout + creditNet;
          // Qual loses: you lose stake S, no credit, hedge loses stakeH
          const netQualLose = -stake - sH;
          const ev = 0.5 * netQualWin + 0.5 * netQualLose;
          const floor = Math.min(netQualWin, netQualLose);
          if (floor < -stake * 0.5) continue; // discard if too risky
          out.push({
            marketId: m.id, marketName: m.name || '',
            bonusBook, qualSide, hedgeBook: hb, hedgeSide,
            decQual: dQ, decHedge: dH,
            stakeQual: stake, stakeHedge: sH,
            netQualWin, netQualLose, ev, floor,
            winOnly,
          });
        }
      }
    }
    out.sort((a, b) => b.ev - a.ev);
    return out.slice(0, opts.maxN || 3);
  }

  // ------------------------------------------------------------ profit-boost --

  /**
   * Profit boost: book boosts your odds by boostPct (e.g. +50% on a +200 line = +300).
   * Hedge the boosted side at another book.
   * boosted_dec = base_dec * (1 + boostPct/100)
   * Find best boosted side, hedge opposite at other book.
   */
  function profitBoostDeployments(boostPct, markets, ctx, opts = {}) {
    const bonusBook = opts.bonusBook;
    if (!bonusBook || !(boostPct > 0)) return [];
    const out = [];
    for (const m of markets) {
      const fl = m.lines && m.lines[bonusBook];
      if (!fl) continue;
      for (const boostedSide of ['A', 'B']) {
        const baseAm = fl[boostedSide];
        if (baseAm == null) continue;
        const baseDec = Odds.amToDec(baseAm);
        if (!baseDec || baseDec <= 1) continue;
        const boostDec = baseDec * (1 + boostPct / 100);
        const hedgeSide = boostedSide === 'A' ? 'B' : 'A';
        for (const hb of Object.keys(m.lines || {})) {
          if (hb === bonusBook) continue;
          const dH = Odds.amToDec(m.lines[hb][hedgeSide]);
          if (!dH || dH <= 1) continue;
          // Place cash bet at boosted book, hedge opposite at other book
          // Solve for stake on hedge to balance:
          // boostedLeg wins: boostDec - 1  (net)
          // hedgeLeg wins: dH - 1  (net per $1)
          // Equate: stakeBoost*(boostDec-1) = stakeH*(dH-1)
          // But we need a total budget S.  sBoost = S*dH/(boostDec+dH), sH = S*boostDec/(boostDec+dH)
          // Simpler: for a given stakeBoost, find sH that equalizes:
          const ratio = (boostDec - 1) / (dH - 1);
          // For every $1 at boosted book, need ratio * $1 at hedge book
          // But we want to find the best size given book caps
          const capBoost = bookCap(bonusBook, ctx);
          const capHedge = bookCap(hb, ctx);
          // Max stakeBoost = min(capBoost, capHedge / ratio)
          const maxSBoost = Math.min(capBoost, capHedge / ratio);
          if (maxSBoost < 1) continue;
          const sBoost = maxSBoost;
          const sHedge = sBoost * ratio;
          const payout = sBoost * (boostDec - 1); // same on both sides
          const invested = sBoost + sHedge;
          const roi = payout / invested;
          out.push({
            marketId: m.id, marketName: m.name || '',
            bonusBook, boostedSide, hedgeBook: hb, hedgeSide,
            baseAm, boostDec, decHedge: dH,
            stakeBoost: sBoost, stakeHedge: sHedge,
            payout, invested, roi,
          });
        }
      }
    }
    out.sort((a, b) => b.roi - a.roi);
    return out.slice(0, opts.maxN || 3);
  }

  // ------------------------------------------------------------ parlay hedge --

  /**
   * Parlay hedge: 3 bets cover all 4 outcomes of two games.
   * P1 = credit parlay on (A1, A2) at book1
   * P2 = cash parlay on (B1, A2) at book2
   * S  = cash single on (B2) at book3
   * Nets:
   *   A1&A2: credit*(dP1-1) - sP2 - sS
   *   B1&A2: sP2*dP2 - sS
   *   A1&B2: sS*dS - sP2
   *   B1&B2: sS*dS - sP2  (same as A1&B2 when balanced)
   *
   * Actually the standard 3-bet parlay hedge:
   *   Parlay1 (credit C): A1 & A2  →  wins C*(dP1-1), loses 0
   *   Parlay2 (cash s2):  B1 & A2  →  wins s2*(dP2-1), loses -s2
   *   Single (cash s3):   B2       →  wins s3*(dS-1), loses -s3
   *
   * For all 4 outcomes to be profitable (at least break-even):
   *   Outcome A1&A2: C*(dP1-1) - s2 - s3 >= 0
   *   Outcome B1&A2: s2*(dP2-1) - s3 >= 0
   *   Outcome A1&B2: s3*(dS-1) - s2 >= 0
   *   Outcome B1&B2: s3*(dS-1) - s2 >= 0  (same as A1&B2)
   *
   * From 3rd: s2 <= s3*(dS-1)
   * From 2nd: s3 <= s2*(dP2-1)
   * Combined: s3 <= s3*(dS-1)*(dP2-1) → (dS-1)*(dP2-1) >= 1 for non-trivial s3
   */
  function parlayHedge(credit, markets, ctx, opts = {}) {
    if (!(credit > 0)) return [];
    const out = [], maxN = opts.maxN || 3;

    // Need at least 2 games, each with 2 sides across books
    const gameMap = {};
    for (const m of markets) {
      const gameKey = m.gameKey || m.id;
      (gameMap[gameKey] = gameMap[gameKey] || []).push(m);
    }
    const gameKeys = Object.keys(gameMap);
    if (gameKeys.length < 2) return [];

    for (let i = 0; i < gameKeys.length; i++) {
      for (let j = i + 1; j < gameKeys.length; j++) {
        const games = [gameMap[gameKeys[i]][0], gameMap[gameKeys[j]][0]];
        // Try each book for the credit parlay
        for (const book1 of Object.keys(games[0].lines || {})) {
          for (const side1 of ['A', 'B']) {
            const d1 = Odds.amToDec(games[0].lines[book1][side1]);
            if (!d1 || d1 <= 1) continue;
            // P2 needs opposite side on game 1, same side on game 2
            const oppSide1 = side1 === 'A' ? 'B' : 'A';
            for (const book2 of Object.keys(games[0].lines || {})) {
              if (book2 === book1) continue;
              const d1opp = Odds.amToDec(games[0].lines[book2][oppSide1]);
              if (!d1opp || d1opp <= 1) continue;
              // Game 2 sides at book2
              for (const side2book2 of ['A', 'B']) {
                const d2b2 = Odds.amToDec(games[1].lines[book2][side2book2]);
                if (!d2b2 || d2b2 <= 1) continue;
                const dP1 = d1 * d2b2; // parlay 1: side1@g1 * side2@g2 at book1... wait
                // Actually parlay 1 is at book1: need both legs at book1
                // Let me restructure: P1 at book1 uses side1@g1 and sideX@g2 at book1
                // P2 at book2 uses oppSide1@g1 and same sideX@g2 at book2
                // S at book3 uses oppSideX@g2
              }
            }
          }
        }
      }
    }

    // Simpler approach: enumerate pairs of games, try all book combinations
    for (let i = 0; i < gameKeys.length; i++) {
      for (let j = i + 1; j < gameKeys.length; j++) {
        const g1 = gameMap[gameKeys[i]][0];
        const g2 = gameMap[gameKeys[j]][0];
        // Try all combos of (book1 for P1, book2 for P2, book3 for S)
        const books1 = Object.keys(g1.lines || {});
        const books2 = Object.keys(g2.lines || {});
        const allBooks = [...new Set([...books1, ...books2])];

        for (const b1 of books1) {
          for (const b2 of allBooks) {
            for (const b3 of allBooks) {
              // P1: (sideA_g1 at b1) & (sideA_g2 at b1)  → decP1 = dA_g1 * dA_g2
              //      OR (sideB_g1 at b1) & (sideB_g2 at b1)
              for (const pair of [['A','A'], ['B','B']]) {
                const d1a = Odds.amToDec(g1.lines[b1][pair[0]]);
                const d1b = Odds.amToDec(g2.lines[b1][pair[1]]);
                if (!d1a || !d1b || d1a <= 1 || d1b <= 1) continue;
                const dP1 = d1a * d1b;

                // P2: opposite on g1, same on g2, at b2
                const opp1 = pair[0] === 'A' ? 'B' : 'A';
                const d2a = Odds.amToDec(g1.lines[b2][opp1]);
                const d2b = Odds.amToDec(g2.lines[b2][pair[1]]);
                if (!d2a || !d2b || d2a <= 1 || d2b <= 1) continue;
                const dP2 = d2a * d2b;

                // S: opposite on g2 at b3
                const opp2 = pair[1] === 'A' ? 'B' : 'A';
                const dS = Odds.amToDec(g2.lines[b3][opp2]);
                if (!dS || dS <= 1) continue;

                // Solve stakes:
                // From B1&B2 outcome: s3*(dS-1) - s2 >= 0  → s2 <= s3*(dS-1)
                // From B1&A2 outcome: s2*(dP2-1) - s3 >= 0 → s3 <= s2*(dP2-1)
                // Combined floor condition: (dS-1)*(dP2-1) >= 1
                const product = (dS - 1) * (dP2 - 1);
                if (product < 1.001) continue; // no profitable hedge possible

                // Set s3 freely, then s2 = s3*(dS-1) for equality on B1&B2 and A1&B2
                const s3 = 1; // unit stake for ratio calculation
                const s2 = s3 * (dS - 1);
                const payout = s3 * (dS - 1); // same on B1&B2 and A1&B2

                // Check A1&A2: credit*(dP1-1) - s2 - s3 >= 0 → credit >= (s2+s3)/(dP1-1)
                const minCredit = (s2 + s3) / (dP1 - 1);
                if (credit < minCredit * 0.5) continue; // not enough credit

                // Scale to actual credit
                const scale = credit / minCredit;
                const s2Scaled = s2 * scale;
                const s3Scaled = s3 * scale;
                const payoutScaled = payout * scale;

                // Net on each outcome:
                // A1&A2: credit*(dP1-1) - s2Scaled - s3Scaled
                const netAA = credit * (dP1 - 1) - s2Scaled - s3Scaled;
                // B1&A2: s2Scaled*(dP2-1) - s3Scaled
                const netBA = s2Scaled * (dP2 - 1) - s3Scaled;
                // A1&B2: s3Scaled*(dS-1) - s2Scaled
                const netAB = s3Scaled * (dS - 1) - s2Scaled;
                // B1&B2: s3Scaled*(dS-1) - s2Scaled (same as A1&B2)
                const netBB = netAB;

                const floor = Math.min(netAA, netBA, netAB, netBB);
                if (floor < 0) continue;

                const invested = credit + s2Scaled + s3Scaled;
                const evProb = 0.25; // independence approx
                const ev = evProb * (netAA + netBA + netAB + netBB);

                out.push({
                  marketId: g1.id + '+' + g2.id,
                  marketName: `${g1.name || ''} / ${g2.name || ''}`,
                  game1: g1.id, game2: g2.id,
                  bookP1: b1, bookP2: b2, bookS: b3,
                  decP1: dP1, decP2: dP2, decS: dS,
                  stakeP1: credit, stakeP2: s2Scaled, stakeS: s3Scaled,
                  netAA, netBA, netAB, netBB, floor, ev,
                  invested, roi: ev / invested,
                });
              }
            }
          }
        }
      }
    }

    out.sort((a, b) => b.ev - a.ev);
    return out.slice(0, maxN);
  }

  // ------------------------------------------------------------ arb/middle/churn scanner --

  /** Find arbitrage opportunities: 1/d1 + 1/d2 < 1 → roi = 1/T - 1 > 0 */
  function scanArb(market) {
    if (!market || !market.lines) return [];
    const out = [];
    const sides = ['A', 'B'];
    for (let i = 0; i < sides.length; i++) {
      for (let j = i + 1; j < sides.length; j++) {
        // For each side pair, find best odds across books
        const sideI = sides[i], sideJ = sides[j];
        let bestI = null, bestJ = null, bestIDec = 0, bestJDec = 0;
        let bookI = '', bookJ = '';
        for (const bookId of Object.keys(market.lines)) {
          const amI = market.lines[bookId][sideI];
          const amJ = market.lines[bookId][sideJ];
          const dI = amI != null ? Odds.amToDec(amI) : null;
          const dJ = amJ != null ? Odds.amToDec(amJ) : null;
          if (dI && dI > bestIDec) { bestIDec = dI; bookI = bookId; }
          if (dJ && dJ > bestJDec) { bestJDec = dJ; bookJ = bookId; }
        }
        if (!bestIDec || !bestJDec) continue;
        const T = 1 / bestIDec + 1 / bestJDec;
        if (T >= 1) continue; // no arb
        const roi = 1 / T - 1;
        if (roi <= 0) continue;
        const b = balance2(bestIDec, bestJDec, 100);
        if (!b) continue;
        out.push({
          marketId: market.id, marketName: market.name || '',
          sideI, sideJ, bookI, bookJ,
          decI: bestIDec, decJ: bestJDec,
          stakeI: b.sA, stakeJ: b.sB,
          T, roi, payout: b.payout,
        });
      }
    }
    return out;
  }

  /** Find middles: line gap large enough that a 3rd outcome (the "middle")
   *  has positive EV when hedged. Simple check: gap > 1.5 units on spread. */
  function scanMiddles(market) {
    if (!market || !market.lines || !market.spreads) return [];
    const out = [];
    // For each book, check if its spread creates a middle with another book
    const books = Object.keys(market.lines);
    for (let i = 0; i < books.length; i++) {
      for (let j = i + 1; j < books.length; j++) {
        const si = market.spreads[books[i]];
        const sj = market.spreads[books[j]];
        if (si == null || sj == null) continue;
        // Middle exists if si < sj (different books have flipped the line)
        if (Math.abs(si - sj) < 1.5) continue;
        const gap = Math.abs(si - sj);
        out.push({
          marketId: market.id, marketName: market.name || '',
          bookA: books[i], bookB: books[j],
          spreadA: si, spreadB: sj, gap,
          middleSize: gap - 1, // the "middle" range
        });
      }
    }
    return out;
  }

  /** Churning: balanced arb with 0% bet ROI, profit = handle × rewardsRate */
  function scanChurn(market, rewardsRate = 0.01) {
    const arbs = scanArb(market);
    return arbs.map(a => ({
      ...a,
      churnProfit: (a.stakeI + a.stakeJ) * rewardsRate,
    }));
  }

  // ------------------------------------------------------------ stake options --

  /**
   * Stake options for a leg: Account Stealth, fixed amounts, Max.
   * Returns array of { label, stake, desc }.
   */
  function stakeOptions(leg, ctx) {
    const bookId = leg.bookId;
    const cap = bookCap(bookId, ctx);
    const bankroll = ctx.bankroll || 10000;
    const options = [];

    // Account Stealth: largest square-looking stake
    // Rule: ≥$100 is 2pt, round numbers, ≤ bankroll
    const stealthStake = Math.min(Math.floor(cap), Math.floor(bankroll * 0.1));
    options.push({ label: 'Account Stealth', stake: Math.max(10, stealthStake), desc: 'Largest square-looking stake' });

    // Fixed amounts
    for (const amt of [10, 25, 50, 100, 250, 500, 1000]) {
      if (amt <= cap) options.push({ label: `$${amt}`, stake: amt, desc: `Stake $${amt}` });
    }

    // Max: largest the books will take
    options.push({ label: 'Max', stake: Math.floor(cap), desc: 'Largest pair books will take' });

    return options;
  }

  // ------------------------------------------------------------ book cap --

  function bookCap(bookId, ctx) {
    const bal = (ctx.balances || {})[bookId];
    const lim = (ctx.limits || {})[bookId];
    let cap = Infinity;
    if (typeof bal === 'number') cap = Math.min(cap, Math.max(bal, 0));
    if (lim && typeof lim.maxBet === 'number') cap = Math.min(cap, lim.maxBet);
    if (typeof ctx.maxStake === 'number') cap = Math.min(cap, ctx.maxStake);
    return isFinite(cap) ? cap : Infinity;
  }

  // ------------------------------------------------------------ leg factory --

  function makeLeg(market, bookId, side, extra = {}) {
    const odds = market.lines[bookId][side];
    return {
      bookId, marketId: market.id, side, odds,
      stake: extra.stake || 0,
      credit: extra.credit || 0,
      parlay: extra.parlay || null,
      bestPrice: extra.bestPrice !== undefined ? extra.bestPrice : bestPriceForSide(market, side),
      desc: extra.desc || '',
      role: extra.role || 'hedge',
    };
  }

  // ------------------------------------------------------------ opportunity evaluator --

  /**
   * Evaluate a hedge opportunity and return full details for the UI.
   * opp: { type, legs: [{bookId, side, odds, stake, credit, parlay}], ... }
   * size: multiplier on stakes
   */
  function evaluate(opp, size, ctx) {
    const legs = opp.legs.map(l => ({
      ...l,
      stake: (l.stake || 0) * size,
      credit: (l.credit || 0) * size,
      bestPrice: l.bestPrice || bestPriceForSide(opp.market || {}, l.side),
    }));

    const outcomes = opp.outcomes || [];
    const evalResult = evaluateSet(legs, outcomes);

    // Add per-leg detail
    const legsDetail = legs.map(l => {
      const d = legDec(l);
      const payout = d ? (l.credit > 0 ? l.credit * (d - 1) : (l.stake || 0) * d) : 0;
      return {
        bookId: l.bookId, side: l.side, odds: l.odds,
        stake: l.stake, credit: l.credit,
        payout, dec: d,
        bonusToApply: l.credit > 0 ? l.bonusType : null,
        launchUrl: l.launchUrl || '',
        desc: l.desc || '',
        role: l.role || 'hedge',
      };
    });

    // Stealth grade
    const stealth = Stealth.scoreSet(legs, opp.market || {}, { now: Date.now() });

    return {
      legs: legsDetail,
      outcomes: evalResult.nets.map((n, i) => ({
        label: outcomes[i] && outcomes[i].label ? outcomes[i].label : `Outcome ${i + 1}`,
        prob: outcomes[i] ? outcomes[i].prob : null,
        net: n,
      })),
      ev: evalResult.ev,
      floor: evalResult.floor,
      cash: evalResult.cash,
      roi: evalResult.roi,
      stealth,
    };
  }

  // ------------------------------------------------------------ bonus-type converters --

  /**
   * Build a free-bet opportunity from a bonus and a market.
   * bonus: { bookId, type: 'free_bet', credit, expiry, minOdds }
   * market: { id, name, lines, spreads }
   */
  function buildFreeBetOpportunity(bonus, market) {
    const fl = market.lines && market.lines[bonus.bookId];
    if (!fl) return null;
    for (const side of ['A', 'B']) {
      const d = Odds.amToDec(fl[side]);
      if (!d || d < (bonus.minOdds || 1.5)) continue;
      const hedgeSide = side === 'A' ? 'B' : 'A';
      let bestHedge = null, bestHDec = 0;
      for (const hb of Object.keys(market.lines || {})) {
        if (hb === bonus.bookId) continue;
        const dH = Odds.amToDec(market.lines[hb][hedgeSide]);
        if (dH && dH > bestHDec) { bestHDec = dH; bestHedge = hb; }
      }
      if (!bestHedge || bestHDec <= 1) continue;
      const sH = bonus.credit * (d - 1) / bestHDec;
      const locked = bonus.credit * (d - 1) - sH * (bestHDec - 1);
      return {
        type: 'free_bet',
        market,
        legs: [
          { bookId: bonus.bookId, side, odds: fl[side], credit: bonus.credit, role: 'bonus', bonusType: 'free_bet' },
          { bookId: bestHedge, side: hedgeSide, odds: market.lines[bestHedge][hedgeSide], stake: sH, role: 'hedge' },
        ],
        outcomes: [
          { label: `${market.name} ${side === 'A' ? 'Side A' : 'Side B'} wins`, prob: 0.5, legWins: [true, false] },
          { label: `${market.name} ${side === 'A' ? 'Side B' : 'Side A'} wins`, prob: 0.5, legWins: [false, true] },
        ],
        meta: { locked, conversion: locked / bonus.credit },
      };
    }
    return null;
  }

  /** Build a no-sweat opportunity. */
  function buildNoSweatOpportunity(bonus, market) {
    // bonus: { bookId, type: 'no_sweat', stake, credit }
    const fl = market.lines && market.lines[bonus.bookId];
    if (!fl) return null;
    for (const side of ['A', 'B']) {
      const dQ = Odds.amToDec(fl[side]);
      if (!dQ || dQ <= 1) continue;
      const hedgeSide = side === 'A' ? 'B' : 'A';
      for (const hb of Object.keys(market.lines || {})) {
        if (hb === bonus.bookId) continue;
        const dH = Odds.amToDec(market.lines[hb][hedgeSide]);
        if (!dH || dH <= 1) continue;
        const sH = bonus.stake * (dQ - 1) / (dH - 1);
        return {
          type: 'no_sweat',
          market,
          legs: [
            { bookId: bonus.bookId, side, odds: fl[side], stake: bonus.stake, role: 'qualifier', bonusType: 'no_sweat' },
            { bookId: hb, side: hedgeSide, odds: market.lines[hb][hedgeSide], stake: sH, role: 'hedge' },
          ],
          outcomes: [
            { label: 'Qualifier wins → no bonus', prob: 0.5, legWins: [true, false] },
            { label: 'Qualifier loses → get credit', prob: 0.5, legWins: [false, true] },
          ],
          meta: { credit: bonus.credit },
        };
      }
    }
    return null;
  }

  /** Build a bet-and-get opportunity. */
  function buildBetAndGetOpportunity(bonus, market) {
    // bonus: { bookId, type: 'bet_and_get', stake, credit, winOnly }
    const fl = market.lines && market.lines[bonus.bookId];
    if (!fl) return null;
    for (const side of ['A', 'B']) {
      const dQ = Odds.amToDec(fl[side]);
      if (!dQ || dQ <= 1) continue;
      const hedgeSide = side === 'A' ? 'B' : 'A';
      for (const hb of Object.keys(market.lines || {})) {
        if (hb === bonus.bookId) continue;
        const dH = Odds.amToDec(market.lines[hb][hedgeSide]);
        if (!dH || dH <= 1) continue;
        const sH = bonus.stake * (dQ - 1) / (dH - 1);
        return {
          type: 'bet_and_get',
          market,
          legs: [
            { bookId: bonus.bookId, side, odds: fl[side], stake: bonus.stake, role: 'qualifier', bonusType: 'bet_and_get' },
            { bookId: hb, side: hedgeSide, odds: market.lines[hb][hedgeSide], stake: sH, role: 'hedge' },
          ],
          outcomes: [
            { label: bonus.winOnly ? 'Qualifier wins → get credit' : 'Qualifier wins → get credit', prob: 0.5, legWins: [true, false] },
            { label: 'Qualifier loses → no credit', prob: 0.5, legWins: [false, true] },
          ],
          meta: { credit: bonus.credit, winOnly: bonus.winOnly },
        };
      }
    }
    return null;
  }

  /** Build a profit-boost opportunity. */
  function buildProfitBoostOpportunity(bonus, market) {
    // bonus: { bookId, type: 'profit_boost', boostPct }
    const fl = market.lines && market.lines[bonus.bookId];
    if (!fl) return null;
    for (const side of ['A', 'B']) {
      const baseAm = fl[side];
      if (baseAm == null) continue;
      const baseDec = Odds.amToDec(baseAm);
      if (!baseDec || baseDec <= 1) continue;
      const boostDec = baseDec * (1 + bonus.boostPct / 100);
      const hedgeSide = side === 'A' ? 'B' : 'A';
      for (const hb of Object.keys(market.lines || {})) {
        if (hb === bonus.bookId) continue;
        const dH = Odds.amToDec(market.lines[hb][hedgeSide]);
        if (!dH || dH <= 1) continue;
        const ratio = (boostDec - 1) / (dH - 1);
        return {
          type: 'profit_boost',
          market,
          legs: [
            { bookId: bonus.bookId, side, odds: baseAm, stake: 100, role: 'boosted', bonusType: 'profit_boost' },
            { bookId: hb, side: hedgeSide, odds: market.lines[hb][hedgeSide], stake: 100 * ratio, role: 'hedge' },
          ],
          outcomes: [
            { label: 'Boosted side wins', prob: 0.5, legWins: [true, false] },
            { label: 'Hedge side wins', prob: 0.5, legWins: [false, true] },
          ],
          meta: { baseDec, boostDec, ratio },
        };
      }
    }
    return null;
  }

  // ------------------------------------------------------------ find all opportunities --

  /**
   * Scan the feed and find all hedge opportunities from user's bonuses.
   * bonuses: [{ bookId, type, credit, stake, boostPct, winOnly, expiry, minOdds }]
   * markets: feed data
   */
  function normBonus(b) {
    const n = { ...b };
    if (n.credit == null && n.stake == null) {
      if (n.type === 'free_bet' || n.type === 'deposit_bonus' || n.type === 'early_payout')
        n.credit = n.amount;
      else
        n.stake = n.amount;
    }
    return n;
  }

  function findOpportunities(bonuses, markets, ctx) {
    const out = [];
    for (const bonus of bonuses) {
      const b = normBonus(bonus);
      for (const m of markets) {
        let opp = null;
        switch (b.type) {
          case 'free_bet':
            opp = buildFreeBetOpportunity(b, m);
            break;
          case 'no_sweat':
            opp = buildNoSweatOpportunity(b, m);
            break;
          case 'bet_and_get':
            opp = buildBetAndGetOpportunity(b, m);
            break;
          case 'profit_boost':
            opp = buildProfitBoostOpportunity(b, m);
            break;
          case 'deposit_bonus':
            opp = buildFreeBetOpportunity({ ...b, type: 'free_bet' }, m);
            break;
          case 'early_payout':
            opp = buildFreeBetOpportunity({ ...b, type: 'free_bet' }, m);
            break;
          case 'qualify_bets':
            opp = buildBetAndGetOpportunity({ ...b, type: 'bet_and_get', stake: b.stake || 5 }, m);
            break;
        }
        if (opp) out.push(opp);
      }
    }
    for (const m of markets) {
      const arbs = scanArb(m);
      for (const a of arbs) {
        out.push({
          type: 'arb',
          market: m,
          legs: [
            { bookId: a.bookI, side: a.sideI, odds: decToAm(a.decI), stake: a.stakeI, role: 'arb' },
            { bookId: a.bookJ, side: a.sideJ, odds: decToAm(a.decJ), stake: a.stakeJ, role: 'arb' },
          ],
          outcomes: [
            { label: 'Side A wins', prob: 0.5, legWins: [true, false] },
            { label: 'Side B wins', prob: 0.5, legWins: [false, true] },
          ],
          meta: { roi: a.roi, payout: a.payout },
        });
      }
    }
return out;
  }

  // ------------------------------------------------------------ helpers --

  function decToAm(dec) {
    return Odds.decToAm(dec);
  }

  return {
    // primitives
    legDec, legPayoff, marketProbs, bestPriceForSide,
    // balancer
    balance2, twoLegMarket,
    // solver
    solveStake, evaluateSet,
    // bonus-type engines
    freeBetDeployments, noSweatDeployments, betAndGetDeployments, profitBoostDeployments,
    // parlay hedge
    parlayHedge,
    // scanners
    scanArb, scanMiddles, scanChurn,
    // stake options
    stakeOptions,
    // cap / factory
    bookCap, makeLeg,
    // evaluate
    evaluate,
    // opportunity builder
    findOpportunities,
    // helpers
    decToAm,
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Hedge;
if (typeof globalThis !== 'undefined') globalThis.Hedge = Hedge;
