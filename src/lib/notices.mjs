// Turns the public notices from gky-api into plain text the page can show. Used in the visitor's browser, so every value is
// shown as text, never as HTML.
const TZ = 'Asia/Jakarta';

const valid = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
};

export function formatDate(iso) {
  const d = valid(iso);
  return d ? d.toLocaleDateString('id-ID', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }) : '';
}

export function formatDateTime(iso) {
  const d = valid(iso);
  if (!d) return '';
  const day = d.toLocaleDateString('id-ID', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = d.toLocaleTimeString('id-ID', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  return `${day}, pukul ${time}`;
}

// Only https addresses become pictures.
export function safeUrl(u) {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' ? x.href : null;
  } catch {
    return null;
  }
}

const text = (v) => (typeof v === 'string' ? v.trim() : '');

export function bereavementView(n) {
  const name = text(n.name);
  const age = Number.isInteger(n.age) && n.age > 0 ? ` (${n.age} tahun)` : '';
  const lines = [];
  if (n.passed_on) lines.push(`Berpulang: ${formatDate(n.passed_on)}`);
  if (n.service_at) lines.push(`Ibadah: ${formatDateTime(n.service_at)}`);
  if (text(n.service_place)) lines.push(`Tempat: ${text(n.service_place)}`);
  return { title: name + age, lines, notes: text(n.notes), photo: safeUrl(n.photo_url), alt: `Foto ${name}` };
}

export function weddingView(w) {
  const lines = [];
  if (w.wedding_at) lines.push(`Pemberkatan: ${formatDateTime(w.wedding_at)}`);
  if (text(w.place)) lines.push(`Tempat: ${text(w.place)}`);
  return { title: `${text(w.groom_name)} dan ${text(w.bride_name)}`, lines, notes: text(w.notes), photo: null, alt: '' };
}

export const VIEWS = { bereavements: bereavementView, weddings: weddingView };
