'use strict';
// Everything runs locally from data.js. Nothing is stored or sent anywhere.

const BY_CODE = new Map(TC_DATA.map(e => [e.c.toUpperCase(), e]));
const POPULAR = ['150', '570', '971', '846', '810', '290', 'CP2000', 'CP14', '5071C', 'CP504'];
const TOKEN_RE = /(?<!\w)(?:CP|LT)\s?-?\d{1,4}[A-Z]{0,2}(?!\w)|(?<![$\w.,\-\/])\d{1,4}[A-Z]?(?!\w|[.,\-\/]\d)/gi;

const q = document.getElementById('q');
const results = document.getElementById('results');
const status = document.getElementById('status');
const chips = document.getElementById('chips');

function norm(token) {
  return token.toUpperCase().replace(/[\s-]/g, '');
}

function codesInText(text) {
  const found = [];
  const seen = new Set();
  for (const m of text.matchAll(TOKEN_RE)) {
    const key = norm(m[0]);
    if (BY_CODE.has(key) && !seen.has(key)) {
      seen.add(key);
      found.push(BY_CODE.get(key));
    }
  }
  return found;
}

function wordSearch(text) {
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 1);
  if (!words.length) return [];
  return TC_DATA.filter(e => {
    const hay = (e.c + ' ' + e.s + ' ' + e.m).toLowerCase();
    return words.every(w => hay.includes(w));
  });
}

function prefixSearch(text) {
  const key = norm(text);
  if (!key) return [];
  return TC_DATA.filter(e => e.c.toUpperCase().startsWith(key));
}

function kindLabel(e) {
  return e.k === 'tc' ? 'Transcript code' : 'IRS notice / letter';
}

function el(tag, attrs, children) {
  const n = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') n.textContent = v; else n.setAttribute(k, v);
  }
  (children || []).forEach(c => n.appendChild(c));
  return n;
}

function renderItem(e, open) {
  const detailId = 'd-' + e.c;
  const btn = el('button', { type: 'button', 'aria-expanded': String(!!open), 'aria-controls': detailId }, [
    el('span', { class: 'badge', text: e.c }),
    el('span', null, [el('span', { class: 'kind', text: kindLabel(e) }), el('span', { class: 'short', text: e.s })])
  ]);
  const detail = el('div', { class: 'detail', id: detailId }, [el('p', { text: e.m })]);
  if (e.t) {
    detail.appendChild(el('h3', { text: 'Timing' }));
    detail.appendChild(el('p', { text: e.t }));
  }
  if (e.d && e.d.length) {
    detail.appendChild(el('h3', { text: 'What to do' }));
    detail.appendChild(el('ul', null, e.d.map(t => el('li', { text: t }))));
  }
  if (e.r && e.r.length) {
    const rel = e.r.filter(r => BY_CODE.has(r.toUpperCase()));
    if (rel.length) {
      detail.appendChild(el('h3', { text: 'Related' }));
      const row = el('div', { class: 'chips' });
      rel.forEach(r => row.appendChild(chip(r)));
      detail.appendChild(row);
    }
  }
  detail.appendChild(el('a', { class: 'more', href: e.u, target: '_blank', rel: 'noopener', text: 'Full explanation on TranscriptCodes.com →' }));
  detail.hidden = !open;
  btn.addEventListener('click', () => {
    detail.hidden = !detail.hidden;
    btn.setAttribute('aria-expanded', String(!detail.hidden));
  });
  return el('li', { class: 'item' }, [btn, detail]);
}

function chip(code) {
  const b = el('button', { type: 'button', class: 'chip', text: code });
  b.addEventListener('click', () => { q.value = code; run(); q.focus(); });
  return b;
}

function show(list, message) {
  results.replaceChildren(...list.slice(0, 40).map((e, i) => renderItem(e, list.length === 1 || (i === 0 && list.length <= 3))));
  status.textContent = message;
}

function run() {
  const text = q.value.trim();
  chips.hidden = text.length > 0;
  if (!text) { results.replaceChildren(); status.textContent = ''; return; }

  const inText = codesInText(text);
  const looksPasted = text.length > 24 || /\n/.test(text);
  if (inText.length > 1 || (looksPasted && inText.length)) {
    show(inText, `Found ${inText.length} code${inText.length === 1 ? '' : 's'} in your text.`);
    return;
  }
  if (inText.length === 1) { show(inText, ''); return; }

  let list = prefixSearch(text);
  if (!list.length) list = wordSearch(text);
  if (list.length) {
    show(list, list.length === 1 ? '' : `${list.length} matches`);
  } else {
    results.replaceChildren();
    status.textContent = 'No match. Try a 3-digit code like 846, or a notice like CP2000.';
  }
}

POPULAR.filter(c => BY_CODE.has(c)).forEach(c => chips.appendChild(chip(c)));
q.addEventListener('input', run);

// Opened from the right-click menu as a tab: lookup.html?q=...
const params = new URLSearchParams(location.search);
if (params.has('q')) {
  document.body.classList.add('tab');
  q.value = params.get('q').slice(0, 2000);
  run();
}
