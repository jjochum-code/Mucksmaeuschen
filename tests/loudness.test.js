'use strict';
/* Lautstärke-Logik: Glättung, Stufen und Haltezeiten. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { ladeBasis } = require('./umgebung.js');

const { MM } = ladeBasis();
const L = MM.loudness;
const GRENZEN = [9, 16, 23];

/** Spielt einen Pegel (dB über Grundpegel) für die angegebene Zeit ab, 50 Bilder pro Sekunde. */
function spiele(tracker, uhr, relDb, ms) {
  let r;
  for (let i = 0; i < ms / 20; i++) { uhr.t += 20; r = tracker.update(tracker.baseline + relDb, uhr.t, 20, GRENZEN); }
  return r;
}

test('Median ist robust gegen Ausreißer', () => {
  assert.equal(L.median([-50, -51, 0]), -50);
  assert.equal(L.median([1, 2, 3, 4]), 2.5);
  assert.ok(Number.isNaN(L.median([])));
});

test('Glättung startet beim ersten Wert und nähert sich dem Ziel', () => {
  assert.equal(L.ema(null, -40, 20, 900), -40);
  const einmalTau = L.ema(0, 10, 900, 900);
  assert.ok(Math.abs(einmalTau - 6.32) < 0.01);
});

test('Stufe zählt die erreichten Schwellen', () => {
  assert.deepEqual([0, 8.9, 9, 16, 22.9, 23, 60].map((db) => L.stageFor(db, GRENZEN)), [0, 0, 1, 2, 2, 3, 3]);
});

test('Kurzes Husten ändert die Stufe nicht', () => {
  const t = new L.LoudnessTracker(-60), uhr = { t: 0 };
  spiele(t, uhr, 0, 3000);
  spiele(t, uhr, 30, 300);
  assert.equal(t.stage, 0);
  assert.equal(spiele(t, uhr, 0, 5000).stage, 0);
});

test('Anhaltender Lärm führt bis „Zu laut“, Ruhe wieder zurück', () => {
  const t = new L.LoudnessTracker(-60), uhr = { t: 0 };
  spiele(t, uhr, 0, 1000);
  assert.equal(spiele(t, uhr, 35, 8000).stage, 3);
  assert.equal(spiele(t, uhr, 0, 10000).stage, 0);
});

test('Neuer Grundpegel setzt die Messung zurück', () => {
  const t = new L.LoudnessTracker(-60), uhr = { t: 0 };
  spiele(t, uhr, 35, 8000);
  t.setBaseline(-30);
  assert.equal(t.stage, 0);
  assert.equal(t.baseline, -30);
});

test('Konfiguration passt zusammen', () => {
  const { STAGES, PHASES, DEFAULT_PHASE_ID, METER_RANGE } = MM.config;
  assert.ok(PHASES.some((p) => p.id === DEFAULT_PHASE_ID));
  for (const p of PHASES) {
    assert.equal(p.thresholds.length, STAGES.length - 1, p.id);
    p.thresholds.forEach((s, i) => assert.ok(s > (i ? p.thresholds[i - 1] : METER_RANGE.min) && s <= METER_RANGE.max, p.id));
  }
});
