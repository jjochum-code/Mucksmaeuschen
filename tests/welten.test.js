'use strict';
/* Jede Welt aus welten/liste.js wird wirklich geladen und durch alle vier Stufen gespielt. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT, ladeBasis } = require('./umgebung.js');

const ids = [...ladeBasis().MM.WELTEN_LISTE];
const pause = () => new Promise((f) => setTimeout(f, 10));

test('Jeder Ordner unter welten/ steht in welten/liste.js', () => {
  const ordner = fs.readdirSync(path.join(ROOT, 'welten'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  assert.deepEqual([...ids].sort(), ordner.sort());
});

for (const id of ids) {
  test(`Welt „${id}“: Daten sind vollständig`, async () => {
    const { MM, fehler } = ladeBasis();
    await MM.welten.laden();
    assert.deepEqual(fehler, []);
    const welt = MM.welten.liste.find((w) => w.id === id);
    assert.ok(welt, 'welt.js meldet sich nicht mit der id des Ordners an');
    assert.ok(welt.name && welt.beschreibung);
    assert.ok(fs.existsSync(path.join(ROOT, 'welten', id, welt.vorschau)), `Vorschaubild ${welt.vorschau} fehlt`);
    const items = welt.items.map((i) => i.id);
    for (const k of welt.kreaturen) for (const b of k.braucht) assert.ok(items.includes(b), `${k.id} braucht unbekanntes Item ${b}`);
  });

  test(`Welt „${id}“: läuft ohne Fehler durch alle Stufen`, async () => {
    const { MM, fehler, laufen, canvas } = ladeBasis();
    await MM.welten.laden();
    const c = canvas();
    await MM.welten.aktivieren(id, c);
    assert.equal(MM.welten.aktiv.id, id);
    await pause(); // Bilder laden
    for (const stufe of [0, 1, 2, 3, 2, 0]) {
      MM.welten.setStufe(stufe);
      laufen(15);
    }
    c.clientWidth = 390; c.clientHeight = 844; // Fenster ändert die Größe (Handy hochkant)
    laufen(5);
    assert.deepEqual(fehler, []);
  });
}
