// Prototype handoff. No network, server, auth, or production order IDs.
const PREFIX = 'modenna.night.order.v1:';
export const formats = Object.freeze(['swipe', 'editorial', 'profile']);
const idPattern = /^TEST-[0-9A-F]{24}$/;
const photoPattern = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
function required(value, max) {
  if (typeof value !== 'string' || value.length > max || !value.trim()) throw new TypeError('Invalid order field');
  return value.trim();
}
function optional(value, max) {
  return value === undefined || value === '' ? '' : required(value, max);
}
function key(id) {
  if (typeof id !== 'string' || !idPattern.test(id)) throw new TypeError('Invalid test order ID');
  return PREFIX + id;
}
export function normalizeBrief(draft) {
  if (draft === null || typeof draft !== 'object' || !formats.includes(draft.format)) throw new TypeError('Unknown format');
  const tones = ['night', 'forest', 'glass'];
  const photo = draft.photo ?? '';
  if (typeof photo !== 'string' || photo.length > 1000000 || (photo && !photoPattern.test(photo))) throw new TypeError('Invalid demo photo');
  return Object.freeze({
    format: draft.format,
    name: required(draft.name, 70),
    role: required(draft.role, 90),
    about: optional(draft.about, 240),
    tone: tones.includes(draft.tone) ? draft.tone : 'night',
    photo
  });
}
export function saveTestOrder(storage, id, draft) {
  const storageKey = key(id);
  const payload = JSON.stringify({schema: 1, id, ...normalizeBrief(draft)});
  const prior = storage.getItem(storageKey);
  if (prior === payload) return id;
  if (prior !== null) throw new Error('Test order already exists with different content');
  storage.setItem(storageKey, payload);
  return id;
}
export function openTestOrder(storage, id) {
  const raw = storage.getItem(key(id));
  if (raw === null) return null;
  try {
    const d = JSON.parse(raw);
    if (!d || d.schema !== 1 || d.id !== id) return null;
    return Object.freeze({schema: 1, id, ...normalizeBrief(d)});
  } catch {
    return null;
  }
}
export function newTestId(secureRandom = globalThis.crypto) {
  const bytes = secureRandom.getRandomValues(new Uint8Array(12));
  return 'TEST-' + Array.from(bytes, b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
}
