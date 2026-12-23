import { mount } from 'svelte';
import { addDictionary, init, registerLoader } from 'whisper-i18n/svelte';
import './site.css';
import en from './locales/en.json';
import App from './App.svelte';

// The page has its own texts, its own storage keys and its own language choice: it shares an
// address with the app, and must never change what the app has stored.
addDictionary('en', en);
registerLoader(import.meta.glob(['./locales/*.json', '!./locales/en.json']));
await Promise.race([
  init({ fallback: 'en', persistKey: 'colorfetti-site-locale' }),
  new Promise(done => setTimeout(done, 1500)),
]);
mount(App, { target: document.getElementById('page') });
