// The English text of a key, for tests of modules that carry keys or take a translate function.
import { createWhisper } from 'whisper-i18n';
import en from '../locales/en.json';

const whisper = createWhisper();
whisper.addDictionary('en', en);
await whisper.init({ fallback: 'en' });
export const english = whisper.t;
