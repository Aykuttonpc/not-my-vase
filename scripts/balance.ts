// Plays whole games with an average player and prints how long each place takes. Usage: node scripts/balance.ts [games]
import { PLACES, seeded, thingOf } from '../src/data.ts';
import { billFor, nearest, offers } from '../src/economy.ts';
import { eventFor } from '../src/events.ts';
import { knockOf, newFall, playFall } from '../src/fall.ts';
import { makeLayout } from '../src/layout.ts';
import { bank, buyPlace, buyUp, endRound, helpOf, newSave, setupOf } from '../src/save.ts';

const GAMES = Number(process.argv[2] ?? 40), OFF = Number(process.argv[3] ?? 1.8), FLICK = Number(process.argv[4] ?? 0.45);
/** Seconds a knock takes besides the fall itself, and a round besides its knocks (result, shopping). */
const AROUND = 4.4, BETWEEN = 7;
const at: number[][] = PLACES.map(() => []), droughts: number[] = [], pays: number[][] = PLACES.map(() => []), stats = PLACES.map(() => ({ n: 0, smash: 0, land: [0, 0, 0] }));
let taskCoins = 0, coins = 0, firstBuy = 0;
for (let g = 0; g < GAMES; g++) {
  const rand = seeded(g + 1);
  let s = newSave(), time = 0, dry = 0, worst = 0, guard = 0;
  while (guard++ < 2000) {
    let clean = false, sum = 0;
    for (let t = 0; t < 3; t++) {
      const thing = thingOf(s.place, t), l = makeLayout(s.place, Math.floor(rand() * 1e9), null, thing.floats, thing.lag, eventFor(rand, s.knocks));
      const f = playFall(newFall(l, t, { tail: s.levels.tail, help: helpOf(s) }), rand, OFF, 6, rand() < 0.5 ? 0 : 1);
      const k = knockOf(f, rand() < FLICK);
      const p = bank(s, t, k, billFor(s.place, thing, k)), st = stats[s.place];
      st.n++; st.smash += f.smashed; st.land[f.landing]++;
      taskCoins += p.tasks.reduce((n, x) => n + x.pay, 0); coins += p.coins; sum += p.coins;
      s = p.save; clean ||= f.landing > 0; time += l.seconds + AROUND + (thing.bouncy ? 1 : 0);
    }
    pays[s.place].push(sum);
    s = endRound(s, clean, sum); time += BETWEEN;
    if (s.places === PLACES.length && s.rounds > 1 && s.mooned) break;
    let bought = false;
    // Buys what is offered, but starts saving once the next place is a few rounds away.
    for (;;) {
      const place = offers(s.places, setupOf(s)).find((o) => o.is === 'place');
      const next = nearest(s.coins, s.places, setupOf(s));
      if (next.cost > s.coins) break;
      if (next.is === 'place') { s = buyPlace(s)!; at[s.place].push(time / 60); bought = true; continue; }
      if (place && s.coins >= place.cost * 0.45 && s.coins - next.cost < place.cost * 0.45) break;
      s = buyUp(s, next.up)!; bought = true;
    }
    if (s.rounds === 1 && s.knocks === 3 && (bought || s.coins >= 25)) firstBuy++;
    // "Nothing to buy" means nothing affordable, not that the player chose to save.
    dry = bought || offers(s.places, setupOf(s)).some((o) => o.cost <= s.coins) ? 0 : dry + 1;
    worst = Math.max(worst, dry);
  }
  droughts.push(worst);
}
const mid = (a: number[], q = 0.5) => [...a].sort((x, y) => x - y)[Math.floor(a.length * q)] ?? NaN;
PLACES.forEach((p, i) => { const st = stats[i]; console.log(p.name.padEnd(8), i ? `reached at ${mid(at[i]).toFixed(1)} min (${mid(at[i], 0.1).toFixed(1)}-${mid(at[i], 0.9).toFixed(1)})` : 'start', ` round pays ${mid(pays[i])}`, ` smashed ${(st.smash / st.n).toFixed(1)}/${p.smashes}`, ` landings ${st.land.map((n) => `${Math.round((100 * n) / st.n)}%`).join(' ')}`); });
console.log(`rounds with nothing to buy in a row: usual ${mid(droughts)}, worst ${Math.max(...droughts)}; first round buys something: ${firstBuy}/${GAMES}; tasks bring ${Math.round((100 * taskCoins) / (taskCoins + coins))}% of coins`);
