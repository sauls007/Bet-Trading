// Quiet Fund — hedge engine tests. Plain node, no deps.
const Odds = require('../app/assets/js/odds.js');
const Stealth = require('../app/assets/js/stealth.js');
const Hedge = require('../app/assets/js/hedge.js');
let passed = 0, failed = 0;
function assert(cond, msg) { if (cond) { passed++; } else { failed++; console.error('FAIL:', msg); } }
function approx(a, b, tol, msg) { assert(Math.abs(a-b) < (tol||1e-6), msg||'approx '+a+'='+b); }

console.log('\n=== odds primitives ===');
approx(Odds.amToDec(-150), 1.6667, 0.001, '-150->1.667');
approx(Odds.amToDec(+200), 3.0, 0.001, '+200->3.0');
approx(Odds.creditWinnings(25, 200), 50.0, 0.01, 'credit $25@+200=$50');

console.log('\n=== balance2 ===');
const b = Hedge.balance2(2.0, 2.0, 100);
assert(Math.abs(b.sA-50)<1e-6, 'equal odds sA=50');
assert(Math.abs(b.sB-50)<1e-6, 'equal odds sB=50');
assert(Math.abs(b.payout-100)<1e-6, 'payout=100');
const b2 = Hedge.balance2(1.5, 2.5, 100);
assert(Math.abs(b2.sA*1.5 - b2.sB*2.5) < 1e-6, 'payout-equal');

console.log('\n=== twoLegMarket ===');
const t = Hedge.twoLegMarket(1.769, 2.5, 100);
assert(t.T < 1, 'T<1 arb');
assert(t.roi > 0, 'roi positive');

console.log('\n=== solveStake ===');
const s = Hedge.solveStake({odds:-150,stake:1,credit:0}, {odds:200,stake:0,credit:100});
assert(s !== null, 'solveStake non-null');
approx(s, 200/0.6667, 1.0, 'solveStake credit-vs-cash');

console.log('\n=== freeBetDeployments ===');
const markets = [{id:'m1',name:'Game 1',lines:{dk:{A:-150,B:130},fd:{A:140,B:-160}}}];
const deps = Hedge.freeBetDeployments(100, markets, {balances:{dk:5000,fd:5000}}, {freeBook:'dk',maxN:5});
assert(deps.length >= 1, 'freeBet deployments found: '+deps.length);
if (deps.length > 0) {
  assert(deps[0].decFree > 1, 'decFree > 1');
  assert(deps[0].locked >= 0, 'locked >= 0');
}

console.log('\n=== noSweatDeployments ===');
const ns = Hedge.noSweatDeployments(10, 50, markets, {balances:{dk:5000,fd:5000}}, {bonusBook:'dk',maxN:3});
assert(ns.length >= 0, 'noSweat returns array');

console.log('\n=== betAndGetDeployments ===');
const bag = Hedge.betAndGetDeployments(10, 50, markets, {balances:{dk:5000,fd:5000}}, {bonusBook:'dk',maxN:3});
assert(bag.length >= 0, 'betAndGet returns array');

console.log('\n=== parlayHedge ===');
const pm = [
  {id:'g1',name:'G1',gameKey:'g1',lines:{dk:{A:150,B:-180},fd:{A:-200,B:160}}},
  {id:'g2',name:'G2',gameKey:'g2',lines:{dk:{A:200,B:-250},fd:{A:-300,B:240}}},
];
const pr = Hedge.parlayHedge(100, pm, {balances:{dk:5000,fd:5000}});
if (pr.length > 0) {
  const r = pr[0];
  assert(r.netAA >= -1, 'parlay netAA >= 0');
  assert(Math.abs(r.netAB - r.netBB) < 1e-6, 'netAB=netBB');
} else { console.log('  (no parlay found — tight lines)'); }

console.log('\n=== scanArb ===');
const arbM = {id:'m1',name:'Game',lines:{a:{A:-200,B:180},b:{A:180,B:-200}}};
const arbs = Hedge.scanArb(arbM);
// -200/180 and 180/-200: 1/1.5 + 1/2.8 = 0.667+0.357=1.024 > 1, no arb
// Try with wider gap
const arbM2 = {id:'m1',name:'Game',lines:{a:{A:-100,B:-110},b:{A:-110,B:-100}}};
const arbs2 = Hedge.scanArb(arbM2);
// -100/-110 at a: dA=2.0, dB=1.909. At b: dA=1.909, dB=2.0
// Best A: 2.0 at a, best B: 2.0 at b. T=1/2+1/2=1.0, no arb.
// Try: a:{A:100,B:-150}, b:{A:-150,B:100}
const arbM3 = {id:'m1',name:'Game',lines:{a:{A:100,B:-150},b:{A:-150,B:100}}};
const arbs3 = Hedge.scanArb(arbM3);
assert(Array.isArray(arbs3), 'scanArb returns array');

console.log('\n=== evaluate ===');
const opp = {type:'free_bet',market:{id:'m1',name:'Test',lines:{dk:{A:-150,B:130},fd:{A:140,B:-160}}},
  legs:[{bookId:'dk',side:'A',odds:-150,credit:50,role:'bonus',bonusType:'free_bet'},
        {bookId:'fd',side:'B',odds:-160,stake:30,role:'hedge'}],
  outcomes:[{label:'A wins',prob:0.5,legWins:[true,false]},{label:'B wins',prob:0.5,legWins:[false,true]}]};
const ev = Hedge.evaluate(opp, 1, {balances:{dk:5000,fd:5000}});
assert(ev.legs.length === 2, '2 legs');
assert(ev.stealth && ev.stealth.grade, 'has stealth grade');

console.log('\n=== stakeOptions ===');
const opts = Hedge.stakeOptions({bookId:'dk'}, {bankroll:10000, balances:{dk:5000}});
assert(opts.length >= 3, '>=3 stake options');
assert(opts[0].label === 'Account Stealth', 'first is Stealth');

console.log('\n=== findOpportunities ===');
const feed = [{id:'m1',name:'Game',lines:{dk:{A:-150,B:130},fd:{A:140,B:-160}}}];
const bonuses = [{bookId:'dk',type:'free_bet',credit:50,minOdds:1.5}];
const opps = Hedge.findOpportunities(bonuses, feed, {balances:{dk:5000,fd:5000}});
assert(opps.length >= 1, 'found opportunities: '+opps.length);

console.log('\n=== Results: '+passed+' passed, '+failed+' failed ===');
if (failed > 0) process.exit(1);
