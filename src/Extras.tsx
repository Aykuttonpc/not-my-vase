import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { PLACES, short, thingOf } from './data';
import { dropOf, isPaused, medalOf, totalOf, type Score } from './daily';
import { THINGS, starsOf, taskPay, type Save } from './save';
import { SLOTS, sayOf, wantOf, type Open, type Slot } from './tasks';
import { Bar, Btn, CORAL, COBALT, Coin, CatFace, Cross, DIM, Fire, GREEN, INK, NATIVE, PINK, PopIn, Round, SUN, Star, font, shade } from './ui';

const SLOT_COLOR: Record<Slot, string> = { easy: '#0FBF61', skill: '#FF7A1A', place: '#2340FF' };

export function DailyCard({ day, save, onPress }: { day: number; save: Save; onPress: () => void }) {
  const played = save.daily.day === day, d = dropOf(day), t = thingOf(d.place, d.thing), total = totalOf(save.daily.score), m = medalOf(total);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={played ? 'Share Daily Drop' : 'Daily Drop'} onPress={onPress} style={({ pressed }) => [s.daily, pressed && { transform: [{ scale: 0.97 }] }]}>
      <Text style={{ fontSize: 30 }}>{t.emoji}</Text>
      <View style={{ flex: 1 }}><Text style={s.dailyName}>{`DAILY DROP #${day}`}</Text><Text numberOfLines={1} adjustsFontSizeToFit style={s.dailyText}>{played ? `${total} points. Tap to share` : `${t.name}, ${PLACES[d.place].name}. One try!`}</Text></View>
      {played ? <Text style={{ fontSize: 30 }}>{m.emoji}</Text> : <View style={s.streak}><Fire size={20} off={!save.streak.days || isPaused(save.streak, day)} /><Text style={[font, { fontSize: 17 }]}>{save.streak.days}</Text></View>}
    </Pressable>
  );
}

export function DailyResult({ day, score, coins }: { day: number; score: Score; coins: number }) {
  const total = totalOf(score), m = medalOf(total), d = dropOf(day), t = thingOf(d.place, d.thing);
  const lines: [string, string, number, string][] = [['FLICK', `${score.flick}/200`, score.flick / 200, '#FF7A1A'], ['SMASHES', `${score.smashed * 50}/400`, score.smashed / 8, PINK], ['LANDING', `${score.landing}/400`, score.landing / 400, COBALT]];
  return (
    <PopIn style={s.card}>
      <Text style={s.small}>{`DAILY DROP #${day}  •  ${t.emoji} ${t.name}`}</Text>
      <View style={[s.medal, { backgroundColor: m.color, borderColor: shade(m.color) }]}><Text style={{ fontSize: 44 }}>{m.emoji}</Text><View><Text style={s.medalScore}>{total}</Text><Text style={s.medalName}>{m.name}</Text></View></View>
      {lines.map(([name, text, part, color]) => <View key={name} style={{ alignSelf: 'stretch', gap: 3 }}><View style={s.between}><Text style={s.line}>{name}</Text><Text style={s.line}>{text}</Text></View><Bar part={part} color={color} height={14} /></View>)}
      <View style={s.coins}><Coin size={28} /><Text style={[font, { fontSize: 26 }]}>{`+${short(coins)}`}</Text></View>
    </PopIn>
  );
}

export function TaskRow({ task, slot, pay }: { task: Open; slot: Slot; pay: number }) {
  const want = wantOf(slot, task.k), color = SLOT_COLOR[slot];
  return (
    <View style={[s.task, { backgroundColor: color + '1C' }]}>
      <View style={s.between}><Text numberOfLines={1} adjustsFontSizeToFit style={[s.taskText, { flex: 1 }]}>{sayOf(slot, task)}</Text><View style={s.streak}><Coin size={17} /><Text style={s.line}>{short(pay)}</Text></View></View>
      <View style={s.between}><View style={{ flex: 1 }}><Bar part={task.at / want} color={color} height={14} back="#fff" /></View><Text style={[s.line, { color, minWidth: 44, textAlign: 'right' }]}>{`${task.at}/${want}`}</Text></View>
    </View>
  );
}
export function Tasks({ save, day, onNudge, onClose }: { save: Save; day: number; onNudge: () => void; onClose: () => void }) {
  const paused = isPaused(save.streak, day), on = save.nudge === 'on';
  return (
    <View style={s.veil}>
      <PopIn style={s.card}>
        <Text style={s.title}>TASKS</Text>
        {save.tasks.map((t, i) => <TaskRow key={SLOTS[i]} slot={SLOTS[i]} task={t} pay={taskPay(save)} />)}
        <Text style={s.small}>No timers. Take as long as you like.</Text>
        <View style={s.streakBox}><Fire size={42} off={!save.streak.days || paused} /><View style={{ flex: 1 }}><Text style={s.taskText}>{save.streak.days ? `${save.streak.days} daily ${save.streak.days === 1 ? 'day' : 'days'}` : 'Daily streak'}</Text><Text style={s.streakText}>{paused ? 'On pause. Play a Daily Drop to wake it up.' : 'Play the Daily Drop. Skipping one day is fine.'}</Text></View></View>
        {save.nudge !== 'new' && <Btn small dark label={on ? 'REMINDERS ON' : 'REMINDERS OFF'} color={on ? SUN : '#E4E1F7'} onPress={onNudge} style={s.wide} />}
        <Btn label="GOT IT" color={CORAL} onPress={onClose} style={s.wide} />
      </PopIn>
    </View>
  );
}

export function Stickers({ save, top, bottom, onClose }: { save: Save; top: number; bottom: number; onClose: () => void }) {
  const got = save.stickers.reduce((n, v) => n + starsOf(v), 0);
  return (
    <View style={[s.book, { paddingTop: top + 8, paddingBottom: bottom + 10 }]}>
      <View style={[s.between, { height: 50 }]}><Text style={[s.title, { color: '#fff' }]}>STICKERS</Text><View style={s.streak}><Star size={24} /><Text style={[font, { fontSize: 21, color: '#fff' }]}>{`${got}/${THINGS * 3}`}</Text></View><Round name="Close stickers" color={CORAL} onPress={onClose}><Cross /></Round></View>
      {PLACES.map((p, i) => (
        <View key={p.name} style={[s.shelf, { backgroundColor: p.color }]}>{p.things.map((t, k) => {
          const v = save.stickers[i * 3 + k];
          return <View key={t.name} accessible accessibilityLabel={`${v ? t.name : 'Not smashed yet'}, ${starsOf(v)} stars`} style={[s.sticker, !v && { backgroundColor: 'rgba(255,255,255,0.28)' }]}>
            <Text style={{ fontSize: 25, opacity: v ? 1 : 0.35 }}>{v ? t.emoji : '❓'}</Text>
            <View style={{ flex: 1 }}><Text numberOfLines={t.name.includes(' ') ? 2 : 1} adjustsFontSizeToFit style={[s.stickerName, t.name.length > 9 && !t.name.includes(' ') && { fontSize: 9.5 }, !v && { color: '#fff' }]}>{v ? t.name : i < save.places || save.life > 1 ? 'Knock it!' : p.name}</Text><View style={{ flexDirection: 'row' }}>{[1, 2, 4].map((b) => <Star key={b} size={15} on={(v & b) > 0} />)}</View></View>
          </View>;
        })}</View>
      ))}
      <View style={s.legend}>{['Smashed', 'On target', 'Perfect'].map((t, i) => <View key={t} style={s.streak}>{Array.from({ length: i + 1 }, (_, k) => <Star key={k} size={13} />)}<Text style={s.legendText}>{t}</Text></View>)}</View>
    </View>
  );
}

export function AskNudge({ look, onYes, onNo }: { look: Save['look']; onYes: () => void; onNo: () => void }) {
  return (
    <View style={s.veil}>
      <PopIn style={s.card}>
        <CatFace look={look} size={92} />
        <Text style={s.title}>Want a paw tap?</Text>
        <Text style={[s.streakText, { textAlign: 'center' }]}>One quiet reminder when a new Daily Drop is ready. Never more than one a day.</Text>
        <View style={{ alignSelf: 'stretch', flexDirection: 'row', gap: 10, marginTop: 6 }}><Btn small label="NO THANKS" color={COBALT} onPress={onNo} style={{ flex: 1, height: 54 }} /><Btn small label="REMIND ME" color={COBALT} onPress={onYes} style={{ flex: 1, height: 54 }} /></View>
      </PopIn>
    </View>
  );
}

export function Toast({ text, pay, top }: { text: string; pay: number; top: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.sequence([Animated.spring(a, { toValue: 1, speed: 14, bounciness: 10, useNativeDriver: NATIVE }), Animated.delay(1500), Animated.timing(a, { toValue: 0, duration: 220, useNativeDriver: NATIVE })]).start(); }, [a]);
  return <Animated.View pointerEvents="none" style={[s.toast, { top, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-130, 0] }) }] }]}><View style={{ flex: 1 }}><Text style={[s.small, { color: '#fff', textAlign: 'left' }]}>TASK DONE</Text><Text numberOfLines={1} adjustsFontSizeToFit style={[s.taskText, { color: '#fff' }]}>{text}</Text></View><View style={s.streak}><Coin size={24} /><Text style={[font, { fontSize: 20, color: '#fff' }]}>{`+${short(pay)}`}</Text></View></Animated.View>;
}

const s = StyleSheet.create({
  daily: { height: 60, borderRadius: 21, backgroundColor: '#fff', borderBottomWidth: 6, borderColor: '#CBC6F0', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13 },
  dailyName: { ...font, fontSize: 17 },
  dailyText: { ...font, fontSize: 13, color: DIM },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(27,20,100,0.72)', alignItems: 'center', justifyContent: 'center', padding: 18 },
  card: { alignSelf: 'stretch', backgroundColor: '#fff', borderRadius: 30, padding: 16, alignItems: 'center', gap: 9 },
  title: { ...font, fontSize: 28 },
  small: { ...font, fontSize: 13, color: DIM, textAlign: 'center' },
  medal: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, alignSelf: 'stretch', borderRadius: 24, borderBottomWidth: 6, height: 92 },
  medalScore: { ...font, fontSize: 40, lineHeight: 46, color: '#fff' },
  medalName: { ...font, fontSize: 17, color: '#fff' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, alignSelf: 'stretch' },
  line: { ...font, fontSize: 14 },
  coins: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 2 },
  task: { alignSelf: 'stretch', borderRadius: 18, padding: 11, gap: 7 },
  taskText: { ...font, fontSize: 16 },
  streakBox: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch', backgroundColor: '#FFEFD2', borderRadius: 18, padding: 10 },
  streakText: { ...font, fontSize: 14, lineHeight: 19, color: DIM },
  wide: { alignSelf: 'stretch' },
  book: { ...StyleSheet.absoluteFill, backgroundColor: INK, paddingHorizontal: 10, gap: 6 },
  shelf: { flex: 1, maxHeight: 82, borderRadius: 18, flexDirection: 'row', gap: 5, padding: 5 },
  sticker: { flex: 1, borderRadius: 13, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 5 },
  stickerName: { ...font, fontSize: 11, lineHeight: 12 },
  legend: { flexDirection: 'row', justifyContent: 'space-evenly', height: 20 },
  legendText: { ...font, fontSize: 12, color: '#fff' },
  toast: { position: 'absolute', left: 12, right: 12, minHeight: 66, borderRadius: 22, backgroundColor: GREEN, borderBottomWidth: 6, borderColor: shade(GREEN), flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
});
