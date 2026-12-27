// Cleans the department description in the visitor's browser with the same list the server uses
// (docs/PUBLIC_NOTICES_API.md in gky-api): p br strong em u s h2 h3 h4 ul ol li blockquote, and a with an http, https or mailto href.
// Anything else is unwrapped (its text stays) and every attribute except a's href is dropped.
const KEEP = new Set(['P', 'BR', 'STRONG', 'EM', 'U', 'S', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'A']);
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'MATH']);

function safeHref(h) {
  try {
    const u = new URL(h, 'https://invalid.example');
    return ['http:', 'https:', 'mailto:'].includes(u.protocol) && /^(https?:|mailto:)/i.test(h.trim()) ? h.trim() : null;
  } catch {
    return null;
  }
}

function copy(node, into, doc) {
  for (const child of [...node.childNodes]) {
    if (child.nodeType === 3) { into.append(doc.createTextNode(child.nodeValue)); continue; }
    if (child.nodeType !== 1) continue;
    const tag = child.tagName.toUpperCase();
    if (DROP.has(tag)) continue;
    if (!KEEP.has(tag)) { copy(child, into, doc); continue; }
    const out = doc.createElement(tag.toLowerCase());
    if (tag === 'A') {
      const href = safeHref(child.getAttribute('href') ?? '');
      if (href) { out.setAttribute('href', href); out.setAttribute('rel', 'noopener'); }
    }
    copy(child, out, doc);
    into.append(out);
  }
}

/** Returns a DocumentFragment that is safe to append to the page. */
export function cleanHtml(raw, doc = document) {
  const parsed = new DOMParser().parseFromString(`<body>${typeof raw === 'string' ? raw : ''}</body>`, 'text/html');
  const frag = doc.createDocumentFragment();
  copy(parsed.body, frag, doc);
  return frag;
}
