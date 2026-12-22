import { mount } from 'svelte';
import { addDictionary, init, registerLoader } from 'whisper-i18n/svelte';
import './foundation.css';
import en from './locales/en.json';
import App from './App.svelte';

// English is in the bundle; every other language is a file of its own, loaded when it is used.
addDictionary('en', en);
registerLoader(import.meta.glob(['./locales/*.json', '!./locales/en.json']));
// The first paint is in the visitor's language. On a slow network the app opens in English
// after a moment, and changes when the language arrives.
await Promise.race([
  init({ fallback: 'en', persistKey: 'colorfetti-locale' }),
  new Promise(done => setTimeout(done, 1500)),
]);
mount(App, { target: document.getElementById('app') });
