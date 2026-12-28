'use strict';
/* Prüft das Versprechen „kein Internet nötig“ und dass alle eingebundenen Dateien da sind. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT } = require('./umgebung.js');

const lies = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
function dateien(ordner, endung) {
  return fs.readdirSync(path.join(ROOT, ordner), { recursive: true }).filter((f) => f.endsWith(endung)).map((f) => path.join(ordner, f));
}

test('index.html bindet nur vorhandene, eigene Dateien ein', () => {
  const html = lies('index.html');
  const refs = [...html.matchAll(/<(?:script|link|img|source|audio|video|iframe)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 5);
  for (const r of refs) {
    assert.doesNotMatch(r, /^(https?:)?\/\//, `lädt von fremdem Server: ${r}`);
    assert.ok(fs.existsSync(path.join(ROOT, r)), `fehlt: ${r}`);
  }
});

test('CSS und JavaScript laden nichts von fremden Servern', () => {
  for (const f of dateien('css', '.css')) assert.doesNotMatch(lies(f), /(url\(|@import)\s*["']?(https?:)?\/\//, f);
  for (const f of [...dateien('js', '.js'), ...dateien('welten', '.js')]) {
    assert.doesNotMatch(lies(f), /(\bsrc\s*=|\b(?:fetch|import|importScripts|WebSocket|EventSource|sendBeacon|open)\s*\()[^;\n]{0,80}["'`](?:(?:https?|wss?):)?\/\//, f);
  }
});
