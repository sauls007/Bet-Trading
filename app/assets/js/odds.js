// Quiet Fund - odds math. Pure functions, no DOM.
// American <-> decimal <-> implied probability, vig, EV helpers.

const Odds = (() => {
  'use strict';

  // American (-150, +200) -> decimal (1.667, 3.0)
  function amToDec(am) {
    am = Number(am);
    if (!isFinite(am) || am === 0) return null;
    return am > 0 ? 1 + am / 100 : 1 + 100 / Math.abs(am);
  }

  // decimal -> American
  function decToAm(dec) {
    dec = Number(dec);
    if (!isFinite(dec) || dec <= 1) return null;
    const am = dec > 2 ? Math.round((dec - 1) * 100) : Math.round(-100 / (dec - 1));
    return am;
  }

  // American -> implied probability (0..1)
  function amToProb(am) {
    const d = amToDec(am);
    if (!d) return null;
    return 1 / d;
  }

  // decimal -> implied probability
  function decToProb(dec) {
    return 1 / dec;
  }

  // probability -> American
  function probToAm(p) {
    const d = 1 / p;
    return decToAm(d);
  }

  // vig (overround) for two legs
  function vig(pA, pB) {
    return pA + pB - 1;
  }

  // remove vig proportionally
  function removeVig2(pA, pB) {
    const total = pA + pB;
    return [pA / total, pB / total];
  }

  // net profit for cash bet
  function netProfit(stake, amOdds) {
    const dec = amToDec(amOdds);
    if (!dec) return NaN;
    return stake * (dec - 1);
  }

  // total payout (stake + profit)
  function payout(stake, amOdds) {
    const dec = amToDec(amOdds);
    if (!dec) return NaN;
    return stake * dec;
  }

  // free bet winnings (stake not returned)
  function creditWinnings(credit, amOdds) {
    const dec = amToDec(amOdds);
    if (!dec) return NaN;
    return Math.round(credit * (dec - 1) * 100) / 100;
  }

  // Kelly fraction for edge
  function kelly(prob, decOdds) {
    if (decOdds <= 1 || prob <= 0 || prob >= 1) return 0;
    const b = decOdds - 1;
    return (b * prob - (1 - prob)) / b;
  }

  // which is better: higher expected value
  function better(a, b) {
    return a.ev > b.ev ? a : b;
  }

  // odds gap in cents (American)
  function oddsGapCents(a, b) {
    return Math.abs(a - b);
  }

  return { amToDec, decToAm, amToProb, decToProb, probToAm, vig, removeVig2,
           netProfit, payout, creditWinnings, kelly, better, oddsGapCents };
})();

// Node export (browser: globalThis.Odds via <script>)
if (typeof module !== "undefined" && module.exports) module.exports = Odds;
if (typeof globalThis !== "undefined") globalThis.Odds = Odds;
