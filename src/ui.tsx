import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { lookOf, type Look } from './looks';
import { HALF_WINDOW, SWEET, TEETER } from './push';

export const INK = '#1B1464', CORAL = '#FF4F3A', SUN = '#FFC800', AQUA = '#00B8C4', COBALT = '#2340FF', PINK = '#FF3E9A', GREEN = '#0FBF61', DIM = '#6A64A8';
export const font: TextStyle = { fontFamily: Platform.OS === 'ios' ? 'TitanOne' : 'TitanOne_400Regular', color: INK };
export const NATIVE = Platform.OS !== 'web';
export const shade = (hex: string, by = 0.74) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * by).toString(16).padStart(2, '0')).join('');

const EDGE = [[-1, 0], [1, 0], [0, -1], [0, 1], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7]];
/** Text with a thick edge, drawn as copies because phones have no stroke for text. */
export function Outlined({ text, style, edge = INK, thick = 3 }: { text: string; style: TextStyle; edge?: string; thick?: number }) {
  return (
    <View accessible accessibilityLabel={text}>
      {EDGE.map(([x, y], i) => <Text key={i} aria-hidden style={[style, { position: 'absolute', left: x * thick, top: y * thick, right: -x * thick, color: edge }]}>{text}</Text>)}
      <Text aria-hidden style={[style, { position: 'absolute', left: 0, right: 0, top: thick * 2.2, color: edge }]}>{text}</Text>
      <Text style={style}>{text}</Text>
    </View>
  );
}

/** A thick key: the face sinks onto its darker side when pressed. */
export function Btn({ label, onPress, color = CORAL, small, icon, style, name, dark, off }: { label: string; onPress: () => void; color?: string; small?: boolean; icon?: ReactNode; style?: StyleProp<ViewStyle>; name?: string; dark?: boolean; off?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name ?? label} accessibilityState={{ disabled: !!off }} disabled={off} onPress={onPress} style={({ pressed }) => [u.btn, small && u.small, { backgroundColor: color, borderColor: shade(color) }, pressed && { borderBottomWidth: 2, marginTop: small ? 3 : 5, height: small ? 45 : 59 }, off && { opacity: 0.45 }, style]}>
      {icon}
      <Text numberOfLines={1} adjustsFontSizeToFit style={[u.btnText, small && { fontSize: 16 }, dark && { color: INK }]}>{label}</Text>
    </Pressable>
  );
}
export const Round = ({ name, onPress, color, children, size = 48 }: { name: string; onPress: () => void; color: string; children: ReactNode; size?: number }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onPress} hitSlop={6} style={({ pressed }) => [u.round, { width: size, height: size, backgroundColor: color, borderColor: shade(color) }, pressed && { opacity: 0.8 }]}>{children}</Pressable>
);

export const Coin = ({ size = 20 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Circle cx={12} cy={12.8} r={10.6} fill="#D98200" /><Circle cx={12} cy={11.4} r={10.4} fill="#FFC81A" /><Circle cx={12} cy={11.4} r={7.6} fill="#FFE27A" /><G fill="#E59400"><Ellipse cx={12} cy={14} rx={3.4} ry={2.7} /><Circle cx={7.8} cy={10.8} r={1.5} /><Circle cx={10.500} cy={8.300} r={1.6} /><Circle cx={13.500} cy={8.300} r={1.6} /><Circle cx={16.200} cy={10.800} r={1.5} /></G></Svg>
);
export const Speaker = ({ on, size = 24 }: { on: boolean; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M3 9v6h4l6 5V4L7 9z" fill="#fff" />{on ? <Path d="M16 8q3 4 0 8M19 5q5 7 0 14" stroke="#fff" strokeWidth={2.2} fill="none" strokeLinecap="round" /> : <Path d="M16 9l5 6M21 9l-5 6" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />}</Svg>
);
export const Arrow = ({ left, size = 22 }: { left?: boolean; size?: number }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={left ? 'M16 4L7 12L16 20' : 'M8 4L17 12L8 20'} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>;
export const Cross = ({ size = 20 }: { size?: number }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M5 5L19 19M19 5L5 19" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></Svg>;
export const House = ({ size = 24 }: { size?: number }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 3L2.500 11.500H5V20H10V14.500H14V20H19V11.500H21.500z" fill="#fff" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" /></Svg>;
export const Star = ({ size = 16, on = true }: { size?: number; on?: boolean }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 2l3 6.600 7.200.7-5.400 4.800 1.600 7.100L12 17.500l-6.400 3.700 1.600-7.100L1.800 9.300 9 8.600z" fill={on ? SUN : 'rgba(27,20,100,0.16)'} stroke={on ? '#E08A00' : 'transparent'} strokeWidth={1.4} strokeLinejoin="round" /></Svg>;
export const Fire = ({ size = 22, off }: { size?: number; off?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 1.500c1 4 7 6.500 7 13a7 7 0 0 1-14 0c0-3 1.500-4.500 2.500-6.500.6 1.300 1.200 2 2.200 2.500C9.500 7 10 4 12 1.500z" fill={off ? '#A9A5D0' : CORAL} /><Path d="M12 12c.6 2 3 2.800 3 5.200a3 3 0 0 1-6 0C9 15 11.400 14.200 12 12z" fill={off ? '#E3E1F5' : SUN} /></Svg>
);
export const Flag = ({ dir, size = 34 }: { dir: number; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><G transform={dir < 0 ? 'translate(24 0) scale(-1 1)' : undefined}><Rect x={3} y={2} width={2.6} height={20} rx={1.300} fill="#fff" /><Path d="M5.600 3.500Q10 1.500 13 4T22 4.500V13Q17 15 13.500 12.500T5.600 12.500z" fill={SUN} /></G></Svg>
);
export const Paw = ({ size, color = '#fff', edge = INK }: { size: number; color?: string; edge?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 60 60"><G fill={color} stroke={edge} strokeWidth={2.5}><Path d="M13 40Q13 26 30 26Q47 26 47 40Q47 56 30 56Q13 56 13 40z" /><Ellipse cx={11} cy={26} rx={6.500} ry={8} /><Ellipse cx={23} cy={14} rx={6.800} ry={9} /><Ellipse cx={37} cy={14} rx={6.800} ry={9} /><Ellipse cx={49} cy={26} rx={6.500} ry={8} /></G><G fill="#FF8DB4"><Ellipse cx={30} cy={43} rx={9.500} ry={7.500} /><Ellipse cx={11} cy={26} rx={3} ry={4} /><Ellipse cx={23} cy={14} rx={3.200} ry={4.500} /><Ellipse cx={37} cy={14} rx={3.200} ry={4.500} /><Ellipse cx={49} cy={26} rx={3} ry={4} /></G></Svg>
);

/** The face with half-closed eyes and one raised corner of the mouth, in every costume. */
export function CatFace({ look, size, bell }: { look: Look; size: number; bell?: boolean }) {
  const { fur, pale, eye } = lookOf(look), line = look === 'tux' ? '#14103A' : shade(fur, 0.55);
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60">
      <Path d="M8 32L9 7L26 17zM52 32L51 7L34 17z" fill={fur} /><Path d="M12 24L12.500 13L21 18zM48 24L47.500 13L39 18z" fill="#FF8DB4" />
      <Ellipse cx={30} cy={35} rx={24} ry={21} fill={fur} />
      {look === 'tabby' && <Path d="M30 15v9M23 16l2 7M37 16l-2 7M7 34l7 1M7 41l7-1M53 34l-7 1M53 41l-7-1" stroke="#D45E00" strokeWidth={3} strokeLinecap="round" />}
      <Path d="M30 24Q33 34 41 38Q46 53 30 54Q14 53 19 38Q27 34 30 24z" fill={pale} />
      <G><Circle cx={19.500} cy={33} r={7} fill={eye} /><Circle cx={40.500} cy={33} r={7} fill={eye} /><Ellipse cx={20.500} cy={34} rx={2.300} ry={5} fill="#120E33" /><Ellipse cx={41.500} cy={34} rx={2.300} ry={5} fill="#120E33" /><Path d="M11.500 33A8 8 0 0127.500 33L27 31.500L12 30.500zM32.500 33A8 8 0 0148.500 33L48 30.500L33 31.500z" fill={fur} stroke={line} strokeWidth={1} /></G>
      <Path d="M27 41h6l-3 3.600z" fill="#FF6E9E" /><Path d="M22 47Q27 50 30 45Q34 51 40 44" stroke={look === 'snow' ? '#7A5C86' : INK} strokeWidth={2.200} fill="none" strokeLinecap="round" />
      {look === 'chef' && <G fill="#fff" stroke="#C9D3EA" strokeWidth={1}><Path d="M18 19Q9 13 16 6Q20 1 26 4Q31 -1 36 4Q44 1 46 8Q50 14 42 19z" /><Rect x={18} y={14} width={24} height={7} rx={2} /></G>}
      {look === 'cowboy' && <G fill="#8A4A1C"><Path d="M19 16Q20 3 27 5Q30 7 33 5Q40 3 41 16z" /><Path d="M3 14Q30 25 57 14Q51 22 30 22Q9 22 3 14z" /><Path d="M19 14Q30 18 41 14V17Q30 21 19 17z" fill={SUN} /></G>}
      {look === 'star' && <G><Path d="M9 27H28L26 37Q19 42 12 37zM32 27H51L48 37Q41 42 34 37z" fill="#14103A" /><Path d="M27 29h6" stroke="#14103A" strokeWidth={3} /><Path d="M14 30l6 0" stroke="#fff" strokeWidth={2} strokeLinecap="round" /></G>}
      {look === 'wizard' && <G><Path d="M16 19L33 -3L44 19z" fill="#4E12B0" /><Ellipse cx={30} cy={19} rx={21} ry={4} fill="#6A24D6" /><Path d="M31 6l1.500 3 3.300.4-2.400 2.200.6 3.300-3-1.600-3 1.600.6-3.300-2.400-2.200 3.300-.4z" fill={SUN} /></G>}
      {look === 'king' && <G><Path d="M16 20L14 4L23 11L30 1L37 11L46 4L44 20z" fill={SUN} /><Circle cx={30} cy={15} r={2.600} fill={CORAL} /><Circle cx={21} cy={16} r={1.800} fill={AQUA} /><Circle cx={39} cy={16} r={1.800} fill={AQUA} /></G>}
      {look === 'snow' && <Path d="M40 16Q50 6 51 16Q50 22 41 18Q36 27 33 19Q34 12 40 16z" fill={PINK} />}
      {bell && <Circle cx={30} cy={56} r={3.800} fill={SUN} stroke="#C97A00" strokeWidth={1} />}
    </Svg>
  );
}

export function Bar({ part, color, height = 18, back = '#E4E1F7' }: { part: number; color: string; height?: number; back?: string }) {
  return <View style={{ height, borderRadius: height / 2, backgroundColor: back, overflow: 'hidden', alignSelf: 'stretch' }}><View style={{ height, borderRadius: height / 2, width: `${Math.max(0, Math.min(1, part)) * 100}%`, backgroundColor: color }}><View style={{ height: height * 0.28, marginTop: height * 0.16, marginHorizontal: height * 0.4, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.45)' }} /></View></View>;
}
export const Pay = ({ text, size = 18, color = INK }: { text: string; size?: number; color?: string }) => <View style={u.pay}><Coin size={size * 1.25} /><Text numberOfLines={1} style={[font, { fontSize: size, color }]}>{text}</Text></View>;

/** Comes in with a bounce; everything that appears in the game uses it. */
export function PopIn({ children, delay = 0, style, tilt = 0 }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle>; tilt?: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(a, { toValue: 1, delay, speed: 16, bounciness: 13, useNativeDriver: NATIVE }).start(); }, [a, delay]);
  return <Animated.View style={[style, { opacity: a.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 1, 1] }), transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }, { rotate: `${tilt}deg` }] }]}>{children}</Animated.View>;
}
export function Pulse({ children, by = 0.035 }: { children: ReactNode; by?: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 620, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }), Animated.timing(a, { toValue: 0, duration: 620, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE })]));
    loop.start(); return () => loop.stop();
  }, [a]);
  return <Animated.View style={{ transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + by] }) }] }}>{children}</Animated.View>;
}

const FALLING = [[0, -4], [3, 5], [9, -5], [24, 13]];
/** The name of the game knocks its own last word off the line. */
export function Logo({ size }: { size: number }) {
  const big: TextStyle = { ...font, fontSize: size, lineHeight: size * 1.12, color: SUN }, small: TextStyle = { ...font, fontSize: size * 0.56, lineHeight: size * 0.66, color: '#fff' };
  return (
    <View accessible accessibilityLabel="Not My Vase" style={{ alignItems: 'center', transform: [{ rotate: '-4deg' }] }}>
      <View style={{ marginRight: size * 0.7, marginBottom: -size * 0.1, zIndex: 1 }}><Outlined text="NOT MY" style={small} edge={CORAL} thick={size * 0.055} /></View>
      <View style={{ flexDirection: 'row', gap: size * 0.05 }}>{[...'VASE'].map((c, i) => <View key={c} style={{ transform: [{ translateY: (FALLING[i][0] * size) / 70 }, { rotate: `${FALLING[i][1]}deg` }] }}><Outlined text={c} style={big} edge={INK} thick={size * 0.06} /></View>)}</View>
    </View>
  );
}

/** The bill the cat will never pay. */
export function Receipt({ title, price, width, note }: { title: string; price: string; width: number; note?: string }) {
  const n = Math.round(width / 14), w = width / n, zig = Array.from({ length: n }, (_, i) => `L${(i + 0.5) * w} 9L${(i + 1) * w} 0`).join('');
  return (
    <View style={{ width }}>
      <View style={u.receipt}>
        <Text style={u.receiptHead}>DAMAGE BILL</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={u.receiptTitle}>{title}</Text>
        <View style={u.dash} />
        <Text numberOfLines={1} adjustsFontSizeToFit style={u.receiptPrice}>{price}</Text>
        {!!note && <Text style={u.receiptHead}>{note}</Text>}
      </View>
      <Svg width={width} height={10}><Path d={`M0 0${zig}z`} fill="#fff" /></Svg>
    </View>
  );
}

/** The needle runs on the phone's own animation, so it stays smooth while the picture is busy. */
export function Gauge({ width, help }: { width: number; help: number }) {
  const a = useRef(new Animated.Value(0)).current, half = HALF_WINDOW * (1 + help), inner = width - 12;
  useEffect(() => { const run = Animated.timing(a, { toValue: 1, duration: TEETER * 1000, easing: Easing.linear, useNativeDriver: NATIVE }); run.start(); return () => run.stop(); }, [a]);
  return (
    <View style={[u.gauge, { width }]}>
      <View style={[u.sweet, { left: 6 + (SWEET - half) * inner, width: half * 2 * inner }]}><Text style={u.sweetText}>NOW</Text></View>
      <Animated.View style={[u.needle, { transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, inner - 10] }) }] }]} />
    </View>
  );
}

export type HudRef = { chain: (n: number, most: number, bonus: number) => void; wind: (dir: number) => void; turn: (dir: number) => void };
export type Tag = { text: string; color: string; left: boolean };
/** The only thing on the screen that changes during a fall; it lives apart so nothing else redraws. */
export const Hud = forwardRef<HudRef, { top: number; most: number; tags: Tag[]; label?: { text: string; color: string } }>(({ top, most, tags, label }, ref) => {
  const [s, set] = useState({ n: 0, most, bonus: 0.1, dir: 0, way: 0 }), a = useRef(new Animated.Value(1)).current, b = useRef(new Animated.Value(1)).current;
  useImperativeHandle(ref, () => ({
    chain(n, most, bonus) { set((o) => ({ ...o, n, most, bonus })); a.setValue(1.35); Animated.spring(a, { toValue: 1, speed: 22, bounciness: 14, useNativeDriver: NATIVE }).start(); },
    wind(dir) { set((o) => ({ ...o, dir })); },
    turn(way) { set((o) => ({ ...o, way })); b.setValue(0); Animated.timing(b, { toValue: 1, duration: 620, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }).start(); },
  }), [a, b]);
  const hot = s.n >= 6 ? PINK : s.n >= 3 ? '#FF7A1A' : COBALT;
  return (
    <View pointerEvents="none" style={[u.hud, { top }]}>
      <Animated.View style={{ transform: [{ scale: a }] }}><Outlined text={`x${(1 + s.n * s.bonus).toFixed(s.bonus * 10 === 1 ? 1 : 2)}`} thick={3} edge={hot} style={{ ...font, fontSize: 42, lineHeight: 50, color: '#fff', textAlign: 'center' }} /></Animated.View>
      <View style={u.pips}>{Array.from({ length: s.most }, (_, i) => <View key={i} style={[u.pip, s.most > 8 && { width: Math.min(12, 200 / s.most) }, s.most > 20 && { borderWidth: 1 }, i < s.n && { backgroundColor: hot, borderColor: '#fff' }]} />)}</View>
      {label && <Text style={[u.tag, { alignSelf: 'center', backgroundColor: label.color }]}>{label.text}</Text>}
      {tags.length > 0 && <View style={u.tags}>{[...tags].sort((a) => (a.left ? -1 : 1)).map((g) => <View key={g.text} style={[u.prize, { backgroundColor: g.color }]}>{g.left && <Arrow left size={22} />}<Text style={u.prizeText}>{g.text}</Text>{!g.left && <Arrow size={22} />}</View>)}</View>}
      {s.dir !== 0 && <View style={[u.wind, { alignSelf: s.dir < 0 ? 'flex-start' : 'flex-end' }]}>{s.dir < 0 && <Arrow left size={26} />}<Flag dir={s.dir} /><Text style={u.windText}>WIND</Text>{s.dir > 0 && <Arrow size={26} />}</View>}
      {s.way !== 0 && <Animated.View style={[u.turn, { opacity: b.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: b.interpolate({ inputRange: [0, 1], outputRange: [s.way * -46, s.way * 46] }) }] }]}>{[0, 1, 2].map((i) => <Arrow key={i} left={s.way < 0} size={54} />)}</Animated.View>}
    </View>
  );
});

type Pop = { n: number; x: number; y: number; text: string; color: string; size: number };
export type PopsRef = { show: (x: number, y: number, text: string, color: string, size: number) => void };
const POOL = 10;
/** The flying numbers, apart from the game's screen for the same reason. */
export const Pops = forwardRef<PopsRef>((_, ref) => {
  const [list, setList] = useState<(Pop | null)[]>(() => Array(POOL).fill(null));
  const fly = useRef(Array.from({ length: POOL }, () => new Animated.Value(1))).current, turn = useRef(0);
  useImperativeHandle(ref, () => ({
    show(x, y, text, color, size) {
      const i = turn.current++ % POOL, n = turn.current;
      setList((l) => l.map((p, k) => (k === i ? { n, x, y, text, color, size } : p)));
      fly[i].setValue(0);
      Animated.timing(fly[i], { toValue: 1, duration: 760, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }).start();
    },
  }), [fly]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {list.map((p, i) => p && (
        <Animated.View key={i} style={[u.pop, { left: p.x - 110, top: p.y - p.size, opacity: fly[i].interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: fly[i].interpolate({ inputRange: [0, 1], outputRange: [0, -90] }) }, { scale: fly[i].interpolate({ inputRange: [0, 0.16, 0.3, 1], outputRange: [0.4, 1.4, 1, 0.9] }) }, { rotate: `${(p.n % 5) * 4 - 8}deg` }] }]}>
          <Text aria-hidden style={[u.popText, { position: 'absolute', top: 3, color: INK, fontSize: p.size, lineHeight: p.size * 1.25 }]}>{p.text}</Text>
          <Text style={[u.popText, { fontSize: p.size, lineHeight: p.size * 1.25, color: p.color }]}>{p.text}</Text>
        </Animated.View>
      ))}
    </View>
  );
});

const u = StyleSheet.create({
  tags: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch', marginTop: 8 },
  prize: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 38, borderRadius: 14, borderWidth: 3, borderColor: '#fff', paddingHorizontal: 9 },
  prizeText: { ...font, color: '#fff', fontSize: 16 },
  tag: { ...font, color: '#fff', fontSize: 15, borderRadius: 13, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 5, marginTop: 8 },
  btn: { height: 64, borderRadius: 22, borderBottomWidth: 7, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 16 },
  small: { height: 48, borderRadius: 17, borderBottomWidth: 5, paddingHorizontal: 10 },
  btnText: { ...font, color: '#fff', fontSize: 26, flexShrink: 1 },
  round: { borderRadius: 17, borderBottomWidth: 5, alignItems: 'center', justifyContent: 'center' },
  pay: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  receipt: { backgroundColor: '#fff', borderTopLeftRadius: 6, borderTopRightRadius: 6, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6, alignItems: 'center' },
  receiptHead: { ...font, fontSize: 12, color: DIM, letterSpacing: 1.5 },
  receiptTitle: { ...font, fontSize: 19, marginTop: 2 },
  dash: { alignSelf: 'stretch', borderTopWidth: 3, borderStyle: 'dashed', borderColor: '#CFCBEF', marginVertical: 7 },
  receiptPrice: { ...font, fontSize: 38, lineHeight: 46, color: CORAL },
  gauge: { height: 46, borderRadius: 23, backgroundColor: '#fff', justifyContent: 'center' },
  sweet: { position: 'absolute', top: 6, bottom: 6, borderRadius: 14, backgroundColor: '#19D46F', alignItems: 'center', justifyContent: 'center' },
  sweetText: { ...font, fontSize: 15, color: '#fff' },
  needle: { position: 'absolute', left: 6, top: -7, width: 10, height: 60, borderRadius: 5, backgroundColor: INK, borderWidth: 2, borderColor: '#fff' },
  hud: { position: 'absolute', left: 12, right: 12, alignItems: 'center', gap: 4 },
  pips: { flexDirection: 'row', gap: 5 },
  pip: { width: 20, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.45)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)' },
  wind: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: CORAL, borderRadius: 20, height: 52, paddingHorizontal: 12, marginTop: 8 },
  windText: { ...font, color: '#fff', fontSize: 18 },
  turn: { flexDirection: 'row', backgroundColor: PINK, borderRadius: 30, borderWidth: 4, borderColor: '#fff', paddingHorizontal: 14, marginTop: 10 },
  pop: { position: 'absolute', width: 220, alignItems: 'center' },
  popText: { ...font, textShadowColor: INK, textShadowRadius: 3, textShadowOffset: { width: 0, height: 0 } },
});
