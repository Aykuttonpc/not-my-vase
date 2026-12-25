import { Text, View } from 'react-native';
import { lookOf, type Look } from './looks';
import { skuOf } from './store';
import { AQUA, Btn, CatFace, DIM, PINK, font } from './ui';
import type { Till } from './useTill';

/** One line on the result card: a free round with a new look, or a way to keep the one just worn. */
export function Offer({ look, keep, till, onTry }: { look: Look; keep: boolean; till: Till; onTry: () => void }) {
  const l = lookOf(look), usd = l.price && 'usd' in l.price ? l.price.usd : '';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 64, borderRadius: 20, paddingHorizontal: 9, backgroundColor: '#EDE6FF' }}>
      <CatFace look={look} size={50} />
      <View style={{ flex: 1 }}><Text numberOfLines={1} adjustsFontSizeToFit style={[font, { fontSize: 18 }]}>{keep ? `Keep ${l.name}?` : l.name}</Text><Text numberOfLines={1} adjustsFontSizeToFit style={[font, { fontSize: 13, color: DIM }]}>{till.note || (keep ? 'Yours forever.' : 'One round, free')}</Text></View>
      <Btn small label={keep ? (till.busy ? '...' : till.price(skuOf(look), usd)) : 'TRY IT'} name={keep ? `Buy ${l.name}` : `Try ${l.name}`} color={keep ? PINK : AQUA} off={!!till.busy} onPress={() => (keep ? till.pay(skuOf(look)) : onTry())} style={{ width: 104 }} />
    </View>
  );
}
