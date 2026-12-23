export type Look = 'tux' | 'tabby' | 'snow' | 'chef' | 'cowboy' | 'star' | 'wizard' | 'king';
export type Price = { coins: number } | { usd: string } | null;
export type LookInfo = { id: Look; name: string; price: Price; fur: string; pale: string; glove: string; eye: string; back: string };
export const LOOKS: LookInfo[] = [
  { id: 'tux', name: 'The Suspect', price: null, fur: '#3A3566', pale: '#FFFFFF', glove: '#FFFFFF', eye: '#C8F031', back: '#12C9A0' },
  { id: 'tabby', name: 'Sir Oops', price: { coins: 600 }, fur: '#FF8A1F', pale: '#FFF1DC', glove: '#FFF1DC', eye: '#3FE08A', back: '#2B4BFF' },
  { id: 'snow', name: 'Duchess', price: { coins: 25000 }, fur: '#FFFFFF', pale: '#FFE3F0', glove: '#FF4FA0', eye: '#38B6FF', back: '#FF4FA0' },
  { id: 'chef', name: 'Chef Whoops', price: { usd: '$1.99' }, fur: '#8C93A8', pale: '#FFFFFF', glove: '#E8303A', eye: '#FFD23D', back: '#FFB800' },
  { id: 'cowboy', name: 'Outlaw', price: { usd: '$2.99' }, fur: '#C9713A', pale: '#FFE2BD', glove: '#7A3B12', eye: '#7DF0FF', back: '#00A9D6' },
  { id: 'star', name: 'Rockstar', price: { usd: '$2.99' }, fur: '#FF4FA0', pale: '#FFD0E6', glove: '#2B1B6B', eye: '#FFE14D', back: '#8B3DFF' },
  { id: 'wizard', name: 'Poofdini', price: { usd: '$3.99' }, fur: '#5E8BFF', pale: '#DDE9FF', glove: '#FFC21A', eye: '#FFE14D', back: '#FF5E4D' },
  { id: 'king', name: 'His Majesty', price: { usd: '$4.99' }, fur: '#E9A12B', pale: '#FFF3C9', glove: '#E8303A', eye: '#38E0B0', back: '#4E12B0' },
];
export const PACK = { sku: 'pack_supporter', name: 'Supporter Pack', usd: '$9.99', what: 'All looks + golden bell' };
export const lookOf = (id: Look) => LOOKS.find((l) => l.id === id)!;
