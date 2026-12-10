// Quiet Fund - demo data. All figures are SAMPLE, not live.
// Works in browser (localStorage) and Node.js (in-memory fallback).

const DemoData = (() => {
  'use strict';

  const BOOKS = {
    draftkings:  { name: 'DraftKings',  color: '#1a7fff', recreational: true  },
    fanduel:     { name: 'FanDuel',     color: '#00c8f8', recreational: true  },
    betmgm:      { name: 'BetMGM',      color: '#c4a800', recreational: true  },
    caesars:     { name: 'Caesars',     color: '#6b2f8e', recreational: true  },
    betrivers:   { name: 'BetRivers',   color: '#e31837', recreational: true  },
    ballybet:    { name: 'Bally Bet',   color: '#0066cc', recreational: true  },
    espnbet:     { name: 'ESPN Bet',    color: '#d0021b', recreational: true  },
    hardrock:    { name: 'Hard Rock',   color: '#2d2d2d', recreational: true  },
    bet365:      { name: 'bet365',      color: '#0091da', recreational: false },
    fanatics:    { name: 'Fanatics',    color: '#ff6900', recreational: false },
  };

  const DEFAULT_BALANCES = {};
  for (const id of Object.keys(BOOKS)) DEFAULT_BALANCES[id] = 5000;

  const DEFAULT_LIMITS = {};
  for (const id of Object.keys(BOOKS)) DEFAULT_LIMITS[id] = { maxBet: 10000 };

  const DEFAULT_BONUSES = [
    { id: 'dk_deposit', bookId: 'draftkings', type: 'deposit_bonus',  amount: 1000, minDeposit: 5000,  status: 'available',  expiry: null },
    { id: 'dk_bet5',     bookId: 'draftkings', type: 'qualify_bets',   amount: 150,  minBet: 5,       status: 'available',  expiry: null },
    { id: 'fd_bet5',     bookId: 'fanduel',    type: 'qualify_bets',   amount: 250,  minBet: 5,       status: 'available',  expiry: null },
    { id: 'mgm_nosweat', bookId: 'betmgm',     type: 'no_sweat',       amount: 1500, minBet: 1500,    status: 'available',  expiry: null },
    { id: 'caesars_bet5',bookId: 'caesars',    type: 'qualify_bets',   amount: 200,  minBet: 5,       status: 'available',  expiry: null },
    { id: 'betrivers',   bookId: 'betrivers',  type: 'qualify_bets',   amount: 150,  minBet: 5,       status: 'available',  expiry: null },
    { id: 'bally',       bookId: 'ballybet',   type: 'qualify_bets',   amount: 100,  minBet: 5,       status: 'available',  expiry: null },
    { id: 'espnbet',     bookId: 'espnbet',    type: 'qualify_bets',   amount: 300,  minBet: 5,       status: 'available',  expiry: null },
    { id: 'hardrock',    bookId: 'hardrock',   type: 'qualify_bets',   amount: 120,  minBet: 5,       status: 'available',  expiry: null },
    { id: 'bet365',      bookId: 'bet365',     type: 'free_bet',       amount: 30,   minBet: 10,      status: 'available',  expiry: null },
    { id: 'fanatics',    bookId: 'fanatics',   type: 'qualify_bets',   amount: 150,  minBet: 5,       status: 'available',  expiry: null },
  ];

  const SAMPLE_FEED = [
    {
      id: 'm1', name: 'Michigan vs Ohio State', league: 'NCAAF', gameKey: 'michigan-ohiostate',
      start: '2026-12-09T19:00:00-05:00', mainline: true,
      lines: {
        draftkings:  { A: -140, B: +120 },
        fanduel:     { A: -130, B: +110 },
        betmgm:      { A: -135, B: +115 },
        caesars:     { A: -145, B: +125 },
      },
      spreads: { draftkings: -2.5, fanduel: -2.0, betmgm: -2.5, caesars: -3.0 },
    },
    {
      id: 'm2', name: 'Georgia vs Alabama', league: 'NCAAF', gameKey: 'georgia-alabama',
      start: '2026-12-09T16:00:00-05:00', mainline: true,
      lines: {
        draftkings:  { A: +105, B: -125 },
        fanduel:     { A: +115, B: -135 },
        betmgm:      { A: +110, B: -130 },
        espnbet:     { A: +120, B: -140 },
      },
      spreads: { draftkings: 1.5, fanduel: 2.0, betmgm: 1.5, espnbet: 2.5 },
    },
    {
      id: 'm3', name: 'Lakers vs Celtics', league: 'NBA', gameKey: 'lakers-celtics',
      start: '2026-12-03T19:30:00-05:00', mainline: true,
      lines: {
        draftkings:  { A: -155, B: +135 },
        fanduel:     { A: -150, B: +130 },
        caesars:     { A: -160, B: +140 },
        betrivers:   { A: -148, B: +128 },
      },
      spreads: { draftkings: -3.0, fanduel: -2.5, caesars: -3.5, betrivers: -2.5 },
    },
    {
      id: 'm4', name: 'Chiefs vs Bills', league: 'NFL', gameKey: 'chiefs-bills',
      start: '2026-12-10T20:00:00-05:00', mainline: true,
      lines: {
        draftkings:  { A: -110, B: -110 },
        fanduel:     { A: -108, B: -112 },
        betmgm:      { A: -112, B: -108 },
        espnbet:     { A: -105, B: -115 },
        hardrock:    { A: -115, B: -105 },
      },
      spreads: { draftkings: -1.5, fanduel: -1.0, betmgm: -1.5, espnbet: -2.0, hardrock: -1.0 },
    },
    {
      id: 'm5', name: 'Dodgers vs Yankees', league: 'MLB', gameKey: 'dodgers-yankees',
      start: '2026-12-11T19:00:00-05:00', mainline: true,
      lines: {
        draftkings:  { A: +130, B: -150 },
        fanduel:     { A: +140, B: -160 },
        caesars:     { A: +135, B: -155 },
        fanatics:    { A: +145, B: -165 },
      },
    },
    {
      id: 'm6', name: 'Rangers vs Oilers', league: 'NHL', gameKey: 'rangers-oilers',
      start: '2026-12-08T20:00:00-05:00', mainline: true,
      lines: {
        draftkings:  { A: +145, B: -165 },
        fanduel:     { A: +155, B: -175 },
        bet365:      { A: +150, B: -170 },
      },
    },
    {
      id: 'm7', name: 'Trojan QB passing yards', league: 'NCAAF', gameKey: 'troy-props',
      start: '2026-12-09T19:00:00-05:00', mainline: false,
      lines: {
        draftkings:  { A: -110, B: -110 },
        fanduel:     { A: -105, B: -115 },
      },
    },
    {
      id: 'm8', name: 'Super Bowl winner', league: 'NFL', gameKey: 'sb-winner',
      start: '2027-02-08T18:30:00-05:00', mainline: true,
      lines: {
        draftkings:  { A: +450, B: -600 },
        fanduel:     { A: +500, B: -700 },
        caesars:     { A: +475, B: -650 },
      },
    },
  ];

  // localStorage wrapper that degrades gracefully in Node
  function lsGet(key, fallback) {
    if (typeof localStorage !== 'undefined') {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    }
    return fallback;
  }
  function lsSet(key, val) {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(val));
  }

  function getFeed() { return SAMPLE_FEED; }
  function getBooks() { return BOOKS; }
  function getBonuses() { return DEFAULT_BONUSES; }

  function getBalances() {
    return lsGet('qf_balances', { ...DEFAULT_BALANCES });
  }
  function saveBalances(bals) { lsSet('qf_balances', bals); }

  function getSavedBonuses() {
    return lsGet('qf_bonuses', DEFAULT_BONUSES);
  }
  function saveBonuses(bonuses) { lsSet('qf_bonuses', bonuses); }

  function getSavedBets() {
    return lsGet('qf_bets', []);
  }
  function saveBets(bets) { lsSet('qf_bets', bets); }

  function getBankroll() {
    return lsGet('qf_bankroll', { total: 10000, dk: 5000, fd: 2000, mgm: 2000, reserve: 1000 });
  }
  function saveBankroll(b) { lsSet('qf_bankroll', b); }

  return { getFeed, getBooks, getBonuses, getBalances, saveBalances,
           getSavedBonuses, saveBonuses, getSavedBets, saveBets, getBankroll, saveBankroll };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = DemoData;
if (typeof globalThis !== 'undefined') globalThis.DemoData = DemoData;
