'use strict';
/*
 * Nachgebauter Browser für die Tests: lädt Skripte und Bilder aus dem Projektordner
 * und stellt ein Canvas bereit, das nur echte Canvas-Befehle kennt (Tippfehler fallen auf).
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');

const BEFEHLE = ['save', 'restore', 'fillRect', 'clearRect', 'strokeRect', 'beginPath', 'closePath', 'moveTo', 'lineTo',
  'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo', 'fill', 'stroke', 'clip',
  'translate', 'scale', 'rotate', 'transform', 'setTransform', 'resetTransform', 'drawImage', 'fillText', 'strokeText',
  'setLineDash', 'putImageData', 'isPointInPath'];
const WERTE = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'globalAlpha',
  'globalCompositeOperation', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'font', 'textAlign', 'textBaseline',
  'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY', 'filter'];

function canvas() {
  const c = { width: 300, height: 150, clientWidth: 1280, clientHeight: 720, style: {} };
  const verlauf = () => ({ addColorStop(pos, farbe) {
    if (!(pos >= 0 && pos <= 1) || typeof farbe !== 'string') throw new Error(`addColorStop(${pos}, ${farbe})`);
  } });
  const daten = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
  const ziel = {
    canvas: c, createLinearGradient: verlauf, createRadialGradient: verlauf, createPattern: () => ({}),
    measureText: (t) => ({ width: String(t).length * 6 }),
    getImageData: (x, y, w, h) => daten(w, h), createImageData: daten,
  };
  for (const b of BEFEHLE) {
    ziel[b] = (...args) => {
      if (args.some((a) => a === undefined || Number.isNaN(a))) throw new Error(`ctx.${b}(${args.map(String).join(', ')})`);
    };
  }
  for (const w of WERTE) ziel[w] = '';
  const ctx = new Proxy(ziel, {
    get(o, k) { if (typeof k === 'string' && !(k in o)) throw new Error(`ctx.${k} gibt es nicht`); return o[k]; },
    set(o, k, v) { if (!(k in o)) throw new Error(`ctx.${String(k)} gibt es nicht`); o[k] = v; return true; },
  });
  c.getContext = () => ctx;
  return c;
}

/** Lädt die Grundskripte (ohne Oberfläche). fehler sammelt alles, was in der Konsole landen würde. */
function ladeBasis() {
  const fehler = [];
  const bilder = new Map(); // rAF-Nummer → Funktion
  let nr = 0;
  const notiere = (...a) => fehler.push(a.map((x) => (x && x.stack) || String(x)).join(' '));

  class Bild {
    set src(url) {
      this.quelle = url;
      const da = fs.existsSync(path.join(ROOT, url));
      if (!da) fehler.push(`Bild fehlt: ${url}`);
      this.complete = da;
      this.width = this.height = this.naturalWidth = this.naturalHeight = da ? 64 : 0;
      setImmediate(() => { const f = da ? this.onload : this.onerror; if (f) f.call(this); });
    }
    get src() { return this.quelle; }
    addEventListener(art, f) { this['on' + art] = f; }
  }

  const umgebung = {
    console: { log() {}, info() {}, warn: notiere, error: notiere },
    setTimeout, clearTimeout, Image: Bild,
    location: { search: '' },
    requestAnimationFrame: (f) => { bilder.set(++nr, f); return nr; },
    cancelAnimationFrame: (n) => bilder.delete(n),
    fetch: () => Promise.reject(new Error('kein Webserver')),
    document: {
      createElement: (art) => (art === 'canvas' ? canvas() : art === 'img' ? new Bild() : {}),
      head: { appendChild(s) {
        setImmediate(() => {
          try { lade(s.src); } catch (e) { notiere(e); s.onerror(); return; }
          s.onload();
        });
      } },
    },
  };
  umgebung.window = umgebung;
  vm.createContext(umgebung);
  const lade = (datei) => vm.runInContext(fs.readFileSync(path.join(ROOT, datei), 'utf8'), umgebung, { filename: pathToFileURL(path.join(ROOT, datei)).href });
  ['js/config.js', 'js/loudness.js', 'js/welten.js', 'welten/liste.js'].forEach(lade);

  let uhr = 0;
  /** Lässt die Welt so viele Sekunden laufen (30 Bilder pro Sekunde). */
  function laufen(sekunden) {
    for (let i = 0; i < sekunden * 30; i++) {
      uhr += 1000 / 30;
      const jetzt = [...bilder.values()];
      bilder.clear();
      jetzt.forEach((f) => f(uhr));
    }
  }
  return { MM: umgebung.MM, fehler, laufen, canvas };
}

module.exports = { ROOT, ladeBasis };
