import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LAST, PLACES, short } from './data';
import { UPS, costOf, placeCost, type Up } from './economy';
import { LOOKS, PACK, lookOf, type Look } from './looks';
import { canRebirth, type Save } from './save';
import { ShopLinks } from './ShopLinks';
import { COINS, STARTER, coinsIn, sellsStarter, skuOf } from './store';
import { TWISTS, offerFor, type Twist } from './twists';
import { AQUA, Bar, Btn, CORAL, CatFace, Coin, DIM, GREEN, INK, PINK, PopIn, SUN, font, shade } from './ui';
import type { Till } from './useTill';

export type Sale = { sku: string; name: string; usd: string; what: string; look: Look };
export type ShopTab = 'ups' | 'coins' | 'cat';
export const SHOP_H = 448;
const GLYPH: Record<Up, string> = { paw: '🐾', shine: '✨', claws: '💥', tail: '🎯' };

const Price = ({ cost, can, color }: { cost: number; can: boolean; color: string }) => (
  <View style={[s.price, { backgroundColor: can ? color : '#D9D6EE', borderColor: can ? shade(color) : '#C2BEDF' }]}><Coin size={19} /><Text numberOfLines={1} adjustsFontSizeToFit style={[s.priceText, !can && { color: DIM }]}>{short(cost)}</Text></View>
);

export function ShopSheet({ save, till, tab, tried, bottom, onTab, onUp, onPlace, onLife, onTry, onTake, onPack, onCoins }: { save: Save; till: Till; tab: ShopTab; tried: Look; bottom: number; onTab: (t: ShopTab) => void; onUp: (u: Up) => void; onPlace: () => void; onLife: () => void; onTry: (l: Look) => void; onTake: (l: Look) => void; onPack: () => void; onCoins: (sku: string) => void }) {
  const off = till.off(PACK, LOOKS.flatMap((l) => (l.price && 'usd' in l.price && !save.looks.includes(l.id) ? [{ sku: skuOf(l.id), usd: l.price.usd }] : []))), more = till.off(COINS[1], [COINS[0], COINS[0], COINS[0]]);
  const next = save.places <= LAST ? PLACES[save.places] : null, cost = next ? placeCost(save.places, save.life) : 0, look = lookOf(tried), owned = save.looks.includes(tried);
  return (
    <View style={[s.sheet, { height: SHOP_H + bottom, paddingBottom: bottom + 12 }]}>
      <View style={s.tabs}>{([['ups', 'UPGRADES'], ['coins', 'COINS'], ['cat', 'LOOKS']] as const).map(([id, name]) => <Pressable key={id} accessibilityRole="tab" accessibilityLabel={name} accessibilityState={{ selected: tab === id }} onPress={() => onTab(id)} style={[s.tab, tab === id && { backgroundColor: id === 'ups' ? CORAL : id === 'coins' ? '#E08A00' : PINK }]}><Text style={[s.tabText, tab === id && { color: '#fff' }]}>{name}</Text></Pressable>)}</View>
      {tab === 'ups' ? (
        <>
          {UPS.map((u) => {
            const c = costOf(u.id, save.levels[u.id], save.life), can = c !== null && save.coins >= c;
            return (
              <Pressable key={u.id} accessibilityRole="button" accessibilityLabel={`Upgrade ${u.name}`} disabled={!can} onPress={() => onUp(u.id)} style={({ pressed }) => [s.row, { backgroundColor: u.color + '1F' }, pressed && { transform: [{ scale: 0.97 }] }]}>
                <View style={[s.glyph, { backgroundColor: u.color }]}><Text style={{ fontSize: 23 }}>{GLYPH[u.id]}</Text></View>
                <View style={{ flex: 1 }}><Text style={s.name}>{u.name} <Text style={{ color: u.color, fontSize: 14 }}>LV {save.levels[u.id]}</Text></Text><Text numberOfLines={1} adjustsFontSizeToFit style={s.what}>{c === null ? u.what(save.levels[u.id]) : u.what(save.levels[u.id] + 1)}</Text></View>
                {c === null ? <Text style={[s.name, { color: u.color, width: 92, textAlign: 'center' }]}>MAX</Text> : <Price cost={c} can={can} color={u.color} />}
              </Pressable>
            );
          })}
          {canRebirth(save) ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Nine Lives" onPress={onLife} style={[s.place, { backgroundColor: '#8B3DFF', borderColor: '#4E12B0' }]}><CatFace look="king" size={52} /><View style={{ flex: 1 }}><Text style={s.placeName}>NINE LIVES</Text><Text style={s.placeText}>{`Start life ${save.life + 1}. Earn 2x forever`}</Text></View></Pressable>
          ) : next ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Buy ${next.name}`} disabled={save.coins < cost} onPress={onPlace} style={[s.place, { backgroundColor: next.color, borderColor: next.dark }]}>
              <View style={{ flex: 1, gap: 4 }}><Text style={s.placeText}>{`NEXT PLACE  •  ${next.height}`}</Text><Text style={s.placeName}>{next.name.toUpperCase()}</Text><Bar part={save.coins / cost} color={SUN} height={13} back={next.dark} /></View>
              <Price cost={cost} can={save.coins >= cost} color={GREEN} />
            </Pressable>
          ) : <View style={[s.place, { backgroundColor: AQUA, borderColor: shade(AQUA) }]}><Text style={[s.placeText, { flex: 1, textAlign: 'center', fontSize: 16 }]}>{save.life >= 9 ? 'Ninth life. Nothing is safe.' : 'Knock the UFO off the Moon to unlock Nine Lives'}</Text></View>}
        </>
      ) : tab === 'coins' ? (
        <>
          {sellsStarter(save) && <Pressable accessibilityRole="button" accessibilityLabel={`Buy ${STARTER.name}`} onPress={() => onCoins(STARTER.sku)} style={[s.place, s.coins, { backgroundColor: PINK, borderColor: shade(PINK) }]}><CatFace look={STARTER.look} size={60} /><View style={{ flex: 1 }}><Text style={s.placeName}>{STARTER.name}</Text><Text style={s.placeText}>{`Chef Whoops + ${short(coinsIn(save, STARTER.rounds))} coins. One time only.`}</Text></View><View style={s.usd}><Text style={s.priceText2}>{till.price(STARTER.sku, STARTER.usd)}</Text></View></Pressable>}
          {COINS.map((c, i) => (
            <Pressable key={c.sku} accessibilityRole="button" accessibilityLabel={`Buy ${c.name}`} onPress={() => onCoins(c.sku)} style={[s.place, s.coins, { backgroundColor: i ? '#8B3DFF' : '#E08A00', borderColor: shade(i ? '#8B3DFF' : '#E08A00') }]}>
              <Coin size={i ? 58 : 46} /><View style={{ flex: 1 }}><Text style={s.placeName}>{`${short(coinsIn(save, c.rounds))} coins`}</Text><Text style={s.placeText}>{`${c.name}. Worth ${c.rounds} rounds.`}</Text></View><View style={s.usd}><Text style={s.priceText2}>{till.price(c.sku, c.usd)}</Text></View>
              {i === 1 && more > 0 && <View style={s.save}><Text style={s.saveText}>{`SAVE ${more}%`}</Text></View>}
            </Pressable>
          ))}
          <Text style={[s.what, { textAlign: 'center' }]}>Coins never run out, and Nine Lives does not take them.</Text>
          <ShopLinks till={till} color={DIM} />
        </>
      ) : (
        <>
          <View style={s.grid}>{LOOKS.map((l) => {
            const have = save.looks.includes(l.id), on = l.id === tried;
            return (
              <Pressable key={l.id} accessibilityRole="button" accessibilityLabel={l.name} onPress={() => onTry(l.id)} style={[s.cell, { backgroundColor: l.back }, on && s.cellOn]}>
                <CatFace look={l.id} size={58} bell={save.bell} />
                <View style={s.tag}>{have ? <Text style={[s.tagText, { color: save.look === l.id ? GREEN : INK }]}>{save.look === l.id ? 'ON' : 'YOURS'}</Text> : l.price && 'coins' in l.price ? <><Coin size={14} /><Text style={s.tagText}>{short(l.price.coins)}</Text></> : <Text numberOfLines={1} adjustsFontSizeToFit style={s.tagText}>{l.price && till.price(skuOf(l.id), l.price.usd)}</Text>}</View>
              </Pressable>
            );
          })}</View>
          <View style={s.deal}><Text numberOfLines={1} adjustsFontSizeToFit style={s.dealName}>{look.name}</Text>
            {owned ? <Btn small label={save.look === tried ? 'WEARING' : 'WEAR'} color={save.look === tried ? '#8D88B8' : GREEN} off={save.look === tried} onPress={() => onTake(tried)} style={s.dealBtn} />
              : look.price && 'coins' in look.price ? <Btn small label={short(look.price.coins)} name={`Buy ${look.name}`} icon={<Coin size={20} />} color={GREEN} off={save.coins < look.price.coins} onPress={() => onTake(tried)} style={s.dealBtn} />
              : <Btn small label={look.price ? till.price(skuOf(look.id), look.price.usd) : ''} name={`Buy ${look.name}`} color={GREEN} onPress={() => onTake(tried)} style={s.dealBtn} />}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={PACK.name} disabled={save.bell} onPress={onPack} style={[s.place, { backgroundColor: PINK, borderColor: shade(PINK) }]}><CatFace look="king" size={50} bell /><View style={{ flex: 1 }}><Text style={[s.placeName, { fontSize: 19 }]}>{PACK.name}</Text><Text style={s.placeText}>{PACK.what}</Text></View><View style={s.usd}><Text style={s.priceText2}>{save.bell ? 'YOURS' : till.price(PACK.sku, PACK.usd)}</Text></View>{!save.bell && off > 0 && <View style={s.save}><Text style={s.saveText}>{`SAVE ${off}%`}</Text></View>}</Pressable>
          <ShopLinks till={till} color={DIM} />
        </>
      )}
    </View>
  );
}

export function SaleBox({ sale, till, onNo }: { sale: Sale; till: Till; onNo: () => void }) {
  return (
    <View style={s.veil}>
      <PopIn style={s.box}>
        <View style={{ marginTop: -70, backgroundColor: lookOf(sale.look).back, borderRadius: 40, padding: 12, borderWidth: 6, borderColor: '#fff' }}><CatFace look={sale.look} size={92} bell={sale.sku === PACK.sku} /></View>
        <Text style={s.boxTitle}>{sale.name}</Text>
        <Text style={s.boxText}>{sale.what}</Text>
        <Btn label={till.busy ? 'ONE SECOND...' : `BUY ${till.price(sale.sku, sale.usd)}`} color={GREEN} onPress={() => till.pay(sale.sku)} style={{ alignSelf: 'stretch', marginTop: 6 }} />
        {till.note !== '' && <Text style={s.boxNote}>{till.note}</Text>}
        <Btn small dark label="NOT NOW" color="#E4E1F7" onPress={onNo} style={{ alignSelf: 'stretch' }} />
      </PopIn>
    </View>
  );
}

const ICON: Record<Twist, string> = { lowgrav: '🪶', night: '🌙', giant: '🐘', mirror: '🪞', double: '💥', ice: '🧊', storm: '🌪️', tiny: '🎯' };
export function LifeBox({ save, onPick, onNo }: { save: Save; onPick: (t: Twist) => void; onNo: () => void }) {
  const [pick, setPick] = useState<Twist | null>(null), two = offerFor(save.life + 1, save.twist);
  return (
    <View style={[s.veil, { backgroundColor: 'rgba(60,14,140,0.94)' }]}>
      <PopIn style={{ alignItems: 'center', gap: 10, alignSelf: 'stretch' }}>
        <Text style={[s.boxTitle, { color: SUN, fontSize: 40 }]}>{`LIFE ${save.life + 1} OF 9`}</Text>
        <Text style={[s.boxText, { color: '#fff' }]}>{'Coins, upgrades and places start over.\nStickers, looks and coins you paid for stay.\nPay is x2, prices are x1.8.'}</Text>
        <Text style={[s.boxTitle, { color: '#fff', marginTop: 8 }]}>Pick a twist</Text>
        {two.map((id) => { const t = TWISTS.find((x) => x.id === id)!; return (
          <Pressable key={id} accessibilityRole="button" accessibilityLabel={t.name} onPress={() => setPick(id)} style={[s.twist, { backgroundColor: t.color, borderColor: pick === id ? '#fff' : shade(t.color) }]}><Text style={{ fontSize: 38 }}>{ICON[id]}</Text><View style={{ flex: 1 }}><Text style={s.placeName}>{t.name}</Text><Text style={[s.placeText, { fontSize: 14 }]}>{t.what}</Text></View></Pressable>
        ); })}
        <Btn label="START OVER" color={GREEN} off={!pick} onPress={() => pick && onPick(pick)} style={{ alignSelf: 'stretch', marginTop: 8 }} />
        <Btn small dark label="NOT YET" color="#E4E1F7" onPress={onNo} style={{ alignSelf: 'stretch' }} />
      </PopIn>
    </View>
  );
}

const s = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 12, justifyContent: 'space-between' },
  tabs: { flexDirection: 'row', gap: 6, backgroundColor: '#ECEAFA', borderRadius: 20, padding: 4 },
  tab: { flex: 1, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  coins: { flex: 1, maxHeight: 100, minHeight: 80 },
  save: { position: 'absolute', right: 8, top: -11, transform: [{ rotate: '4deg' }], backgroundColor: SUN, borderRadius: 10, borderWidth: 3, borderColor: '#fff', paddingHorizontal: 7 },
  saveText: { ...font, fontSize: 13, color: INK },
  tabText: { ...font, fontSize: 17, color: DIM },
  row: { height: 64, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 9 },
  glyph: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  name: { ...font, fontSize: 19 },
  what: { ...font, fontSize: 13, color: DIM, marginTop: 1 },
  price: { width: 98, height: 46, borderRadius: 15, borderBottomWidth: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 6 },
  priceText: { ...font, fontSize: 18, color: '#fff', flexShrink: 1 },
  place: { height: 80, borderRadius: 22, borderBottomWidth: 6, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12 },
  placeName: { ...font, fontSize: 22, color: '#fff' },
  placeText: { ...font, fontSize: 13, color: '#fff' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  cell: { width: '23.7%', height: 94, borderRadius: 20, alignItems: 'center', justifyContent: 'space-between', paddingTop: 7, paddingBottom: 6, borderWidth: 4, borderColor: 'transparent' },
  cellOn: { borderColor: INK },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#fff', borderRadius: 9, height: 20, paddingHorizontal: 6 },
  tagText: { ...font, fontSize: 12 },
  deal: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dealName: { ...font, fontSize: 24, flex: 1 },
  dealBtn: { minWidth: 136 },
  usd: { backgroundColor: SUN, borderRadius: 13, height: 40, paddingHorizontal: 11, justifyContent: 'center' },
  priceText2: { ...font, fontSize: 17 },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(27,20,100,0.72)', alignItems: 'center', justifyContent: 'center', padding: 22 },
  box: { alignSelf: 'stretch', backgroundColor: '#fff', borderRadius: 32, padding: 18, alignItems: 'center', gap: 8, marginTop: 50 },
  boxTitle: { ...font, fontSize: 27, textAlign: 'center' },
  boxText: { ...font, fontSize: 15, color: DIM, textAlign: 'center', lineHeight: 21 },
  boxNote: { ...font, fontSize: 13, color: DIM, textAlign: 'center' },
  twist: { alignSelf: 'stretch', height: 86, borderRadius: 24, borderWidth: 5, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14 },
});
