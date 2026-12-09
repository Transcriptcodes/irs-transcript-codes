'use strict';
// Right-click lookup. No data is stored or sent anywhere.
// Chrome/Edge load data.js here; Firefox loads it first via manifest "scripts".
if (typeof importScripts === 'function') importScripts('data.js');

const BY_CODE = new Map(TC_DATA.map(e => [e.c.toUpperCase(), e]));
const TOKEN_RE = /(?<!\w)(?:CP|LT)\s?-?\d{1,4}[A-Z]{0,2}(?!\w)|(?<![$\w.,\-\/])\d{1,4}[A-Z]?(?!\w|[.,\-\/]\d)/gi;

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'tc-lookup',
    title: 'Look up IRS code "%s"',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== 'tc-lookup' || !info.selectionText) return;
  const text = info.selectionText.slice(0, 2000);
  const codes = [];
  for (const m of text.matchAll(TOKEN_RE)) {
    const key = m[0].toUpperCase().replace(/[\s-]/g, '');
    if (BY_CODE.has(key) && !codes.includes(key)) codes.push(key);
  }
  if (codes.length === 1) {
    chrome.tabs.create({ url: BY_CODE.get(codes[0]).u });
  } else {
    chrome.tabs.create({ url: chrome.runtime.getURL('popup.html') + '?q=' + encodeURIComponent(text) });
  }
});
