// `t` translates: the messages are under importErrors in src/locales/en.json.
// Keep only a few safe labels, never decoder exception text or signed URLs.
const EXAMPLES = 3, NAME_LENGTH = 48;
const limits = new Set(['IMAGE_PIXEL_LIMIT', 'IMAGE_SIZE_LIMIT', 'GIF_PIXEL_LIMIT']);

export const importFailureDuration = text => Math.max(9000, Math.min(30000, text.length * 75));

function label(source, t) {
  let name = typeof source === 'string' ? source : source?.name;
  if (typeof name !== 'string' || !name) return t('importErrors.unnamed');
  if (/^https?:\/\//i.test(name)) {
    try { name = new URL(name).pathname.split('/').pop(); }
    catch { return t('importErrors.dropped'); }
    try { name = decodeURIComponent(name); } catch { /* Keep the path segment, never the query. */ }
  }
  name = (name || '').split(/[\\/]/).pop()
    .replace(/[\u0000-\u001f\u007f-\u009f\p{Bidi_Control}]/gu, '')
    .replace(/[“”]/g, '"').trim();
  let short = '', count = 0;
  for (const point of name) {
    if (count++ === NAME_LENGTH) return short + '…';
    short += point;
  }
  return short || t('importErrors.unnamed');
}

function reason(error, download) {
  if (download) return error?.name === 'TimeoutError'
    ? 'importErrors.timeout'
    : 'importErrors.download';
  if (error?.code === 'ARTWORK_MEMORY_LIMIT') return 'importErrors.memory';
  if (limits.has(error?.code)) return 'importErrors.limit';
  if (error?.code === 'GIF_INVALID') return 'importErrors.gif';
  if (error?.code === 'IMAGE_UNSUPPORTED' || error?.name === 'NotSupportedError')
    return 'importErrors.unsupported';
  return 'importErrors.decode';
}

export function importFailures(t) {
  let count = 0;
  const examples = [];
  return {
    add(source, error, { download = false } = {}) {
      if (error?.name === 'AbortError') return;
      count++;
      if (examples.length < EXAMPLES) examples.push(t(reason(error, download), { name: label(source, t) }));
    },
    message() {
      if (!count) return '';
      const remaining = count - examples.length;
      return [t('importErrors.skipped', { count }), ...examples, ...(remaining ? [t('importErrors.more', { count: remaining })] : [])].join(' ');
    },
  };
}
