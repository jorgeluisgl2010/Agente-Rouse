#!/usr/bin/env node
// QA visual de una página web en móvil, tablet y desktop.
// Uso: node revisar-pagina.mjs <url|archivo.html> [--salida dir] [--lighthouse]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { execSync, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const objetivo = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--salida');
if (!objetivo) { console.log('Uso: node revisar-pagina.mjs <url|archivo.html> [--salida dir] [--lighthouse]'); process.exit(2); }
const salida = path.resolve(args.includes('--salida') ? args[args.indexOf('--salida') + 1] : 'qa');
const conLighthouse = args.includes('--lighthouse');
const url = /^https?:\/\//.test(objetivo) ? objetivo : pathToFileURL(path.resolve(objetivo)).href;
fs.mkdirSync(salida, { recursive: true });

function navegador() {
  return [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find(p => fs.existsSync(p));
}
let puppeteer;
try { puppeteer = createRequire(import.meta.url)('puppeteer-core'); }
catch {
  const raiz = execSync('npm root -g').toString().trim();
  try { puppeteer = createRequire(path.join(raiz, 'x.js'))('puppeteer-core'); }
  catch { console.log('Falta puppeteer-core: npm i -g puppeteer-core'); process.exit(2); }
}
const exe = navegador();
if (!exe) { console.log('No encuentro Chrome ni Edge (define CHROME_PATH)'); process.exit(2); }

const VISTAS = [
  { nombre: 'movil', w: 375, h: 812, dpr: 2, tactil: true },
  { nombre: 'tablet', w: 768, h: 1024, dpr: 2, tactil: true },
  { nombre: 'desktop', w: 1280, h: 800, dpr: 1, tactil: false },
  { nombre: 'grande', w: 1920, h: 1080, dpr: 1, tactil: false },
];
const fallos = [], avisos = [];
const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--allow-file-access-from-files'] });

for (const v of VISTAS) {
  const page = await browser.newPage();
  await page.setViewport({ width: v.w, height: v.h, deviceScaleFactor: v.dpr, isMobile: v.tactil, hasTouch: v.tactil });
  const consola = [], rotos = [], pesos = new Map();
  page.on('console', m => { if (m.type() === 'error') consola.push(m.text().slice(0, 160)); });
  page.on('pageerror', e => consola.push(String(e.message).slice(0, 160)));
  page.on('requestfailed', r => rotos.push(r.url()));
  page.on('response', async r => {
    try { if (r.request().resourceType() === 'image') pesos.set(r.url(), (await r.buffer()).length); } catch {}
  });
  const resp = await page.goto(url, { waitUntil: 'networkidle0', timeout: 90000 });
  if (resp && resp.status() >= 400) {
    await browser.close();
    console.log(`BLOQUEADO: la página respondió HTTP ${resp.status()} al navegador automático (protección anti-bots o error). ` +
      'Las capturas no serían de la web real: mide en local (servidor de desarrollo o build de producción) o en un entorno de pruebas sin desafío.');
    process.exit(2);
  }
  // Recorre la página para disparar lazy loading y animaciones de scroll.
  await page.evaluate(async () => {
    // Sin desplazamiento suave: si no, la captura de "pantalla1" sale a medio camino.
    document.documentElement.style.setProperty('scroll-behavior', 'auto', 'important');
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
    scrollTo(0, 0);
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
  });
  await new Promise(r => setTimeout(r, 600));

  const d = await page.evaluate((tactil) => {
    const sel = el => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; else if (el.classList.length) s += '.' + [...el.classList].slice(0, 2).join('.'); return s; };
    const r = { desborde: [], sinAlt: [], sinTam: [], tactiles: [], transAll: [], css: { animaciones: false, reducido: false }, escalaImg: [] };
    const ancho = document.documentElement.clientWidth;
    // Elementos que se salen del ancho de pantalla (aunque html/body los recorten con overflow-x: clip),
    // salvo los que estén dentro de un contenedor con su propio scroll o recorte (carruseles).
    const recortado = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true; return false; };
    for (const el of document.querySelectorAll('body *')) {
      const b = el.getBoundingClientRect();
      if (b.width && (b.right > ancho + 1 || b.left < -1) && getComputedStyle(el).position !== 'fixed' && !el.closest('[aria-hidden="true"]') && !recortado(el)) { r.desborde.push(sel(el)); if (r.desborde.length >= 5) break; }
    }
    if (!r.desborde.length && document.documentElement.scrollWidth > ancho + 1) r.desborde.push('documento');
    for (const img of document.images) {
      if (!img.hasAttribute('alt')) r.sinAlt.push(img.currentSrc || img.src);
      if (!(img.getAttribute('width') && img.getAttribute('height')) && !getComputedStyle(img).aspectRatio.includes('/')) r.sinTam.push(img.currentSrc || img.src);
      const b = img.getBoundingClientRect();
      if (b.width > 0 && img.naturalWidth > b.width * devicePixelRatio * 2.2) r.escalaImg.push(`${(img.currentSrc || img.src).split('/').pop()} (${img.naturalWidth}px para ${Math.round(b.width)}px)`);
    }
    if (tactil) for (const el of document.querySelectorAll('a[href], button, input, select, textarea, [role=button]')) {
      const b = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (!b.width || cs.visibility === 'hidden' || cs.display === 'inline' && el.closest('p, li')) continue;
      if (b.width < 44 && b.height < 44) { r.tactiles.push(`${sel(el)} ${Math.round(b.width)}x${Math.round(b.height)}`); if (r.tactiles.length >= 8) break; }
    }
    for (const el of document.querySelectorAll('*')) {
      const t = getComputedStyle(el).transitionProperty;
      if (t && t.split(',').some(p => p.trim() === 'all') && getComputedStyle(el).transitionDuration.split(',').some(x => parseFloat(x) > 0)) { r.transAll.push(sel(el)); if (r.transAll.length >= 5) break; }
    }
    const recorre = reglas => { for (const x of reglas) {
      try {
        if (x.type === 7 || /@keyframes/.test(x.cssText)) r.css.animaciones = true;
        if (x.media && /prefers-reduced-motion/.test(x.media.mediaText)) r.css.reducido = true;
        if (x.cssRules) recorre(x.cssRules);
      } catch {} } };
    for (const s of document.styleSheets) { try { recorre(s.cssRules); } catch {} }
    const h1 = document.querySelectorAll('h1').length;
    return { ...r, h1, titulo: document.title, desc: document.querySelector('meta[name=description]')?.content || '', viewport: !!document.querySelector('meta[name=viewport]') };
  }, v.tactil);

  await page.screenshot({ path: path.join(salida, `${v.nombre}-${v.w}.png`), fullPage: true });
  await page.screenshot({ path: path.join(salida, `${v.nombre}-${v.w}-pantalla1.png`) });
  const k = `[${v.nombre} ${v.w}px]`;
  if (d.desborde.length) fallos.push(`${k} scroll horizontal: ${d.desborde.join(', ')}`);
  if (d.tactiles.length) fallos.push(`${k} objetivos táctiles <44px: ${d.tactiles.join('; ')}`);
  if (d.transAll.length) fallos.push(`${k} transition: all en ${d.transAll.join(', ')}`);
  if (consola.length) fallos.push(`${k} errores de consola: ${[...new Set(consola)].slice(0, 3).join(' | ')}`);
  if (rotos.length) fallos.push(`${k} recursos rotos: ${[...new Set(rotos)].slice(0, 3).join(', ')}`);
  if (d.escalaImg.length) avisos.push(`${k} imágenes mucho más grandes que su tamaño en pantalla (usa srcset): ${d.escalaImg.slice(0, 3).join('; ')}`);
  for (const [u, b] of pesos) if (b > 300 * 1024) avisos.push(`${k} imagen de ${Math.round(b / 1024)} KB: ${u.split('/').pop()}`);
  if (v.nombre === 'movil') {
    if (d.sinAlt.length) fallos.push(`imágenes sin alt: ${d.sinAlt.slice(0, 3).join(', ')}`);
    if (d.sinTam.length) fallos.push(`imágenes sin width/height (causan CLS): ${d.sinTam.slice(0, 3).map(s => s.split('/').pop()).join(', ')}`);
    if (d.css.animaciones && !d.css.reducido) fallos.push('hay animaciones sin @media (prefers-reduced-motion)');
    if (d.h1 !== 1) avisos.push(`la página tiene ${d.h1} h1 (debe tener 1)`);
    if (!d.titulo) fallos.push('falta <title>');
    if (!d.desc) avisos.push('falta meta description');
    if (!d.viewport) fallos.push('falta <meta name="viewport">');
  }
  await page.close();
}
await browser.close();

if (conLighthouse) {
  if (!/^https?:/.test(url)) avisos.push('Lighthouse necesita una URL http(s): sirve la página (p. ej. npx serve) y repite');
  // npx en Windows necesita shell: solo se admiten caracteres de URL sin metacaracteres de shell.
  else if (!/^https?:\/\/[A-Za-z0-9.\-:\/_?=%~#+,]+$/.test(url)) avisos.push('Lighthouse: la URL tiene caracteres no permitidos (&, comillas, espacios…); usa una URL más simple');
  else for (const modo of ['movil', 'desktop']) {
    const out = path.join(salida, `lighthouse-${modo}.json`);
    const extra = modo === 'desktop' ? ['--preset=desktop'] : [];
    spawnSync('npx', ['--yes', 'lighthouse', url, '--quiet', '--output=json', `--output-path="${out}"`, `--chrome-path="${exe}"`, '--chrome-flags=--headless=new', ...extra], { shell: true, stdio: 'ignore', timeout: 240000 });
    if (!fs.existsSync(out)) { avisos.push(`Lighthouse ${modo}: no se pudo ejecutar`); continue; }
    const j = JSON.parse(fs.readFileSync(out, 'utf8'));
    if (j.runtimeError) { avisos.push(`Lighthouse ${modo}: no pudo cargar la página (${j.runtimeError.code}); no hay medición`); continue; }
    const meta = modo === 'movil' ? 90 : 95;
    // Solo las 4 categorías clásicas; las nuevas o sin puntuación no cuentan.
    const n = Object.fromEntries(['performance', 'accessibility', 'best-practices', 'seo']
      .filter(c => j.categories[c] && j.categories[c].score !== null)
      .map(c => [c, Math.round(j.categories[c].score * 100)]));
    const lcp = j.audits['largest-contentful-paint']?.numericValue, cls = j.audits['cumulative-layout-shift']?.numericValue;
    console.log(`Lighthouse ${modo}: rend ${n.performance} · acc ${n.accessibility} · bp ${n['best-practices']} · seo ${n.seo} · LCP ${(lcp / 1000).toFixed(2)}s · CLS ${cls?.toFixed(3)}`);
    for (const [c, s] of Object.entries(n)) if (s < meta) fallos.push(`Lighthouse ${modo} ${c} ${s} < ${meta}`);
    if (lcp > 2500) fallos.push(`Lighthouse ${modo} LCP ${(lcp / 1000).toFixed(2)}s > 2,5s`);
    if (cls > 0.1) fallos.push(`Lighthouse ${modo} CLS ${cls.toFixed(3)} > 0,1`);
  }
}

console.log(`Capturas en ${salida}`);
for (const a of avisos) console.log('AVISO ' + a);
for (const f of fallos) console.log('FALLO ' + f);
console.log(fallos.length ? `NO APTO (${fallos.length} fallos, ${avisos.length} avisos)` : `APTO (${avisos.length} avisos)`);
process.exit(fallos.length ? 1 : 0);
