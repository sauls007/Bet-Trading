// Quiet Fund - Stealth Grade model.
// Grades how "recreational" a bet looks to a sportsbook's risk desk, A+ through F.

const Stealth = (() => {
  'use strict';

  const Odds = globalThis.Odds || (typeof require !== 'undefined' ? require('./odds.js') : null);

  const BOOK_PROFILES = {
    fanduel:    { recreational: true  },
    draftkings: { recreational: true  },
    betmgm:     { recreational: true  },
    caesars:    { recreational: true  },
    Betrivers:  { recreational: true  },
    'hard-rock':{ recreational: true  },
    espnbet:    { recreational: true  },
    fanatics:   { recreational: false },
    bet365:     { recreational: false },
  };

  const POPULAR_LEAGUES = new Set(['NFL','NCAAF','NBA','NHL','MLB']);

  function minsToStart(startISO, now) {
    const t = new Date(startISO).getTime() - (now || Date.now());
    return Math.floor(t / 60000);
  }

  function scoreLeg(leg, market, ctx) {
    let s = 0;
    const dec = Odds.amToDec(leg.odds);
    
    // Recreational book = good for squares
    const bookProfile = BOOK_PROFILES[leg.bookId] || { recreational: true };
    if (bookProfile.recreational) s += 2;
    
    // Popular league = good
    if (market && POPULAR_LEAGUES.has(market.league)) s += 2;
    
    // Not too close to even = better
    if (dec && (dec > 1.5 || dec < 1.8)) s += 1;
    
    // Earlier in day = better
    if (market && market.start) {
      const mins = minsToStart(market.start);
      if (mins > 120) s += 1;
      else if (mins > 60) s += 0.5;
    }
    
    return Math.min(6, s);
  }

  function scoreSet(legs, market, ctx) {
    const byBook = {};
    for (const leg of legs) {
      if (!byBook[leg.bookId]) byBook[leg.bookId] = [];
      byBook[leg.bookId].push(leg);
    }
    
    const perBook = {};
    let worst = 12;
    for (const [bookId, bookLegs] of Object.entries(byBook)) {
      let score = 12, rows = [];
      for (const leg of bookLegs) {
        const ls = scoreLeg(leg, market, ctx);
        score = Math.min(score, ls);
        rows.push({ odds: leg.odds, stake: leg.stake, parlay: !!leg.parlay, score: ls });
      }
      perBook[bookId] = { score, grade: grade(score), rows };
      worst = Math.min(worst, score);
    }
    return { score: worst, grade: grade(worst), perBook };
  }

  function grade(score) {
    if (score >= 5) return 'A+';
    if (score >= 4) return 'A';
    if (score >= 3) return 'B+';
    if (score >= 2) return 'B';
    if (score >= 1) return 'C';
    return 'F';
  }

  return { scoreLeg, scoreSet, grade, BOOK_PROFILES, POPULAR_LEAGUES };
})();

if (typeof module !== "undefined" && module.exports) module.exports = Stealth;
if (typeof globalThis !== "undefined") globalThis.Stealth = Stealth;
