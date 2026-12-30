import { lazy } from 'react';
import Home from './home/Home.jsx';

const load = {
  bottles: () => import('./pages/Bottles.jsx'),
  revolo: () => import('./pages/Revolo.jsx'),
  cards: () => import('./pages/Cards.jsx'),
  chat: () => import('./pages/Chat.jsx'),
};

// Order = floors of the lift. The dial above the doors points to them.
export const floors = [
  { hash: '#/', page: Home, name: { en: 'Home', hr: 'Početna' } },
  { hash: '#/bottles', load: load.bottles, name: { en: 'Bottle levels', hr: 'Razina u boci' } },
  { hash: '#/revolo', load: load.revolo, name: { en: 'Honkatsu Revolo', hr: 'Honkatsu Revolo' } },
  { hash: '#/cards', load: load.cards, name: { en: 'Meadow Peaks', hr: 'Meadow Peaks' } },
  { hash: '#/chat', load: load.chat, name: { en: 'Chatakadabra', hr: 'Chatakadabra' } },
].map((f) => (f.load ? { ...f, page: lazy(f.load) } : f));

// Links from the earlier version keep working.
const old = { '#/bottle': '#/bottles', '#/car-thing': '#/revolo', '#/solitaire': '#/cards', '#/chatakadabra': '#/chat', '#/websites': '#/', '#/lab': '#/' };
export const floorOf = (hash) => {
  const h = old[hash] || hash || '#/';
  const i = floors.findIndex((f) => f.hash === h);
  return i < 0 ? 0 : i;
};
