import AsyncStorage from '@react-native-async-storage/async-storage';
import { TitanOne_400Regular } from '@expo-google-fonts/titan-one/400Regular';
import { Canvas, useFrame } from '@react-three/fiber';
import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, Easing, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AskNudge, DailyCard, DailyResult, Stickers, Tasks, Toast } from './src/Extras';
import { LifeBox, SHOP_H, SaleBox, ShopSheet, type Sale, type ShopTab } from './src/Shop';
import { Offer as Deal } from './src/Offer';
import { freeTry } from './src/deal';
import { dayOf, dropOf, medalOf, scoreOf, shareText, totalOf, visit, type Score } from './src/daily';
import { LAST, PLACES, short, thingOf } from './src/data';
import { billFor, chainOf, nearest, noLevels, roundPay, upOf, type Offer } from './src/economy';
import { COIN, EVENTS, GOLD, PRIZES, eventFor } from './src/events';
import { STEP, isPerfect, knockOf, mostOf, newFall, steer, stepFall, windOn, type Fall, type Happening, type Knock } from './src/fall';
import { makeLayout, windAt, type Layout } from './src/layout';
import { LOOKS, PACK, lookOf, type Look } from './src/looks';
import { COINS, STARTER, coinsIn, untried, grant, lookFor, skuOf } from './src/store';
import { useTill } from './src/useTill';
import { brag, More } from './src/More';
import { goodMoment } from './src/review';
import { Badges, Count, Near } from './src/Badges';
import { nearOf, readyIn, rowsOf, takeBadge } from './src/badges';
import { plan } from './src/nudge';
import { drew, due, newPace, shouldWait } from './src/pace';
import { flick, newPush, slide, tick, type Push } from './src/push';
import { askNudges, setNudges } from './src/remind';
import { bank, buyLook, buyPlace, buyUp, canRebirth, dailyDone, endRound, helpOf, newSave, readSave, rebirth, setupOf, type Save } from './src/save';
import { play, playSmash, setSound, startSound } from './src/sound';
import { sayOf } from './src/tasks';
import { AQUA, Arrow, Bar, Btn, COBALT, CORAL, Coin, Cross, DIM, GREEN, Gauge, House, Hud, INK, Logo, NATIVE, Outlined, PINK, Paw, Pay, PopIn, Pops, Pulse, Receipt, Round, SUN, Speaker, font, type HudRef, type PopsRef } from './src/ui';
import { makeWorld, type World } from './src/world';

const WEB_FONTS: Record<string, number> = Platform.OS === 'web' ? { TitanOne_400Regular } : {};
const SAVE_KEY = 'save', SOUND_KEY = 'sound';
let buzzedAt = 0;
const buzz = (kind: 'light' | 'heavy' | 'good') => {
  const now = Date.now();
  if (Platform.OS === 'web' || (kind !== 'good' && now - buzzedAt < 55)) return;
  buzzedAt = now;
  (kind === 'good' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync(kind === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Heavy)).catch(() => {});
};
const money = (n: number) => `$${n < 1e9 ? n.toLocaleString('en-US') : short(n)}`;

type Phase = 'load' | 'home' | 'push' | 'fall' | 'land' | 'result' | 'daily';
type Done = { thing: number; knock: Knock; coins: number; bill: number; first: boolean };
type End = { coins: number; bill: number; best: Done; place: number; record: boolean };
type Game = {
  phase: Phase; place: number; thing: number; day: number | null; push: Push | null; fall: Fall | null; layout: Layout | null; done: Done[];
  owed: number; freeze: number; slow: number; paused: boolean; wind: number; called: number; clock: number; landedAt: number;
  hand: { x: number; y: number; at: number; speed: number; fresh: boolean }; timers: { left: number; run: () => void }[];
};
const newGame = (): Game => ({ phase: 'load', place: 0, thing: 0, day: null, push: null, fall: null, layout: null, done: [], owed: 0, freeze: 0, slow: 0, paused: false, wind: 0, called: 0, clock: 0, landedAt: 0, hand: { x: 0, y: 0, at: 0, speed: 0, fresh: false }, timers: [] });

export default function App() {
  useFonts(WEB_FONTS);
  return <SafeAreaProvider><StatusBar style="light" /><Play /></SafeAreaProvider>;
}

function Loop({ world, onFrame }: { world: World; onFrame: (dt: number) => void }) {
  const pace = useRef(newPace());
  useFrame(({ gl, scene }, dt) => {
    onFrame(Math.min(dt, 0.1));
    const began = performance.now(), p = pace.current;
    if (!scene.fog) world.attach(scene);
    if (!due(p, began)) return;
    const wait = shouldWait(p);
    gl.render(scene, world.camera);
    // Without this the phone queues pictures faster than it draws them, and the finger feels late.
    if (wait) { const context = gl.getContext(); context.finish(); context.getError(); }
    const now = performance.now();
    drew(p, now, wait ? now - began : null);
    if (p.drawn <= 3) console.log(`picture ${p.drawn}: ${Math.round(now - began)} ms`);
  }, 1);
  return <primitive object={world.root} />;
}

function Play() {
  const { width, height } = useWindowDimensions(), inset = useSafeAreaInsets();
  const world = useMemo(makeWorld, []);
  const ref = useRef<Game | null>(null); ref.current ??= newGame();
  const g = ref as { current: Game };
  const [save, setSave] = useState(newSave), purse = useRef(save);
  const [phase, setPhase] = useState<Phase>('load');
  const [teeter, setTeeter] = useState(0), [touched, setTouched] = useState(false), [paused, setPaused] = useState(false);
  const [last, setLast] = useState<Done | null>(null), [end, setEnd] = useState<End | null>(null), [score, setScore] = useState<{ day: number; score: Score; coins: number } | null>(null);
  const [panel, setPanel] = useState<'shop' | 'tasks' | 'stickers' | 'life' | 'badges' | null>(null), [tab, setTab] = useState<ShopTab>('ups'), [lent, setLent] = useState<Look | null>(null), [tried, setTried] = useState<Look>('tux');
  const [sale, setSale] = useState<Sale | null>(null), [sound, setSoundOn] = useState(true), [today, setToday] = useState(() => dayOf(new Date()));
  const [loaded, setLoaded] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string; pay: number }[]>([]);
  const pops = useRef<PopsRef>(null), hud = useRef<HudRef>(null), wipe = useRef(new Animated.Value(0)).current, ids = useRef(0), spot = useRef({ x: 0, y: 0 }).current;
  const [wipeColor, setWipeColor] = useState(CORAL);

  const go = (p: Phase) => { g.current.phase = p; setPhase(p); };
  const later = (left: number, run: () => void) => { g.current.timers.push({ left, run }); };
  const keep = (s: Save) => { purse.current = s; setSave(s); AsyncStorage.setItem(SAVE_KEY, JSON.stringify(s)).catch(() => {}); };
  const remind = (s: Save) => { setNudges(s.nudge === 'on' ? plan(new Date(), dayOf(new Date()), s.streak, nearOf(s)) : []).catch(() => {}); };
  /** A stripe of colour hides the cut between two scenes. */
  const cut = (color: string, run: () => void) => {
    setWipeColor(color); wipe.setValue(0);
    Animated.timing(wipe, { toValue: 1, duration: 460, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }).start();
    later(0.2, run);
  };

  const scenery = (s: Save) => { world.setPlace(s.place, s.twist === 'night'); world.setThing(0, s.twist === 'giant'); };
  const homeShift = Math.min(0.42, (278 + inset.bottom) / height * 0.62), shopShift = Math.max(0.3, 1 - ((height - SHOP_H - inset.bottom + 62) / height) * 1.02);
  useEffect(() => { world.fit(width / height, homeShift, shopShift); }, [world, width, height, homeShift, shopShift]);

  const goHome = () => { const now = g.current; now.timers = []; now.push = now.fall = null; now.day = null; now.done = []; setEnd(null); setScore(null); setLast(null); setPanel(null); setLent(null); world.dress(purse.current.look, purse.current.bell); setToday(dayOf(new Date())); scenery(purse.current); world.go('home', 0); go('home'); };

  /** Puts the next thing on the shelf. */
  const ready = (thing: number) => {
    const now = g.current, s = purse.current, own = now.day === null, twist = own ? s.twist : null, day = now.day;
    now.thing = thing; now.fall = null; now.push = newPush(own ? helpOf(s) : 0);
    now.layout = day === null ? makeLayout(now.place, Math.floor(Math.random() * 1e9), twist, thingOf(now.place, thing).floats, thingOf(now.place, thing).lag, eventFor(Math.random, s.knocks)) : dropOf(day).layout;
    const probe = newFall(now.layout, thing, { twist, tail: own ? s.levels.tail : 0, help: own ? helpOf(s) : 0 });
    world.setPlace(now.place, twist === 'night'); world.setThing(thing, twist === 'giant'); world.setLayout(now.layout, probe.ring, !!probe.thing.paints);
    world.go('shelf', 0); now.hand.fresh = false;
    setTouched(false); setTeeter(0); setLast(null); go('push');
  };
  const start = (day: number | null = null, look: Look | null = null) => {
    if (look) keep({ ...purse.current, tried: [...purse.current.tried, look] });
    const now = g.current, s = purse.current;
    now.timers = []; now.day = day; now.done = []; now.place = day === null ? s.place : dropOf(day).place;
    play('tap'); buzz('light');
    cut(PLACES[now.place].color, () => { setLent(look); world.dress(look ?? s.look, s.bell); setEnd(null); setScore(null); setPanel(null); ready(day === null ? 0 : dropOf(day).thing); });
  };

  const letGo = () => {
    const now = g.current, p = now.push!, s = purse.current, own = now.day === null;
    const f = newFall(now.layout!, now.thing, { start: world.swing, twist: own ? s.twist : null, tail: own ? s.levels.tail : 0, help: own ? helpOf(s) : 0 });
    now.fall = f; now.owed = 0; now.wind = 0; now.called = 0;
    // The one official try counts from here, so closing the app halfway does not buy a second one.
    if (now.day !== null) keep({ ...s, daily: { day: now.day, score: { ...scoreOf(p, f), smashed: 0, landing: 0 } } });
    world.go('fall', 0.5); go('fall');
    if (p.done === 'perfect') { play('perfect'); buzz('good'); pops.current?.show(width / 2, height * 0.5, 'PERFECT FLICK!', SUN, 30); now.freeze = 0.07; }
    else { play('flick'); buzz('light'); pops.current?.show(width / 2, height * 0.5, p.done === 'early' ? 'A BIT EARLY' : 'OFF IT GOES', '#fff', 22); }
  };

  const landed = (f: Fall) => {
    const now = g.current, s = purse.current, knock = knockOf(f, now.push!.done === 'perfect');
    const bill = billFor(now.place, f.thing, knock), perfect = isPerfect(knock);
    let done: Done = { thing: now.thing, knock, coins: 0, bill, first: false };
    if (now.day === null) {
      const paid = bank(s, now.thing, knock, bill);
      done = { ...done, coins: paid.coins, first: paid.first }; now.done.push(done);
      const all = now.done.length === 3 ? endRound(paid.save, now.done.some((d) => d.knock.landing > 0), now.done.reduce((n, d) => n + d.coins, 0)) : paid.save;
      keep(all);
      if (paid.tasks.length) setToasts((l) => [...l, ...paid.tasks.map((t) => ({ id: ++ids.current, text: sayOf(t.slot, t.task), pay: t.pay }))]);
    } else {
      const result = scoreOf(now.push!, f), coins = Math.round(medalOf(totalOf(result)).rounds * roundPay(s.places - 1, setupOf(s)));
      const next = dailyDone({ ...s, streak: visit(s.streak, now.day) }, now.day, result, coins);
      done.coins = coins; keep(next); remind(next); setScore({ day: now.day, score: result, coins });
    }
    now.landedAt = now.clock; world.go('land', 0.32); go('land');
    play(f.landing === 2 ? 'big' : f.landing || f.thing.explodes ? 'clean' : 'plain'); buzz(f.landing ? 'good' : 'heavy');
    if (f.landing) later(0.45, () => play('coins'));
    if (perfect) now.slow = 0.75;
    now.freeze = f.landing === 2 ? 0.1 : f.landing ? 0.05 : 0;
    later(0.12, () => setLast(done));
    if (perfect) later(1.55, () => { world.go('close', 0); play('meow'); });
    later(perfect ? 3.3 : f.landing ? 1.95 : 1.7, next);
  };
  const next = () => {
    const now = g.current; now.timers = [];
    if (now.day !== null) { cut(SUN, () => { setLast(null); world.go('cat', 0); world.party(70); go('daily'); }); return; }
    if (now.done.length < 3) { const i = now.done.length; cut(PLACES[now.place].color, () => ready(i)); return; }
    const best = [...now.done].sort((a, b) => b.coins - a.coins)[0], coins = now.done.reduce((n, d) => n + d.coins, 0);
    const record = purse.current.rounds > 1 && coins >= purse.current.best;
    setEnd({ coins, bill: now.done.reduce((n, d) => n + d.bill, 0), best, place: now.place, record });
    cut(COBALT, () => { setLast(null); now.fall = null; world.go('cat', 0); go('result'); if (record || isPerfect(best.knock)) goodMoment(() => now.phase === 'result' && now.done.includes(best)); });
  };

  const tell = (e: Happening, f: Fall) => {
    world.happen(e, f);
    const s = purse.current, own = g.current.day === null, bonus = chainOf(own ? s.levels : noLevels());
    if (e.is === 'smash' || e.is === 'soft') {
      hud.current?.chain(e.chain, mostOf(f), bonus);
      world.where(spot);
      if (e.is === 'smash') { playSmash(e.chain); buzz('light'); g.current.freeze = 0.032; pops.current?.show(spot.x * width + 34, spot.y * height - 46, `+${Math.round(bonus * 100)}%`, ['#FFFFFF', SUN, '#FFA63D', '#FF9ACB'][Math.min(3, e.chain >> 1)], 21 + Math.min(9, e.chain) * 1.4); }
      else { play('soft'); buzz('light'); if (!f.thing.tough) pops.current?.show(spot.x * width, spot.y * height - 40, 'OOF', '#C9E4FF', 22); }
    } else if (e.is === 'coin') { play('tap', 0.5); buzz('light'); if (f.coins % 5 === 0) { world.where(spot); pops.current?.show(spot.x * width, spot.y * height - 46, `${f.coins} COINS!`, SUN, 24); } }
    else if (e.is === 'turn') { hud.current?.chain(e.chain, mostOf(f), bonus); play('perfect', 0.8); buzz('good'); g.current.freeze = 0.05; pops.current?.show(width / 2, height * 0.3, 'SHARP TURN! +10%', SUN, 28); }
    else if (e.is === 'near') { play('gust', 0.9); buzz('light'); pops.current?.show(width / 2, height * 0.3, 'SO CLOSE!', '#fff', 24); }
    else if (e.is === 'bonk') { hud.current?.chain(e.chain, mostOf(f), bonus); play('soft'); buzz('heavy'); g.current.freeze = 0.06; pops.current?.show(width / 2, height * 0.3, f.thing.tough ? 'SMASHED THROUGH!' : 'BONK!', '#FF9ACB', 30); }
    else if (e.is === 'burst') { play('burst'); buzz('heavy'); g.current.freeze = 0.09; }
    else if (e.is === 'hop') { play('hop'); buzz('heavy'); world.where(spot); pops.current?.show(width / 2, height * 0.32, 'ONE MORE BOUNCE!', SUN, 24); }
    else landed(f);
  };

  const frame = (real: number) => {
    const now = g.current;
    if (now.paused) { world.frame(0, now.push, now.fall, 0); return; }
    now.clock += real;
    if (now.timers.length) { const ripe = now.timers.filter((t) => (t.left -= real) <= 0); if (ripe.length) { now.timers = now.timers.filter((t) => t.left > 0); for (const t of ripe) t.run(); } }
    let dt = real;
    if (now.freeze > 0) { now.freeze -= real; dt = real * 0.05; } else if (now.slow > 0) { now.slow -= real; dt = real * 0.3; }
    const p = now.push, f = now.fall;
    if (now.phase === 'push' && p) {
      if (performance.now() - now.hand.at > 60) now.hand.speed = 0;
      tick(p, dt, now.hand.speed);
      if (p.done) letGo();
    } else if (now.phase === 'fall' && f) {
      // The very first fall starts slowly, so there is time to notice the steering.
      now.owed += dt * (purse.current.knocks === 0 && f.u < 0.24 ? 0.45 : 1);
      while (now.owed >= STEP && !f.over) { stepFall(f); now.owed -= STEP; if (f.news.length) { for (const e of f.news) tell(e, f); f.news.length = 0; } }
      const wind = f.over || f.hop >= 0 || f.thing.windproof ? 0 : Math.sign(windOn(f) || windAt(f.layout, f.u + 0.45 / f.layout.seconds));
      // The call comes a moment before the first hole, while there is still time to get ready.
      const w = f.layout.walls, k = w.findIndex((it, i) => i >= now.called && it.sharp);
      if (k > 0 && f.u > w[k - 1].u - 0.14 / f.layout.seconds) { now.called = k + 1; play('gust', 0.8); hud.current?.turn(Math.sign(w[k].x)); }
      if (wind !== now.wind) { now.wind = wind; hud.current?.wind(wind); if (wind) play('gust', 0.7); }
    }
    world.frame(dt, now.push, now.fall, now.phase === 'fall' ? now.owed : 0);
  };

  const reach = (Math.max(0.6 * (width / height), 0.352) * 9 * 2 * 1.3) / width;
  const down = (e: GestureResponderEvent) => {
    const now = g.current, h = now.hand;
    h.x = e.nativeEvent.pageX; h.y = e.nativeEvent.pageY; h.at = performance.now(); h.speed = 0; h.fresh = !!now.push && now.push.at >= 0;
    if (now.phase === 'land' && now.clock - now.landedAt > 0.75 && now.timers.length) next();
  };
  const move = (e: GestureResponderEvent) => {
    const now = g.current, h = now.hand, x = e.nativeEvent.pageX, y = e.nativeEvent.pageY, at = performance.now(), dx = x - h.x, dy = y - h.y;
    h.speed = Math.hypot(dx, dy) / width / Math.max(0.008, (at - h.at) / 1000); h.x = x; h.y = y; h.at = at;
    if (now.paused) return;
    if (now.phase === 'push' && now.push) {
      if (now.push.at >= 0) { if (h.speed > 0.9) flick(now.push); return; }
      if (!touched && now.push.slide === 0) setTouched(true);
      if (slide(now.push, (dy + Math.abs(dx) * 0.5) / (height * 0.24))) { play('creak'); buzz('light'); setTeeter(++ids.current); }
    } else if (now.phase === 'fall' && now.fall) steer(now.fall, dx * reach);
  };
  // A plain tap is a fine flick too.
  const up = () => { const p = g.current.push; if (g.current.phase === 'push' && p && p.at >= 0 && g.current.hand.fresh) flick(p); };

  useEffect(() => {
    startSound();
    AsyncStorage.getItem(SOUND_KEY).then((v) => { if (v === 'off') { setSoundOn(false); setSound(false); } }).catch(() => {});
    AsyncStorage.getItem(SAVE_KEY).catch(() => null).then((text) => {
      const s = readSave(text); purse.current = s; setSave(s); setTried(s.look); world.dress(s.look, s.bell); remind(s); setLoaded(true);
      g.current.place = s.place; goHome();
    });
    const sub = AppState.addEventListener('change', (state) => {
      const now = g.current;
      if (state === 'active') setToday(dayOf(new Date()));
      else if (now.phase === 'push' || now.phase === 'fall') { now.paused = true; setPaused(true); }
    });
    if (Platform.OS === 'web') (globalThis as Record<string, unknown>).__vase = { g, purse, world, keep, start, goHome, setEnd, go };
    return () => sub.remove();
  }, []);
  const resume = () => {
    const now = g.current, p = now.push;
    // A teeter that was cut off starts again; nobody can hit a moment they did not see.
    if (now.phase === 'push' && p && p.at >= 0) { p.at = 0; p.armed = false; setTeeter(++ids.current); }
    now.paused = false; setPaused(false); play('tap');
  };
  useEffect(() => { if (!toasts.length) return; const t = setTimeout(() => setToasts((l) => l.slice(1)), 2300); return () => clearTimeout(t); }, [toasts]);

  const openShop = (t: ShopTab = 'ups') => { play('tap'); till.look(); setTab(t); setTried(purse.current.look); setPanel('shop'); world.go('cat', 0.4); };
  const closeShop = () => { play('tap'); world.dress(purse.current.look, purse.current.bell); setPanel(null); world.go(g.current.phase === 'home' ? 'home' : 'cat', 0.35); };
  const cheer = (n = 40) => { play('buy'); buzz('good'); world.nod(); world.party(n); };
  const moved = (s: Save) => { keep(s); scenery(s); cheer(110); play('meow'); };
  const upgrade = (id: Parameters<typeof buyUp>[1]) => { const s = buyUp(purse.current, id); if (s) { keep(s); cheer(); } };
  const purchase = (o: Offer) => { if (o.is === 'up') upgrade(o.up); else { const s = buyPlace(purse.current); if (s) moved(s); } };
  const wear = (s: Save) => { keep(s); world.dress(s.look, s.bell); setTried(s.look); cheer(80); };
  const till = useTill(loaded, async (sku, asked, id) => {
    const s = grant(purse.current, sku, id), look = lookFor(sku);
    if (s !== purse.current) keep(s);
    if (asked && look) { wear({ ...purse.current, look }); setSale(null); } else if (asked) { setSale(null); cheer(120); }
    // keep() swallows a failed write; the receipt may only be finished once the goods are really saved.
    await AsyncStorage.setItem(SAVE_KEY, JSON.stringify(purse.current));
  });
  const sell = (sku: string, name: string, usd: string, what: string, look: Look) => { play('tap'); till.hush(); setSale({ sku, name, usd, what, look }); };
  const takeLook = (id: Look) => {
    const s = purse.current, info = lookOf(id);
    if (s.looks.includes(id)) { wear({ ...s, look: id }); return; }
    if (info.price && 'usd' in info.price) { sell(skuOf(id), info.name, info.price.usd, 'A new look for the cat.', id); return; }
    const next = buyLook(s, id); if (next) wear(next);
  };
  const takeCoins = (sku: string) => {
    const pack = COINS.find((c) => c.sku === sku), s = purse.current;
    if (pack) sell(sku, pack.name, pack.usd, `${short(coinsIn(s, pack.rounds))} coins. They never run out.`, s.look);
    else sell(sku, STARTER.name, STARTER.usd, `Chef Whoops and ${short(coinsIn(s, STARTER.rounds))} coins, together for less.`, STARTER.look);
  };
  const deal = phase !== 'result' ? null : lent ? (save.looks.includes(lent) ? null : lent) : freeTry(save.rounds, untried(save)) as Look | undefined;
  const takePack = () => sell(PACK.sku, PACK.name, PACK.usd, PACK.what, 'king');
  const flipSound = () => { const v = !sound; setSoundOn(v); setSound(v); AsyncStorage.setItem(SOUND_KEY, v ? 'on' : 'off').catch(() => {}); if (v) play('tap'); };
  const share = () => { const d = purse.current.daily; play('tap'); brag(shareText(d.day, d.score)); };
  const daily = () => { const d = dayOf(new Date()); setToday(d); if (purse.current.daily.day === d) share(); else start(d); };
  const take = (id: string) => {
    const got = takeBadge(purse.current, id);
    if (!got) return;
    keep(got.save); setToasts((l) => [...l, { id: ++ids.current, text: `${got.row.name} badge`, pay: got.row.pay }]); play('meow'); buzz('good');
  };
  const answer = async (yes: boolean) => { play('tap'); const on = yes && await askNudges().catch(() => false), s: Save = { ...purse.current, nudge: on ? 'on' : 'off' }; keep(s); remind(s); };
  const travel = (by: number) => { const s = purse.current, to = s.place + by; if (to < 0) return; if (to >= s.places) { openShop(); return; } play('tap'); const n = { ...s, place: to }; keep(n); scenery(n); world.go('home', 0); };

  const place = PLACES[phase === 'home' || phase === 'load' ? save.place : g.current.place], thing = thingOf(g.current.place, g.current.thing), fresh = save.knocks < 3, event = g.current.layout?.event ?? null, special = event && EVENTS[event];
  const offer = phase === 'result' ? nearest(save.coins, save.places, setupOf(save)) : null, reborn = canRebirth(save), pad = inset.bottom + 14;
  const offerName = offer ? (offer.is === 'up' ? `${upOf(offer.up).name} ${save.levels[offer.up] + 1}` : PLACES[offer.place].name) : '', offerColor = offer ? (offer.is === 'up' ? upOf(offer.up).color : PLACES[offer.place].color) : AQUA;
  const purseBox = <View accessible accessibilityLabel={`${short(save.coins)} coins`} style={s.purse}><Coin size={26} /><Text style={s.purseText}>{short(save.coins)}</Text></View>;
  return (
    <View style={s.root}>
      <View style={StyleSheet.absoluteFill}><Canvas flat camera={world.camera}><Loop world={world} onFrame={frame} /></Canvas></View>
      {(phase === 'push' || phase === 'fall' || phase === 'land') && <View style={StyleSheet.absoluteFill} testID="pad" onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={down} onResponderMove={move} onResponderRelease={up} />}

      {phase === 'push' && (
        <>
          <View pointerEvents="box-none" style={[s.top, { top: inset.top + 8 }]}>
            {save.knocks ? <Round name="Home" color={place.dark} onPress={() => { play('tap'); goHome(); }}><House /></Round> : <View style={{ width: 48 }} />}
            {g.current.day === null ? <View pointerEvents="none" style={s.trio}>{place.things.map((t, i) => <View key={t.name} style={[s.chip, i === g.current.thing && s.chipOn, i < g.current.thing && { opacity: 0.45 }]}><Text style={{ fontSize: i === g.current.thing ? 25 : 18 }}>{t.emoji}</Text></View>)}</View> : <View style={s.dayTag}><Text style={[font, { color: '#fff', fontSize: 17 }]}>{`DAILY DROP #${g.current.day}`}</Text></View>}
            {purseBox}
          </View>
          <View pointerEvents="none" style={[s.name, { top: inset.top + 66 }]}>
            <Outlined text={thing.name.toUpperCase()} thick={3} edge={place.dark} style={{ ...font, fontSize: 34, lineHeight: 42, color: '#fff', textAlign: 'center' }} />
            <View style={[s.where, { backgroundColor: place.dark }]}><Text style={s.whereText}>{`${place.name}  •  ${place.height}`}</Text></View>
            {special && <Text style={[s.note, { backgroundColor: special.color, color: '#fff' }]}>{`${special.name}: ${special.what}`}</Text>}
            {!special && (thing.note || g.current.thing === 0) && !(fresh && g.current.thing === 0) && <Text style={[s.note, { backgroundColor: SUN }]}>{thing.note ?? place.hint}</Text>}
          </View>
          <View pointerEvents="none" style={[s.low, { bottom: pad + 14 }]}>
            {teeter ? <PopIn key={teeter} style={{ alignItems: 'center', gap: 16 }}><Outlined text="FLICK ON GREEN!" thick={3} edge={INK} style={{ ...font, fontSize: 31, lineHeight: 38, color: SUN }} /><Gauge width={Math.min(360, width - 32)} help={g.current.day === null ? helpOf(save) : 0} /></PopIn>
              : <Outlined text="DRAG DOWN TO PUSH" thick={3} edge={INK} style={{ ...font, fontSize: 27, lineHeight: 34, color: '#fff' }} />}
          </View>
          {!touched && <Ghost height={height} many={fresh} />}
        </>
      )}
      {phase === 'fall' && <Hud ref={hud} top={inset.top + 10} most={g.current.layout?.count ?? 12} tags={event === 'goals' ? g.current.layout!.goals.map((a) => ({ text: PRIZES[a.prize!].name, color: PRIZES[a.prize!].color, left: a.x < 0 })) : []} label={event && event !== 'goals' ? { text: EVENTS[event].name.toUpperCase(), color: EVENTS[event].color } : undefined} />}
      {phase === 'fall' && save.knocks === 0 && <SteerHint width={width} bottom={pad + 26} />}
      <Pops ref={pops} />
      {phase === 'land' && last && <Landing done={last} place={g.current.place} daily={g.current.day !== null} width={width} top={inset.top + 26} bottom={pad} twist={save.twist === 'tiny'} />}

      {phase === 'result' && end && panel !== 'shop' && (
        <>
          <View pointerEvents="none" style={[s.top, { top: inset.top + 8 }]}>{purseBox}</View>
          <View style={[s.end, { paddingBottom: pad }]}>
            <View style={s.endTop}>
              <View style={{ flex: 1 }}><Text style={s.dim}>{end.record ? 'NEW BEST ROUND!' : 'YOU EARNED'}</Text><View style={s.line}><Coin size={38} /><Text numberOfLines={1} adjustsFontSizeToFit style={s.earned}>{short(end.coins)}</Text></View></View>
              <View style={{ alignItems: 'flex-end' }}><Text style={s.dim}>TOTAL DAMAGE</Text><Text style={[font, { fontSize: 22, color: CORAL }]}>{money(end.bill)}</Text></View>
            </View>
            <View style={s.moment}><Text style={{ fontSize: 32 }}>{thingOf(end.place, end.best.thing).emoji}</Text><View style={{ flex: 1 }}><Text style={s.dim}>BEST MOMENT</Text><Text numberOfLines={1} adjustsFontSizeToFit style={s.momentText}>{isPerfect(end.best.knock) ? 'Flick + bullseye!' : `${end.best.knock.smashed} smashed, ${['off target', 'on target', 'bullseye!'][end.best.knock.landing]}`}</Text></View><Text style={[font, { fontSize: 18 }]}>+{short(end.best.coins)}</Text></View>
            {reborn ? <Btn label="NINE LIVES" color="#8B3DFF" onPress={() => { play('tap'); setPanel('life'); }} />
              : offer && <View style={s.offer}><View style={{ flex: 1, gap: 6 }}><View style={s.between}><Text numberOfLines={1} style={[font, { fontSize: 19, color: offerColor }]}>{offerName}</Text><Text style={s.dim}>{`${short(Math.min(save.coins, offer.cost))} / ${short(offer.cost)}`}</Text></View><Bar part={save.coins / offer.cost} color={offerColor} height={20} /></View><Btn small label="BUY" name={`Buy ${offerName}`} color={offerColor} off={save.coins < offer.cost} onPress={() => purchase(offer)} style={{ width: 92 }} /></View>}
            {deal ? <Deal look={deal} keep={!!lent} till={till} onTry={() => start(null, deal)} /> : <Near row={nearOf(save)} onPress={() => { play('tap'); setPanel('badges'); }} />}
            <Btn label="AGAIN" color={GREEN} onPress={() => start()} style={{ height: 74 }} />
            <View style={s.pair}><Btn small label="HOME" color={AQUA} onPress={() => { play('tap'); goHome(); }} style={s.grow} /><Btn small dark label="SHARE" color={SUN} onPress={() => { play('tap'); brag(`🐱💥 My cat did ${money(end.bill)} of damage in Not My Vase. Beat that.`); }} style={s.grow} /><Btn small label="SHOP" color={PINK} onPress={() => openShop()} style={s.grow} /></View>
          </View>
        </>
      )}

      {phase === 'daily' && score && (
        <View style={[s.veil, { justifyContent: 'flex-end', paddingBottom: pad }]}>
          <DailyResult day={score.day} score={score.score} coins={score.coins} />
          <Btn dark label="SHARE" color={SUN} onPress={share} style={{ alignSelf: 'stretch' }} />
          <View style={[s.pair, { alignSelf: 'stretch' }]}><Btn small label="HOME" color={AQUA} onPress={() => { play('tap'); goHome(); }} style={s.grow} /><Btn small label="PLAY MORE" color={GREEN} onPress={() => start()} style={s.grow} /></View>
        </View>
      )}
      {phase === 'daily' && save.nudge === 'new' && <AskNudge look={save.look} onYes={() => answer(true)} onNo={() => answer(false)} />}

      {phase === 'home' && !panel && (
        <>
          <View pointerEvents="box-none" style={[s.top, { top: inset.top + 8 }]}>{purseBox}{save.life > 1 && <View style={s.life}><Text style={[font, { color: '#fff', fontSize: 15 }]}>{`LIFE ${save.life}`}</Text></View>}<View style={{ flexDirection: 'row', gap: 7 }}><More font={font} look={s.more} onTap={() => play('tap')} /><Round name={sound ? 'Turn sound off' : 'Turn sound on'} color={COBALT} onPress={flipSound}><Speaker on={sound} /></Round></View></View>
          <View pointerEvents="none" style={[s.name, { top: inset.top + 54 }]}><Logo size={Math.min(74, height / 10.5)} /></View>
          <View style={[s.menu, { bottom: pad }]}>
            <View style={s.travel}>
              <Round name="Previous place" size={52} color={save.place ? place.dark : '#9E9AC8'} onPress={() => travel(-1)}><Arrow left /></Round>
              <View style={[s.spot, { backgroundColor: place.color, borderColor: place.dark }]}><Text style={s.spotName}>{place.name.toUpperCase()}</Text><Text style={s.spotText}>{place.height}</Text></View>
              <Round name="Next place" size={52} color={save.place < save.places - 1 ? place.dark : save.places <= LAST ? PINK : '#9E9AC8'} onPress={() => { if (save.place < save.places - 1 || save.places <= LAST) travel(1); }}><Arrow /></Round>
            </View>
            <Pulse><Btn label="PLAY" color={CORAL} onPress={() => start()} style={{ height: 78 }} /></Pulse>
            <DailyCard day={today} save={save} onPress={daily} />
            <View style={s.pair}><Btn small label="SHOP" color={PINK} onPress={() => openShop()} style={s.grow} /><Btn small label="STICKERS" color={AQUA} onPress={() => { play('tap'); setPanel('stickers'); }} style={{ flex: 1.25 }} /><Btn small label="TASKS" color={COBALT} onPress={() => { play('tap'); setPanel('tasks'); }} style={s.grow} /></View>
            <View><Btn small label="BADGES" color="#8B3DFF" onPress={() => { play('tap'); setPanel('badges'); }} /><Count n={readyIn(save)} /></View>
          </View>
        </>
      )}

      {panel === 'shop' && <>
        <View pointerEvents="box-none" style={[s.top, { top: inset.top + 8 }]}>{purseBox}<Round name="Close shop" color={CORAL} onPress={closeShop}><Cross /></Round></View>
        <ShopSheet save={save} till={till} tab={tab} tried={tried} bottom={inset.bottom} onTab={(t) => { play('tap'); setTab(t); }} onUp={upgrade} onPlace={() => { const n = buyPlace(purse.current); if (n) moved(n); }} onLife={() => { play('tap'); setPanel('life'); }} onTry={(l) => { play('tap'); setTried(l); world.dress(l, purse.current.bell); world.nod(); }} onTake={takeLook} onPack={takePack} onCoins={takeCoins} />
      </>}
      {panel === 'badges' && <Badges rows={rowsOf(save)} bottom={inset.bottom} onTake={take} onClose={() => { play('tap'); setPanel(null); }} />}
      {panel === 'tasks' && <Tasks save={save} day={today} onNudge={() => answer(save.nudge !== 'on')} onClose={() => { play('tap'); setPanel(null); }} />}
      {panel === 'stickers' && <Stickers save={save} top={inset.top} bottom={inset.bottom} onClose={() => { play('tap'); setPanel(null); }} />}
      {panel === 'life' && <LifeBox save={save} onPick={(t) => { keep(rebirth(purse.current, t)); goHome(); cheer(150); play('meow'); }} onNo={() => { play('tap'); setPanel(null); world.go(g.current.phase === 'home' ? 'home' : 'cat', 0); }} />}
      {sale && <SaleBox sale={sale} till={till} onNo={() => { play('tap'); setSale(null); }} />}
      {toasts[0] && phase !== 'fall' && <Toast key={toasts[0].id} text={toasts[0].text} pay={toasts[0].pay} top={inset.top + (phase === 'land' ? 112 : 8)} />}
      <Animated.View pointerEvents="none" style={[s.wipe, { left: -width, width: width * 1.7, height: height * 1.5, top: -height * 0.25, backgroundColor: wipeColor, transform: [{ translateX: wipe.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-width * 1.6, width * 0.65, width * 2.9] }) }, { rotate: '9deg' }] }]} />
      {paused && <Pressable accessibilityRole="button" accessibilityLabel="Keep going" onPress={resume} style={[s.veil, { gap: 18 }]}><Outlined text="PAUSED" style={{ ...font, fontSize: 52, lineHeight: 62, color: '#fff' }} /><Text style={[font, { color: SUN, fontSize: 22 }]}>TAP TO KEEP GOING</Text></Pressable>}
    </View>
  );
}

/** Shows the drag instead of explaining it. */
function Ghost({ height, many }: { height: number; many: boolean }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { const loop = Animated.loop(Animated.sequence([Animated.delay(many ? 250 : 1600), Animated.timing(a, { toValue: 1, duration: 950, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }), Animated.timing(a, { toValue: 0, duration: 0, useNativeDriver: NATIVE })])); loop.start(); return () => loop.stop(); }, [a, many]);
  return <Animated.View pointerEvents="none" style={[s.ghost, { top: height * 0.56, opacity: a.interpolate({ inputRange: [0, 0.12, 0.8, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, height * 0.2] }) }] }]}><Paw size={76} /></Animated.View>;
}
function SteerHint({ width, bottom }: { width: number; bottom: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { const loop = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 420, useNativeDriver: NATIVE }), Animated.timing(a, { toValue: -1, duration: 840, useNativeDriver: NATIVE }), Animated.timing(a, { toValue: 0, duration: 420, useNativeDriver: NATIVE })])); loop.start(); return () => loop.stop(); }, [a]);
  return <View pointerEvents="none" style={[s.low, { bottom }]}><Animated.View style={{ transform: [{ translateX: a.interpolate({ inputRange: [-1, 1], outputRange: [-width * 0.26, width * 0.26] }) }] }}><Paw size={64} /></Animated.View><Outlined text="DRAG TO STEER" thick={3} edge={INK} style={{ ...font, fontSize: 30, lineHeight: 38, color: SUN }} /></View>;
}

const WORDS = [{ text: 'OFF TARGET', color: '#FFFFFF', edge: INK }, { text: 'CLEAN HIT!', color: SUN, edge: CORAL }, { text: 'BULLSEYE!', color: SUN, edge: PINK }];
function Landing({ done, place, daily, width, top, bottom, twist }: { done: Done; place: number; daily: boolean; width: number; top: number; bottom: number; twist: boolean }) {
  const { knock } = done, perfect = isPerfect(knock), w = perfect ? { text: 'PURRFECT!', color: SUN, edge: '#8B3DFF' } : WORDS[knock.landing];
  const parts = [done.first ? 'first smash x2' : '', knock.flick ? 'flick x1.5' : '', knock.turns ? `${knock.turns} sharp ${knock.turns === 1 ? 'turn' : 'turns'} +${knock.turns * 10}%` : '', knock.gold ? `gold +${Math.round(knock.gold * GOLD * 100)}%` : '', knock.coins ? `${knock.coins} coins +${Math.round(knock.coins * COIN * 100)}%` : '', knock.prize ? `prize: ${PRIZES[knock.prize].name.toLowerCase()}` : '', knock.landing ? `landing x${[1, 1.5, 2][knock.landing] * (twist && !daily ? 2 : 1)}` : ''].filter(Boolean).join('  •  ');
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <PopIn style={[s.name, { top }]} tilt={knock.landing ? -4 : 0}><Outlined text={w.text} thick={knock.landing ? 5 : 3} edge={w.edge} style={{ ...font, fontSize: knock.landing ? 54 : 36, lineHeight: knock.landing ? 64 : 44, color: w.color, textAlign: 'center' }} /></PopIn>
      <View style={[s.low, { bottom: bottom + 8, gap: 12 }]}>
        <PopIn delay={380} tilt={-3}><Receipt width={Math.min(290, width - 80)} title={`${thingOf(place, done.thing).name.toUpperCase()}, ${PLACES[place].name.toUpperCase()}`} price={money(done.bill)} note={`${knock.smashed} ${knock.smashed === 1 ? 'THING' : 'THINGS'} SMASHED`} /></PopIn>
        {!daily && <PopIn delay={560} style={s.paid}><Pay text={`+${short(done.coins)}`} size={27} />{!!parts && <Text style={[s.dim, { fontSize: 13 }]}>{parts}</Text>}</PopIn>}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#12C9A0', overflow: 'hidden' },
  top: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  purse: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 46, borderRadius: 23, backgroundColor: '#fff', paddingLeft: 9, paddingRight: 14 },
  purseText: { ...font, fontSize: 21 },
  life: { height: 38, borderRadius: 19, paddingHorizontal: 14, backgroundColor: '#8B3DFF', justifyContent: 'center' },
  trio: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  chip: { width: 34, height: 34, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' },
  chipOn: { width: 46, height: 46, borderRadius: 16, backgroundColor: '#fff' },
  dayTag: { height: 44, borderRadius: 16, backgroundColor: PINK, justifyContent: 'center', paddingHorizontal: 12 },
  name: { position: 'absolute', left: 8, right: 8, alignItems: 'center', gap: 5 },
  where: { borderRadius: 13, height: 26, paddingHorizontal: 12, justifyContent: 'center' },
  whereText: { ...font, fontSize: 14, color: '#fff' },
  note: { ...font, fontSize: 15, borderRadius: 13, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 5 },
  low: { position: 'absolute', left: 8, right: 8, alignItems: 'center', gap: 8 },
  ghost: { position: 'absolute', alignSelf: 'center', left: '50%', marginLeft: -38 },
  menu: { position: 'absolute', left: 14, right: 14, gap: 10 },
  travel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  spot: { flex: 1, height: 52, borderRadius: 19, borderBottomWidth: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  spotName: { ...font, fontSize: 22, color: '#fff' },
  spotText: { ...font, fontSize: 15, color: '#fff', opacity: 0.92 },
  pair: { flexDirection: 'row', gap: 9 },
  grow: { flex: 1 },
  more: { width: 48, height: 48, borderRadius: 24, backgroundColor: PINK, borderBottomWidth: 4, borderColor: '#C41F70' },
  end: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 16, gap: 11 },
  endTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  earned: { ...font, fontSize: 46, lineHeight: 54, flexShrink: 1 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dim: { ...font, fontSize: 13, color: DIM },
  moment: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFF0C2', borderRadius: 20, paddingHorizontal: 12, height: 60 },
  momentText: { ...font, fontSize: 17 },
  offer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(27,20,100,0.5)', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 10 },
  paid: { backgroundColor: '#FFE98A', borderRadius: 22, paddingHorizontal: 20, paddingVertical: 8, alignItems: 'center' },
  wipe: { position: 'absolute' },
});
