// Lights on (light) or off (dark). The system decides until the visitor does.
const KEY = 'colorfetti-site-theme', query = matchMedia('(prefers-color-scheme: dark)');
let chosen = null;
try { chosen = localStorage.getItem(KEY); } catch { /* No storage: the system decides. */ }
if (chosen !== 'light' && chosen !== 'dark') chosen = null;

export const lights = $state({ dark: chosen ? chosen === 'dark' : query.matches });
function show() {
  document.documentElement.dataset.theme = lights.dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = lights.dark ? '#17181d' : '#fffdf9';
}
query.addEventListener('change', () => { if (!chosen) { lights.dark = query.matches; show(); } });
export function switchLights() {
  lights.dark = !lights.dark;
  chosen = lights.dark ? 'dark' : 'light';
  try { localStorage.setItem(KEY, chosen); } catch { /* The choice lasts for this visit. */ }
  show();
}
