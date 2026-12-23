import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { AppState } from 'react-native';
import big from '../assets/sounds/big.m4a';
import burst from '../assets/sounds/burst.m4a';
import buy from '../assets/sounds/buy.m4a';
import clean from '../assets/sounds/clean.m4a';
import coins from '../assets/sounds/coins.m4a';
import creak from '../assets/sounds/creak.m4a';
import flick from '../assets/sounds/flick.m4a';
import gust from '../assets/sounds/gust.m4a';
import hop from '../assets/sounds/hop.m4a';
import meow from '../assets/sounds/meow.m4a';
import perfect from '../assets/sounds/perfect.m4a';
import plain from '../assets/sounds/plain.m4a';
import soft from '../assets/sounds/soft.m4a';
import tap from '../assets/sounds/tap.m4a';
import music from '../assets/sounds/music.wav';
import smash1 from '../assets/sounds/smash1.m4a';
import smash2 from '../assets/sounds/smash2.m4a';
import smash3 from '../assets/sounds/smash3.m4a';
import smash4 from '../assets/sounds/smash4.m4a';
import smash5 from '../assets/sounds/smash5.m4a';
import smash6 from '../assets/sounds/smash6.m4a';
import smash7 from '../assets/sounds/smash7.m4a';
import smash8 from '../assets/sounds/smash8.m4a';

// Taps and soft hits follow each other quickly, so two copies take turns.
const EFFECTS = { big: [big], burst: [burst], buy: [buy], clean: [clean], coins: [coins], creak: [creak], flick: [flick], gust: [gust], hop: [hop], meow: [meow], perfect: [perfect], plain: [plain], soft: [soft, soft], tap: [tap, tap] };
const SMASHES = [smash1, smash2, smash3, smash4, smash5, smash6, smash7, smash8];
export type Effect = keyof typeof EFFECTS;

const players: Partial<Record<Effect, AudioPlayer[]>> = {};
const turn: Partial<Record<Effect, number>> = {};
let smashes: AudioPlayer[] = [];
let tune: AudioPlayer | null = null;
let on = true, started = false;

/** A phone that refuses to play a sound must not stop the game. */
const quietly = (run: () => void) => { try { run(); } catch {} };

export function startSound() {
  // Most iPhones stay on silent, so the game's own switch decides; the player's own music keeps running.
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false })
    .catch(() => {})
    .then(() => {
      started = true;
      quietly(() => { for (const [name, list] of Object.entries(EFFECTS)) players[name as Effect] = list.map((s) => createAudioPlayer(s)); });
      quietly(() => { smashes = SMASHES.map((s) => createAudioPlayer(s)); });
      refresh();
    });
}

export function play(name: Effect, volume = 1) {
  const list = players[name];
  if (!on || !started || !list) return;
  start(list[(turn[name] = ((turn[name] ?? -1) + 1) % list.length)], volume);
}
/** Every smash in a chain plays the next note up. */
export function playSmash(chain: number) {
  if (on && started && smashes.length) start(smashes[Math.min(smashes.length, Math.max(1, chain)) - 1], 0.8);
}

function start(p: AudioPlayer, volume: number) {
  quietly(() => {
    p.volume = volume;
    if (!p.currentTime) { p.play(); return; }
    // Rewinding is asynchronous; playing before it lands leaves a finished effect silent.
    p.seekTo(0).then(() => { if (on) p.play(); }).catch(() => {});
  });
}

function refresh(active = AppState.currentState !== 'background') {
  if (!started) return;
  quietly(() => {
    if (!on || !active) { tune?.pause(); return; }
    tune ??= createAudioPlayer(music);
    tune.loop = true;
    tune.volume = 0.35;
    tune.play();
  });
}

export function setSound(value: boolean) { on = value; refresh(); }

AppState.addEventListener('change', (state) => refresh(state === 'active'));
