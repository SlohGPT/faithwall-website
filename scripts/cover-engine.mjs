/**
 * Cover engine 2.0.0 (2026-12-06). The SAME file ships on every app site (FaithWall, QuranWall, NoteWall, Vocabee,
 * DreamWall, Samurai Vault): copy it byte-identical and compare `shasum -a 256 scripts/cover-engine.mjs`. Each site
 * keeps its own data (brand.json, kit, fonts, patterns, art) and its own build script; nothing site-specific lives
 * in this file. Spec: seo-command-center docs/machine-v4.md §9 and brand-briefs.md. FaithWall holds the canonical copy.
 *
 * Two renderers in one file:
 * - v1 (1.0.0-1.1.0, API unchanged: W, H, esc, hookHtml, homeGridScreen, LAYOUT_NAMES, coverHtml, launch): the
 *   real-looking iPhone lock-screen cover, drawn as HTML in headless Google Chrome over CDP, no npm dependencies.
 *   In v2 it is the "iphone" style: how-to posts only, at most 1 cover in 6. Its rules are below.
 * - v2 (2.0.0): the vector thumbnail factory, BRAND FIRST (section "v2" further down). A site's brand.json holds its
 *   real colours, fonts (OFL), app icon, palettes, templates, signature shapes, patterns and art, and picks 3-5 of
 *   the engine's styles with weights. Each site has its own main style that no other site uses (FaithWall Lamplight
 *   duotone, QuranWall gold lattice, NoteWall sticky stack, Vocabee stickers, DreamWall vision board, Samurai Vault
 *   woodblock poster). The hook is measured and wrapped exactly; QA gates run on the real pixels, a brand gate
 *   proves every colour and font on the cover, and a neighbour rule keeps a blog grid from repeating itself.
 *   Rendered with @resvg/resvg-js and encoded with sharp, both installed OUTSIDE the repo (never in package.json,
 *   so site deploys stay light):
 *     npm i --prefix /tmp/cover-deps @resvg/resvg-js@2.6.2 sharp@0.35.6 --no-save --silent
 *   or set COVER_DEPS to a folder whose node_modules holds both. Code that only uses v1 never loads them.
 *
 * CLI (v2):
 *   node scripts/cover-engine.mjs check  <brandDir>          lint brand.json (colours, fonts, licences, kit, palettes, templates, styles)
 *   node scripts/cover-engine.mjs test   [brandDir]          self-tests; with a brand, one cover per style template through every gate
 *   node scripts/cover-engine.mjs kit    <brandDir> out.jpg  the kit in four treatments
 *   node scripts/cover-engine.mjs sample <brandDir> out.jpg  one cover per style on a contact sheet
 *
 * v1, what a cover is (the "killer thumbnail" rules, see the site's covers skill):
 * - 1600x1067 (3:2). Everything that matters sits inside the centre 16:9 band (y 84-983), because the post hero
 *   crops to 16:9 from 768 px, and it still reads at the 112 px phone card.
 * - Left: a topic pill (icon + topic), the HOOK (2-5 words, one *accent* word, huge) and an optional badge
 *   (a number or a short fact). The hook never repeats the title; it is the reason to click.
 * - A real-looking iPhone, tilted, bleeding off the frame, its lock screen showing the post's own content (a verse,
 *   an ayah, a note), in one of six layouts (right, left, fan, duo, closeup, number) so a blog grid never shows
 *   the same composition twice in a row (1.1.0, Karol 11-18: "same style, but different positions, different
 *   ideas"). An optional float card (an iOS-style notification) adds the post's own idea: a Focus pill, a
 *   reminder, a streak.
 * - Background: the site's dark base, a coloured light behind the phone, a faint site pattern, film grain and a
 *   vignette. The brand mark (app icon + name) sits bottom left.
 */
import { mkdtempSync, rmSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { spawn } from 'child_process';
import { tmpdir } from 'os';
import { join, dirname, resolve, basename } from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

export const ENGINE_VERSION = '2.0.0';
export const W = 1600;
export const H = 1067;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** "18 verses for *Christmas*" -> escaped HTML with the starred words in <em>. */
export function hookHtml(hook) {
  return esc(hook).replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>',
)}")`;

/**
 * One phone: frame + screen. `screen` = { bg, overlay?, time, date?, inner, home? } where inner is the site's
 * HTML for the content area (it may use class "fit" on one element: the engine grows its font until the box is
 * full). `home: true` draws a Home Screen instead (no clock; inner fills the whole screen).
 */
function phoneHtml(screen, cls = '') {
  const lock = screen.home ? '' : `<div class="date" style="color:${screen.time}">${esc(screen.date || 'Tuesday, March 10')}</div>
<div class="time" style="color:${screen.time}">9:41</div>`;
  return `<div class="phone ${cls}"><span class="btn b1"></span><span class="btn b2"></span><span class="btn b3"></span>
<div class="screen" style="background:${screen.bg}">${screen.overlay || ''}<div class="island"></div>
${lock}<div class="${screen.home ? 'home' : 'content'}">${screen.inner}</div></div></div>`;
}

/**
 * "The other way" for duo (comparison) covers: a generic Home Screen full of app icons, i.e. an app you have to
 * find and open. No real app's icon or name: plain coloured tiles only.
 */
export function homeGridScreen(bg = 'linear-gradient(170deg,#2a2f3a,#14161c 60%,#0c0d11)') {
  const tones = ['#5b6b8c', '#7a5c8c', '#4f7d73', '#8c6a4f', '#4f6a8c', '#6d6d78', '#8c4f5f', '#5f8c4f'];
  let tiles = '';
  for (let i = 0; i < 20; i++) tiles += `<span style="background:${tones[(i * 5) % tones.length]}"></span>`;
  return {
    bg, home: true, time: '#fff',
    inner: `<div class="grid">${tiles}</div><div class="dock"><span></span><span></span><span></span><span></span></div>`,
  };
}

/** Layouts. Each says where the copy column, the phones, the glow, the brand mark and the float card go. */
const LAYOUTS = {
  // copy left, one phone right tilted left
  right: { copy: [100, 760], hookMax: 150, glow: [820, -330], mark: 100, float: [850, 842, -3],
    phones: ['left:950px;top:118px;transform:rotate(-6deg)'] },
  // mirror: phone left tilted right, copy right
  left: { copy: [790, 710], hookMax: 140, glow: [-470, -330], glowB: [880, null], mark: 790, float: [150, 842, 3],
    phones: ['left:110px;top:118px;transform:rotate(6deg)'] },
  // three phones for list posts: two more items behind the front one
  fan: { copy: [100, 700], hookMax: 150, glow: [700, -330], mark: 100, float: null,
    phones: ['left:960px;top:118px;transform:rotate(-6deg)', 'left:790px;top:210px;transform:rotate(-15deg) scale(.84);filter:brightness(.6) saturate(.9)', 'left:1200px;top:190px;transform:rotate(7deg) scale(.84);filter:brightness(.6) saturate(.9)'] },
  // comparison: "an app you open" (generic Home Screen) vs our lock screen, with a VS disc
  duo: { copy: [100, 640], hookMax: 128, glow: [760, -360], mark: 100, float: null, vs: [1046, 500],
    phones: ['left:1090px;top:126px;transform:rotate(5deg) scale(.9)', 'left:790px;top:176px;transform:rotate(-9deg) scale(.84);filter:brightness(.62) saturate(.55)'] },
  // close-up: a big phone cropped by the frame, the clock and the content fill the right half
  closeup: { copy: [100, 700], hookMax: 140, glow: [760, -420], mark: 100, float: null,
    phones: ['left:900px;top:-14px;transform-origin:0 0;transform:rotate(-4deg) scale(1.28)'] },
  // a giant number over a shorter hook, phone tilted the other way
  number: { copy: [100, 740], hookMax: 104, glow: [840, -300], mark: 100, float: [880, 842, 3],
    phones: ['left:1000px;top:128px;transform:rotate(5deg)'] },
};
export const LAYOUT_NAMES = Object.keys(LAYOUTS);

/**
 * brand: { name, iconSrc, fontCss, display, accent, accentInk, base, pattern, markHtml?, screenCss? }
 * cover: { hook, tag, tagIconSvg, badge?, number?, layout, glow, screens: [front, ...],
 *          float?: { iconSvg, title, text } (a small iOS-style card that says what the post is about) }
 * The front screen comes first; fan needs 3 screens, duo uses screens[1] or a generic Home Screen.
 */
export function coverHtml(brand, cover) {
  const L = LAYOUTS[cover.layout] || LAYOUTS.right;
  if (!LAYOUTS[cover.layout]) throw new Error(`Unknown layout ${cover.layout} (${LAYOUT_NAMES.join(', ')})`);
  if (cover.layout === 'fan' && cover.screens.length < 3) throw new Error('fan needs 3 screens');
  if (cover.layout === 'number' && !cover.number) throw new Error('number layout needs cover.number');
  const screens = cover.layout === 'duo' ? [cover.screens[0], cover.screens[1] || homeGridScreen()] : cover.screens.slice(0, L.phones.length);
  const [copyX, copyW] = L.copy;
  const phones = screens.map((sc, i) => ({ html: phoneHtml(sc, i === 0 ? 'front' : 'back'), style: L.phones[i] }))
    .reverse() // back phones first in the DOM, the front one on top
    .map((p) => p.html.replace('<div class="phone ', `<div style="${p.style}" class="phone `)).join('\n');
  const fl = cover.float && L.float;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${brand.fontCss}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000}
.stage{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${brand.base};font-family:${brand.display}}
.glow{position:absolute;border-radius:50%;pointer-events:none}
.glow.a{left:${L.glow[0]}px;top:${L.glow[1]}px;width:1250px;height:1250px;background:radial-gradient(closest-side,${cover.glow}cc,${cover.glow}55 45%,transparent 72%)}
.glow.b{left:${L.glowB ? L.glowB[0] : -420}px;bottom:-560px;width:1200px;height:1200px;background:radial-gradient(closest-side,${brand.accent}52,transparent 70%)}
.pattern{position:absolute;inset:0;background:${brand.pattern || 'none'};opacity:.55;
  -webkit-mask-image:radial-gradient(ellipse 70% 80% at ${cover.layout === 'left' ? 30 : 70}% 40%,#000 20%,transparent 75%)}
.grain{position:absolute;inset:0;background-image:${GRAIN};background-size:320px;opacity:.10;mix-blend-mode:overlay}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse 85% 85% at 55% 45%,transparent 55%,rgba(0,0,0,.6) 100%)}
.copy{position:absolute;left:${copyX}px;top:84px;bottom:196px;width:${copyW}px;display:flex;flex-direction:column;justify-content:center;z-index:5}
.tag{display:inline-flex;align-items:center;gap:14px;align-self:flex-start;height:60px;padding:0 28px 0 20px;border-radius:30px;
  background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.16);color:rgba(255,255,255,.92);
  font-weight:700;font-size:24px;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap}
.tag svg{width:30px;height:30px;color:${brand.accent};flex-shrink:0}
.num{margin-top:22px;font-weight:800;font-size:300px;line-height:.82;letter-spacing:-.06em;
  background:linear-gradient(180deg,${brand.accent},${brand.accent}66);-webkit-background-clip:text;background-clip:text;color:transparent}
.hook{margin-top:34px;font-weight:800;line-height:.98;letter-spacing:-.035em;color:#fff;text-wrap:balance;
  text-shadow:0 6px 40px rgba(0,0,0,.45)}
.num+.hook{margin-top:18px}
.hook em{font-style:normal;color:${brand.accent}}
.badge{margin-top:40px;align-self:flex-start;display:inline-flex;align-items:center;gap:12px;height:76px;padding:0 32px;border-radius:22px;
  background:${brand.accent};color:${brand.accentInk};font-weight:800;font-size:36px;letter-spacing:-.01em;white-space:nowrap;
  box-shadow:0 16px 40px rgba(0,0,0,.35)}
.mark{position:absolute;left:${L.mark}px;bottom:92px;display:flex;align-items:center;gap:20px;z-index:5;color:rgba(255,255,255,.94);
  font-weight:800;font-size:44px;letter-spacing:-.02em;text-shadow:0 4px 24px rgba(0,0,0,.5)}
.mark img{width:84px;height:84px;border-radius:19px;box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.12)}
.phones{position:absolute;inset:0;z-index:3}
.phone{position:absolute;width:540px;height:1170px;border-radius:80px;
  background:linear-gradient(160deg,#4a4a55,#16161b 38%,#2b2b33 70%,#0f0f13);
  box-shadow:0 0 0 2px rgba(255,255,255,.14),inset 0 0 0 1px rgba(255,255,255,.08),0 60px 120px rgba(0,0,0,.7),0 0 160px ${cover.glow}40}
.btn{position:absolute;width:6px;border-radius:3px;background:#2d2d35}
.b1{left:-4px;top:210px;height:62px}.b2{left:-4px;top:300px;height:104px}.b3{right:-4px;top:260px;height:150px}
.screen{position:absolute;inset:11px;border-radius:70px;overflow:hidden}
.island{position:absolute;left:50%;top:18px;width:150px;height:44px;margin-left:-75px;border-radius:22px;background:#000;z-index:2}
.date{position:absolute;top:96px;left:0;right:0;text-align:center;font-weight:600;font-size:27px;opacity:.88;z-index:1}
.time{position:absolute;top:112px;left:0;right:0;text-align:center;font-weight:700;font-size:168px;letter-spacing:-5px;line-height:1.1;z-index:1}
.content{position:absolute;left:40px;right:40px;top:330px;height:400px;z-index:1;display:flex;flex-direction:column;justify-content:center}
.home{position:absolute;inset:0;z-index:1}
.home .grid{position:absolute;left:44px;right:44px;top:120px;display:grid;grid-template-columns:repeat(4,1fr);gap:46px 34px}
.home .grid span,.home .dock span{display:block;aspect-ratio:1;border-radius:26px;opacity:.9;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.home .dock{position:absolute;left:24px;right:24px;bottom:26px;height:150px;border-radius:52px;background:rgba(255,255,255,.14);
  display:grid;grid-template-columns:repeat(4,1fr);gap:34px;padding:24px 34px}
.home .dock span{background:rgba(255,255,255,.28)}
.vs{position:absolute;left:${L.vs ? L.vs[0] : 0}px;top:${L.vs ? L.vs[1] : 0}px;width:132px;height:132px;border-radius:50%;z-index:6;
  display:flex;align-items:center;justify-content:center;background:${brand.accent};color:${brand.accentInk};font-weight:800;font-size:50px;
  letter-spacing:-.02em;box-shadow:0 0 0 10px rgba(0,0,0,.35),0 20px 50px rgba(0,0,0,.5)}
.float{position:absolute;left:${fl ? L.float[0] : 0}px;top:${fl ? L.float[1] : 0}px;width:610px;z-index:6;transform:rotate(${fl ? L.float[2] : 0}deg);
  display:flex;gap:24px;align-items:center;padding:24px 30px;border-radius:40px;background:rgba(28,28,34,.82);
  backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.14),0 30px 70px rgba(0,0,0,.55)}
.float .ic{width:88px;height:88px;flex-shrink:0;border-radius:24px;background:${brand.accent};color:${brand.accentInk};display:flex;align-items:center;justify-content:center}
.float .ic svg{width:48px;height:48px}
.float b{display:block;font-weight:800;font-size:36px;color:rgba(255,255,255,.95);letter-spacing:-.005em}
.float span{display:block;margin-top:4px;font-weight:600;font-size:31px;line-height:1.25;color:rgba(255,255,255,.72)}
${brand.screenCss || ''}
.has-float .front .content{height:310px}
</style></head><body><div class="stage${fl ? ' has-float' : ''}">
<div class="glow a"></div><div class="glow b"></div><div class="pattern"></div>
<div class="phones">
${phones}
</div>
<div class="grain"></div><div class="vig"></div>
${L.vs ? '<div class="vs">VS</div>' : ''}
${fl ? `<div class="float"><div class="ic">${cover.float.iconSvg || ''}</div><div><b>${esc(cover.float.title)}</b><span>${esc(cover.float.text)}</span></div></div>` : ''}
<div class="copy">
<div class="tag">${cover.tagIconSvg || ''}<span>${esc(cover.tag)}</span></div>
${cover.layout === 'number' ? `<div class="num">${esc(cover.number)}</div>` : ''}
<div class="hook" id="hook" data-max="${L.hookMax}">${hookHtml(cover.layout === 'number' ? cover.hook.replace(/^\*?\d+\*?\s+/, '') : cover.hook)}</div>
${cover.badge ? `<div class="badge">${esc(cover.badge)}</div>` : ''}
</div>
<div class="mark"><img src="${brand.iconSrc}" alt="">${brand.markHtml || esc(brand.name)}</div>
</div></body></html>`;
}

/**
 * Fit after fonts load: the hook gets the biggest size (72 px up to the layout's max) that keeps it within 3 lines and the copy
 * column; every .fit element on a screen grows until its .content box is full (min/max from data-min/data-max).
 */
const FIT_JS = `(async()=>{await document.fonts.ready;
const hook=document.getElementById('hook'),col=hook.parentElement;
let lo=72,hi=+(hook.dataset.max||150),best=72;
const okHook=()=>{const lh=parseFloat(getComputedStyle(hook).fontSize)*0.98;return hook.scrollWidth<=col.clientWidth+1&&hook.getBoundingClientRect().height<=lh*3+4&&col.scrollHeight<=col.clientHeight+1};
while(lo<=hi){const m=(lo+hi)>>1;hook.style.fontSize=m+'px';if(okHook()){best=m;lo=m+1}else hi=m-1}
hook.style.fontSize=best+'px';
const sizes=[];
for(const el of document.querySelectorAll('.fit')){const box=el.closest('.content');
 let a=+(el.dataset.min||28),b=+(el.dataset.max||64),bst=a;
 while(a<=b){const m=(a+b)>>1;el.style.fontSize=m+'px';if(box.scrollHeight<=box.clientHeight&&el.scrollWidth<=el.clientWidth+1){bst=m;a=m+1}else b=m-1}
 el.style.fontSize=bst+'px';sizes.push(bst)}
return {hook:best,screens:sizes}})()`;

/** Starts headless Chrome; returns { render(html) -> { jpg, fit }, close() }. */
export async function launch({ chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', quality = 86 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'cover-engine-'));
  const port = 9300 + Math.floor(Math.random() * 600);
  const proc = spawn(chrome, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, 'about:blank',
  ], { stdio: 'ignore' });
  let ver;
  for (let i = 0; i < 80 && !ver; i++) {
    try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); }
    catch { await new Promise((r) => setTimeout(r, 250)); }
  }
  if (!ver) { proc.kill(); throw new Error('Chrome did not start (set CHROME_PATH)'); }
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? rej(new Error(m.error.message)) : res(m.result);
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  const { frameTree } = await send('Page.getFrameTree');
  const frameId = frameTree.frame.id;
  return {
    async render(html) {
      await send('Page.setDocumentContent', { frameId, html });
      const r = await send('Runtime.evaluate', { expression: FIT_JS, awaitPromise: true, returnByValue: true });
      await new Promise((res) => setTimeout(res, 60));
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
      return { jpg: Buffer.from(shot.data, 'base64'), fit: r.result.value };
    },
    close() {
      try { ws.close(); } catch {}
      proc.kill();
      try { rmSync(dir, { recursive: true, force: true }); } catch {}
    },
  };
}

/* ══════════════════════════════════════════════════════════════════════════════════════════════════════════════
 * v2 (2.0.0, 2026-12-06): THE VECTOR THUMBNAIL FACTORY, BRAND FIRST. Everything below is new; the v1 API above is
 * unchanged. Rule one (Karol, 12-06): a site's covers must look like that site's brand, never like one machine.
 * So every colour, font, shape, pattern and piece of art on a cover comes from the site's brand.json, each site
 * has its own main style that no other site uses, and a gate proves the colours and fonts on every cover.
 *
 * CANVAS. Master 1280x720 (16:9). Safe box x 140-1140, y 80-640: all text, the template boxes and the corner mark
 * stay inside it. Crops (FRAMES): 16:9 = the full master; 1.91:1 (og) = 1200x630 at x 40, y 45; 3:2 = 1080x720 at
 * x 100; 1:1 = 720x720 at x 280. The hook always sits inside x 280-1000, so the square crop reads too. Each output
 * is rendered from the vector at its own size (never upscaled), then grain is added and sharp encodes.
 *
 * BRAND DATA. One folder per site (FaithWall: scripts/covers/) with brand.json, kit/*.svg and the pattern and art
 * files brand.json names. Paths are relative to that folder. Nothing site-specific lives in this file.
 *   site, name   "faithwall", "FaithWall"
 *   tone         { default: "dark"|"light", mood, text }   for people (the engine does not read it)
 *   colors       { key: "#rrggbb" }   EVERY colour a cover may use: the real tokens from the site's CSS/Tailwind
 *                and its icon. Palettes, accent, kicker, mark and style options name these keys. The brand gate
 *                fails a cover that paints any other colour (opacity is free).
 *   fonts        files: [{ file, family, weight: 400, style: "normal"|"italic", licence }]   static TTF/OTF, shipped
 *                unmodified next to their OFL text. family = the name resvg sees (name ID 16, else 1); `check`
 *                proves every family/weight/style resolves to its own file.
 *                roles: { hook (required), accent, display, label, wordmark }, each { family, weight, style,
 *                case: "upper"|"none", tracking (em), lineHeight, scale }. accent = the hook's one accent word
 *                (default: hook); display = big set text such as a verse reference; label = the kicker (default:
 *                hook in upper case, tracking .12); wordmark = the name next to the icon. scale sizes a role
 *                against the hook, so an italic serif accent can match a bold sans hook.
 *   accent       { color, gradient: [k, k, ...], box, boxText, boxEdge, underline, palettes: { name: {...} } }
 *                how the accent word stands out: a colour, a gradient fill across the word, a box behind it (with
 *                a 4 px bottom edge in boxEdge), a hand-drawn underline. Values are palette keys or colour keys;
 *                palettes overrides them per palette. Default: the palette's accent colour.
 *   kicker       { shape: "rule"|"chip"|"tag"|"none", color, text }   the post's topic (its pill) over the hook: a
 *                short rule + upper-case label, a filled pill, a square tag, or nothing.
 *   mark         { icon, wordmark, corner: tl|tr|bl|br, px: 56, mask: "ios"|"none", radius: .2237, size: 28,
 *                gap: 14, color: "text", role: "wordmark" }   the real app icon at px wide, clipped to the iOS
 *                rounded square when the PNG is full-bleed (use "none" when its corners are already transparent),
 *                the wordmark beside it, in the same corner of the safe box on every cover. Template boxes keep
 *                12 px clear of it.
 *   depth        glow|gold-line|paper-shadow|edge|iris|flat   how the brand lifts a plate or card off the ground
 *   palettes     { name: { bg, bg2, bg3, text, accent, ink, body, shade, light, glow, pop, popText, paper } }
 *                values are colour keys. text and accent sit on bg and bg2, ink on paper and on pop, popText on
 *                pop: each pair must reach 4.5:1 (checked on load). bg luminance makes a palette dark or light.
 *                ink/body/shade/light/glow paint kit objects; pop is the brand's loud colour.
 *   templates    { name: { kind: center|split|corner|band, text: [x,y,w,h], hero: [x,y,w,h], props: [[x,y,w,h]],
 *                align: left|center, square: text|both, bleed: bottom } }   every box inside the safe box and clear
 *                of the mark; the text box inside x 280-1000; square "both" keeps the hero box inside it too; bleed
 *                "bottom" lets the hero box reach the bottom edge (an object rising from the floor; the 1.91:1 crop
 *                trims its foot).
 *   styles       [{ id, engine, name, weight, templates, palettes, options, grain, paper, howToOnly, avoid }]   3-5
 *                of the engine styles (STYLES below, each `about` line says what it draws), weight = percent of
 *                covers (sum 100), id defaults to engine, avoid = kit objects the style never takes as its hero.
 *                Main styles are never shared between sites: FaithWall duotone, QuranWall pattern-wall, NoteWall
 *                paper-cut, Vocabee sticker, DreamWall shape-collage, Samurai Vault retro-poster. engine "iphone" =
 *                the real iPhone mockup (v1, rendered by the site's script), how-to posts only. Each style's
 *                options are listed at its defStyle.
 *   signature    ["..."]   the brand's 1-2 signature elements, for people (the styles draw them through options)
 *   shapes       { id: { d, w, h } }   brand outlines (path d in a w x h box): an arch window, a star, a keyhole
 *   patterns     { id: { file } }   an SVG tile (viewBox "0 0 w h"); the engine repaints every paint in it with
 *                one brand colour, so a pattern can never bring its own colours
 *   art          { id: { file, tags } }   the brand's own drawings (SVG/PNG: mascot poses, scenes), placed
 *                unchanged as images; images are outside the colour gate because they are the brand's files
 *   kit          folder of kit objects (default "kit")
 *   outputs      [{ frame: "3:2", width: 1600, format: "jpg", quality: 86 }]; the first output is the one the
 *                weight and uniqueness gates measure
 *   banned       extra banned words for this site's covers
 *   ignoreWords  words too common on this site to pick kit objects by (e.g. "iphone")
 *   howTo        { titleRegex }  which posts may get the iPhone style (also: registry entry howTo: true)
 *   kit/<name>.svg  kit objects, one per file (12-30):
 *     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" data-name="<name>" data-tags="a,b,c"
 *          data-ground="1|0" [data-flip="0"]>
 *     Draw inside 12-228; a ground object (data-ground="1") stands on y=228. Elements: g path circle ellipse rect
 *     polygon polyline line. No ids, classes, style attributes, defs, gradients, filters, text or images;
 *     transforms may translate and rotate, never scale. Paint with tokens only, so every style can recolour it:
 *       currentColor = INK (line work)   #000001 = BODY   #000002 = SHADE   #000003 = LIGHT (never stroked)
 *       #000004 = GLOW (a GLOW element with an opacity is a halo; one-colour styles drop it)   none
 *     Strokes 6-10 wide with round caps and joins; each file under 6 KB. `check` lints all of it.
 *
 * REGISTRY. Each site script keeps one entry per v2 cover (FaithWall: src/data/blogCoversV2.json):
 *   { slug, hook, pill, ref?, objects?, howTo?, style, template, palette, file, alt, dhash, lab, engine, date,
 *     relaxed }   hook = 2-5 words with exactly one *accent* word, never the title; pill = the topic, at most 22
 *   characters; ref = a verse reference for a type-only style with options.ref (single-verse posts only).
 *
 * NEIGHBOUR RULE (pickDesigns). History = the site's covers, newest first; v1 covers count as style "iphone".
 *   A new cover differs from the last 8 in its template + hero-object pair and from the last 3 in palette; no 3
 *   covers in a row share a style; over the last 30 covers no style goes more than 10 points above its weight;
 *   "iphone" only for how-to posts and never within the last 5. Styles are tried in order of how far they sit
 *   below their weight (with seeded jitter). A style only some posts can take (how-to only, or needing a verse
 *   reference) always goes first on such a post while it is under its weight: by score alone it would almost
 *   never beat the main style, least of all while v2 has no history yet. Within a style: hero objects by rank,
 *   then the templates in turn (one candidate per template before the next palette, because uniqueness depends
 *   mostly on the layout), palettes shuffled.
 *   Picks are seeded on the slug. When nothing passes, the windows shrink step by step and the step is recorded in
 *   `relaxed`, so the pipeline never stalls. A hook that cannot fit a candidate's text box is skipped before
 *   rendering (it does not use up a try).
 *
 * QA GATES (on the real pixels and the SVG of every cover; makeCover writes nothing that fails):
 *   brand     every fill, stroke, stop and flood colour in the SVG is a brand.json colour (opacity is free; masks,
 *             clip paths and images are not paint), every font family is a brand.json family, and the mark is
 *             in its corner (except a markOff render for blind tests)
 *   text      hook 88-230 px and at most 3 lines; every text 26 px or more; no banned words in hook or pill
 *   contrast  5th percentile of glyph-against-background contrast, per text run (the wordmark too), >= 4.5:1
 *   thumb     at 280 px wide each hook line keeps solid glyph cores, their median contrast is 3:1 or more, and the
 *             cap height is 12 px or more
 *   safe      all text, the hero box and the mark inside the safe box; no text touches the mark; the template's
 *             square element inside x 280-1000
 *   weight    the first output as a 1280 px webp (q72, as the sites' variant scripts encode) is 25-90 KB; over 90
 *             fails after the grain is reduced twice; under 25 warns
 *   unique    dHash 20+ bits from the 4 nearest covers (the cards next to it on the grid), 8+ from the rest of
 *             the last 12, and 20+ from peer-site covers whose mean colour is within ΔE 12 (COVER_PEERS = peer
 *             registry paths, colon-separated). A miss moves to the next design; if no design passes, the nearest
 *             miss is kept and noted in `relaxed`; under 6 bits is a duplicate and always fails. (The spec's flat
 *             "20 bits from the last 12" fights Brand first: covers of one brand share their ground and light, so
 *             two covers on the same template measure 6-15 bits apart even with different objects and palettes,
 *             and a 50 % style with 3-4 layouts could not reach its weight. Neighbours stay 20+ apart; further
 *             back a layout may return with a new object and palette, but never as a near-copy.)
 *   A contrast or thumb failure retries the same design once with a backing plate; any other failure moves on.
 * ══════════════════════════════════════════════════════════════════════════════════════════════════════════════ */

export const MW = 1280;
export const MH = 720;
export const SAFE = [140, 80, 1000, 560];
export const SQUARE_X = [280, 1000];
export const FRAMES = { '16:9': [0, 0, 1280, 720], '1.91:1': [40, 45, 1200, 630], '3:2': [100, 0, 1080, 720], '1:1': [280, 0, 720, 720] };
export const GATES = { contrast: 4.5, thumbContrast: 3, thumbWidth: 280, thumbCap: 12, minText: 26, minHook: 88, maxHook: 230, maxLines: 3, kbMax: 90, kbMin: 25, dhashMin: 20, dhashNear: 4, dhashFar: 8, dhashHard: 6, dhashWindow: 12, peerDeltaE: 12, markClear: 12 };
const PRICE_WORDS = ['free', 'price', 'prices', 'pricing', 'priced', 'cost', 'costs', 'cheap', 'trial', 'trials', 'subscribe', 'subscription', 'subscriptions', 'paywall', 'premium', 'discount', 'sale', 'coupon'];
const CLAIM_WORDS = ['best', '#1', 'no. 1', 'number one', 'guaranteed', 'guarantee', 'proven', 'cure', 'cures', 'miracle', 'miracles', 'miraculous', 'instantly', 'instant', '100%'];
const MONEY_RE = /[$€£¥]\s?\d|\d\s?(?:usd|eur|gbp)\b|\/\s?(?:mo|month|yr|year|week)\b|\bper\s(?:month|year|week)\b/i;
export const BANNED_WORDS = [...PRICE_WORDS, ...CLAIM_WORDS];
const DEPS_HINT = 'npm i --prefix /tmp/cover-deps @resvg/resvg-js@2.6.2 sharp@0.35.6 --no-save --silent';

// ── dependencies (lazy: v1 users never load them) ────────────────────────────────────────────────────────────────
let DEPS = null;
export function loadDeps() {
  if (DEPS) return DEPS;
  const here = dirname(fileURLToPath(import.meta.url));
  const dirs = [process.env.COVER_DEPS, join(here, '..'), '/tmp/cover-deps'].filter(Boolean);
  for (const d of dirs) {
    try {
      const req = createRequire(join(resolve(d), 'noop.js'));
      DEPS = { Resvg: req('@resvg/resvg-js').Resvg, sharp: req('sharp') };
      return DEPS;
    } catch {
      /* try the next folder */
    }
  }
  throw new Error(`cover-engine v2 needs @resvg/resvg-js and sharp, installed OUTSIDE the repo (never in package.json):\n  ${DEPS_HINT}\nor set COVER_DEPS to a folder whose node_modules holds both. Looked in: ${dirs.join(', ')}`);
}

// ── small utilities ──────────────────────────────────────────────────────────────────────────────────────────────
const n1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
const clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
const pad = (b, x, y = x) => [b[0] - x, b[1] - y, b[2] + 2 * x, b[3] + 2 * y];
const mid = (b) => [b[0] + b[2] / 2, b[1] + b[3] / 2];
const inside = (b, o) => b[0] >= o[0] - 0.01 && b[1] >= o[1] - 0.01 && b[0] + b[2] <= o[0] + o[2] + 0.01 && b[1] + b[3] <= o[1] + o[3] + 0.01;
const overlaps = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const inBox = (b, x, y) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
const unionBox = (a, b) => {
  if (!a) return b;
  if (!b) return a;
  const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]);
  return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y];
};
const rect = (b, attrs = '') => `<rect x="${n1(b[0])}" y="${n1(b[1])}" width="${n1(b[2])}" height="${n1(b[3])}" ${attrs}/>`;
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rot = (deg, cx, cy) => (deg ? ` transform="rotate(${n1(deg)} ${n1(cx)} ${n1(cy)})"` : '');

export function hash32(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
/** Seeded PRNG (mulberry32): the same slug always gets the same cover. */
export function rng(seed) {
  let a = typeof seed === 'number' ? seed >>> 0 : hash32(String(seed));
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffle = (r, arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];

// ── colour ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const hexRgb = (h) => {
  let s = String(h).replace('#', '');
  if (s.length === 3) s = [...s].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
export const rgbHex = (c) => '#' + c.map((v) => clamp8(Math.round(v)).toString(16).padStart(2, '0')).join('');
const LIN = Float64Array.from({ length: 256 }, (_, v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
const lumRgb = (r, g, b) => 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b];
export const lum = (c) => {
  const [r, g, b] = typeof c === 'string' ? hexRgb(c) : c.map((v) => clamp8(Math.round(v)));
  return lumRgb(r, g, b);
};
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/** WCAG contrast ratio of two colours (#rrggbb). */
export const contrast = (a, b) => ratio(lum(a), lum(b));
/** Colour arithmetic for tests and sheets only: covers never paint a mixed colour (the brand gate forbids it). */
export const mix = (a, b, t) => {
  const A = hexRgb(a), B = hexRgb(b);
  return rgbHex(A.map((v, i) => v + (B[i] - v) * t));
};
export function toLab(rgb) {
  const [r, g, b] = rgb.map((v) => clamp8(Math.round(v)));
  const X = (0.4124 * LIN[r] + 0.3576 * LIN[g] + 0.1805 * LIN[b]) / 0.95047;
  const Y = 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b];
  const Z = (0.0193 * LIN[r] + 0.1192 * LIN[g] + 0.9505 * LIN[b]) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
export const deltaE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ── hook and words ───────────────────────────────────────────────────────────────────────────────────────────────
/** "Verses for *anxious* nights" -> words [{ t, accent }] */
export function parseHook(hook) {
  const s = String(hook || '');
  const words = [];
  const re = /\*([^*]+)\*|([^\s*]+)/g;
  let m;
  while ((m = re.exec(s))) {
    if (m[1] !== undefined) for (const w of m[1].trim().split(/\s+/)) words.push({ t: w, accent: true });
    else words.push({ t: m[2], accent: false });
  }
  return { words, spans: (s.match(/\*[^*]+\*/g) || []).length, plain: words.map((w) => w.t).join(' ') };
}
export function bannedHits(text, extra = []) {
  const t = ` ${String(text || '').toLowerCase().replace(/\*/g, '')} `;
  const hits = [...BANNED_WORDS, ...extra.map((w) => String(w).toLowerCase())].filter((w) => new RegExp(`(?:^|[^a-z0-9])${reEsc(w)}(?=$|[^a-z0-9])`).test(t));
  if (MONEY_RE.test(t)) hits.push('a money amount');
  return [...new Set(hits)];
}
/** The hook rules: 2-5 words, exactly one *accent*, never the title, no banned words; pill at most 22 characters. */
export function checkHook(hook, { title = '', pill = '', banned = [] } = {}) {
  const errors = [];
  const h = parseHook(hook);
  if (h.words.length < 2 || h.words.length > 5) errors.push(`the hook has ${h.words.length} words (2-5)`);
  if (h.spans !== 1) errors.push(`the hook needs exactly one *accent* word (it has ${h.spans})`);
  else if (h.words.filter((w) => w.accent).length > 2) errors.push('the *accent* is more than two words');
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const nh = norm(h.plain), nt = norm(title);
  if (nh && nt && (nh === nt || (h.words.length >= 3 && ` ${nt} `.includes(` ${nh} `)))) errors.push('the hook repeats the title');
  const hits = bannedHits(`${h.plain} | ${pill || ''}`, banned);
  if (hits.length) errors.push(`banned words on the cover: ${hits.join(', ')}`);
  if (pill && String(pill).length > 22) errors.push('the pill is over 22 characters');
  return { ok: !errors.length, errors, parsed: h };
}

// ── brand data ───────────────────────────────────────────────────────────────────────────────────────────────────
const ROLE_NAMES = ['hook', 'accent', 'display', 'label', 'wordmark'];
const DEPTHS = ['glow', 'gold-line', 'paper-shadow', 'edge', 'iris', 'flat'];
const CORNERS = ['tl', 'tr', 'bl', 'br'];
const KICKER_SHAPES = ['rule', 'chip', 'tag', 'none'];
const PALETTE_KEYS = ['bg', 'bg2', 'bg3', 'text', 'accent', 'ink', 'body', 'shade', 'light', 'glow', 'pop', 'popText', 'paper'];
const PALETTE_PAIRS = [['text', 'bg'], ['text', 'bg2'], ['accent', 'bg'], ['accent', 'bg2'], ['ink', 'paper'], ['ink', 'pop'], ['popText', 'pop']];
const KIT_ELEMENTS = new Set(['g', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line']);
const KIT_PAINTS = new Set(['currentColor', '#000001', '#000002', '#000003', '#000004', 'none']);
const HEX6 = /^#[0-9a-f]{6}$/i;

export function lintKitSvg(text, name) {
  const errors = [];
  if (Buffer.byteLength(text) > 6144) errors.push('over 6 KB');
  const m = String(text).match(/^\s*<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/);
  if (!m) return { errors: ['not a single <svg> root'], obj: null };
  const attr = (k) => (m[1].match(new RegExp(`\\s${k}="([^"]*)"`)) || [])[1];
  if (attr('viewBox') !== '0 0 240 240') errors.push('viewBox must be "0 0 240 240"');
  if (attr('data-name') !== name) errors.push(`data-name must be "${name}" (the file name)`);
  const tags = (attr('data-tags') || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!tags.length) errors.push('data-tags missing');
  const ground = attr('data-ground');
  if (ground !== '0' && ground !== '1') errors.push('data-ground must be 0 or 1');
  const inner = m[2];
  for (const [, tag] of inner.matchAll(/<\/?([a-zA-Z][\w:-]*)/g)) if (!KIT_ELEMENTS.has(tag)) errors.push(`element <${tag}> is not allowed`);
  if (/\s(?:id|class|style|href|xlink:href|filter|mask|clip-path)=/.test(inner)) errors.push('id, class, style, href, filter, mask and clip-path are not allowed');
  if (/url\(/.test(inner)) errors.push('url() paint is not allowed');
  if (/transform="[^"]*(?:scale|matrix|skew)/.test(inner)) errors.push('transforms may only translate and rotate (no scale, so line widths stay even)');
  for (const [, k, v] of inner.matchAll(/\s(fill|stroke)="([^"]*)"/g)) if (!KIT_PAINTS.has(v)) errors.push(`${k}="${v}" is not a kit token`);
  for (const [el] of inner.matchAll(/<[a-z]+\b[^>]*fill="#000003"[^>]*>/g)) if (/\sstroke="(?!none")/.test(el)) errors.push('a LIGHT (#000003) element has a stroke');
  const obj = { name, tags, ground: ground === '1', flip: attr('data-flip') !== '0', inner: inner.trim() };
  return { errors, obj: errors.length ? null : obj };
}

export function loadKit(kdir, errors = [], warnings = []) {
  const kit = {};
  if (!existsSync(kdir)) {
    warnings.push('no kit folder (styles that draw kit objects will draw none)');
    return kit;
  }
  for (const f of readdirSync(kdir).filter((x) => x.endsWith('.svg')).sort()) {
    const res = lintKitSvg(readFileSync(join(kdir, f), 'utf8'), f.replace(/\.svg$/, ''));
    res.errors.forEach((e) => errors.push(`kit/${f}: ${e}`));
    if (res.obj) kit[res.obj.name] = res.obj;
  }
  const n = Object.keys(kit).length;
  if (n < 12 || n > 30) warnings.push(`the kit has ${n} objects (12-30 recommended)`);
  return kit;
}

const caseOf = (role, t) => (role.case === 'upper' ? String(t).toUpperCase() : String(t));
/** Font attributes for a role at a base size (the role's scale applies, so an accent face can match the hook optically). */
const fontAttr = (role, size) => {
  const px = size * (role.scale || 1);
  return `font-family="${esc(role.family)}" font-size="${r2(px)}"${role.weight && role.weight !== 400 ? ` font-weight="${role.weight}"` : ''}${role.style === 'italic' ? ' font-style="italic"' : ''}${role.tracking ? ` letter-spacing="${r2(role.tracking * px)}"` : ''}`;
};

function makeMeasurer(site) {
  const cache = new Map();
  return (runs) => {
    const key = runs.map((r) => `${r.role.key}\u0001${r.t}`).join('\u0002');
    let m = cache.get(key);
    if (m) return m;
    const { Resvg } = loadDeps();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="6000" height="700"><text x="300" y="450" xml:space="preserve">${runs.map((r) => `<tspan ${fontAttr(r.role, 100)}>${esc(caseOf(r.role, r.t))}</tspan>`).join('')}</text></svg>`;
    const b = new Resvg(svg, site.ropts).getBBox();
    m = b ? { l: b.x - 300, w: b.width, top: b.y - 450, bottom: b.y + b.height - 450 } : { l: 0, w: 0, top: 0, bottom: 0 };
    cache.set(key, m);
    return m;
  };
}

const mimeOf = (p) => (p.endsWith('.svg') ? 'image/svg+xml' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.jpg') || p.endsWith('.jpeg') ? 'image/jpeg' : 'image/png');
/** Intrinsic size of an SVG (viewBox, else width/height) or PNG (IHDR). */
function imageSize(buf, p) {
  if (p.endsWith('.svg')) {
    const head = buf.toString('utf8').match(/<svg\b[^>]*>/)?.[0] || '';
    const vb = head.match(/viewBox="([^"]+)"/)?.[1]?.trim().split(/[\s,]+/).map(Number);
    if (vb?.length === 4 && vb[2] > 0 && vb[3] > 0) return [vb[2], vb[3]];
    const w = parseFloat(head.match(/\swidth="([\d.]+)/)?.[1]), h = parseFloat(head.match(/\sheight="([\d.]+)/)?.[1]);
    return w > 0 && h > 0 ? [w, h] : null;
  }
  if (buf.length > 24 && buf.readUInt32BE(12) === 0x49484452) return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  return null;
}

/** A palette key, a colour key or a listed hex -> #rrggbb. Throws on anything else (covers paint brand colours only). */
function colorOf(site, p, k) {
  if (k == null) return null;
  if (p && PALETTE_KEYS.includes(k)) return p[k];
  if (site.colors[k]) return site.colors[k];
  const h = String(k).toLowerCase();
  if (site.colorSet.has(h)) return h;
  throw new Error(`"${k}" is neither a palette key nor a brand colour`);
}
const isColorRef = (site, k) => PALETTE_KEYS.includes(k) || !!site.colors[k] || site.colorSet.has(String(k).toLowerCase());

/** Load and validate a site's brand folder (brand.json). Throws on problems unless { strict: false }. */
export function loadBrand(dir, { strict = true } = {}) {
  dir = resolve(dir);
  const errors = [], warnings = [];
  const bf = join(dir, 'brand.json');
  if (!existsSync(bf)) throw new Error(`cover data ${dir}: brand.json is missing`);
  const cfg = JSON.parse(readFileSync(bf, 'utf8'));
  const { Resvg } = loadDeps();
  // colours: the only colours a cover may paint
  const colors = {};
  for (const [k, v] of Object.entries(cfg.colors || {})) {
    if (PALETTE_KEYS.includes(k)) errors.push(`colors.${k}: a colour key may not be a palette key name`);
    else if (!HEX6.test(v)) errors.push(`colors.${k}: "${v}" is not #rrggbb`);
    else colors[k] = v.toLowerCase();
  }
  if (Object.keys(colors).length < 4) errors.push('colors: list the brand colours (at least 4)');
  const colorSet = new Set(Object.values(colors));
  // fonts
  const files = (cfg.fonts?.files || []).map((f) => ({ ...f, weight: f.weight || 400, style: f.style || 'normal', path: resolve(dir, f.file) }));
  if (!files.length) errors.push('fonts.files is empty');
  for (const f of files) {
    if (!existsSync(f.path)) errors.push(`font missing: ${f.file}`);
    if (!f.licence || !existsSync(resolve(dir, f.licence))) errors.push(`font ${f.file}: its licence file is missing (ship the OFL text next to the font)`);
    if (!['normal', 'italic'].includes(f.style)) errors.push(`font ${f.file}: style must be normal or italic`);
  }
  const fontFiles = files.map((f) => f.path).filter((p) => existsSync(p));
  const families = new Set(files.map((f) => f.family));
  const rdef = cfg.fonts?.roles || {};
  if (!rdef.hook) errors.push('fonts.roles.hook is required');
  const fallback = { accent: rdef.hook, display: rdef.hook, label: rdef.hook && { ...rdef.hook, case: 'upper', tracking: 0.12, lineHeight: 1, scale: 1 }, wordmark: rdef.hook && { ...rdef.hook, case: 'none', tracking: 0, scale: 1 } };
  const roles = {};
  for (const name of ROLE_NAMES) {
    const r = rdef[name] || fallback[name];
    if (!r) continue;
    const role = { name, family: r.family, weight: r.weight || 400, style: r.style || 'normal', case: r.case || 'none', tracking: r.tracking || 0, lineHeight: r.lineHeight || 1, scale: r.scale || 1 };
    if (!files.some((f) => f.family === role.family && f.weight === role.weight && f.style === role.style)) errors.push(`font role "${name}": no font file for ${role.family} ${role.weight} ${role.style}`);
    role.key = [role.family, role.weight, role.style, role.case, role.tracking, role.scale].join('|');
    roles[name] = role;
  }
  const site = { dir, cfg, name: cfg.site || basename(dir), title: cfg.name || cfg.site || basename(dir), colors, colorSet, families, fontFiles, roles, errors, warnings, tone: cfg.tone || {}, signature: cfg.signature || [] };
  site.ropts = { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: roles.hook?.family || '' } };
  site.measure = makeMeasurer(site);
  // every family, weight and style must resolve to its own file (resvg falls back silently otherwise)
  if (fontFiles.length && fontFiles.length === files.length) {
    const widthOf = (ff, fam, w, st, def) => {
      const b = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="400"><text x="100" y="300" font-family="${esc(fam)}" font-size="100"${w !== 400 ? ` font-weight="${w}"` : ''}${st === 'italic' ? ' font-style="italic"' : ''}>Hamburgefonstiv 0123</text></svg>`, { font: { fontFiles: ff, loadSystemFonts: false, defaultFontFamily: def } }).getBBox();
      return b ? Math.round(b.width * 10) : -1;
    };
    const fams = [...families];
    for (const fam of fams) {
      const other = fams.find((x) => x !== fam);
      if (other && widthOf(fontFiles, fam, 400, 'normal', other) === widthOf(fontFiles, 'No Such Font 0', 400, 'normal', other)) errors.push(`font family "${fam}" does not resolve (check the family name resvg sees in the file: name ID 16, else 1)`);
    }
    for (const f of files) {
      const all = widthOf(fontFiles, f.family, f.weight, f.style, f.family);
      if (all <= 0) errors.push(`font ${f.file}: renders no glyphs as ${f.family} ${f.weight} ${f.style}`);
      else if (all !== widthOf([f.path], f.family, f.weight, f.style, f.family)) errors.push(`font ${f.file}: ${f.family} ${f.weight} ${f.style} resolves to another file (check weight and style)`);
    }
  }
  for (const r of Object.values(roles)) {
    if (!fontFiles.length) break;
    r.cap = -site.measure([{ t: 'H', role: r }]).top;
    r.xh = -site.measure([{ t: 'x', role: r }]).top;
  }
  const needColor = (k, where) => {
    if (k == null) return;
    if (!isColorRef(site, k)) errors.push(`${where}: "${k}" is neither a palette key nor a colour key`);
  };
  site.needColor = needColor;
  // accent, kicker, depth
  const ac = cfg.accent || {};
  site.accent = { color: ac.color || 'accent', gradient: ac.gradient || null, box: ac.box || null, boxText: ac.boxText || null, boxEdge: ac.boxEdge || null, underline: ac.underline || null, palettes: ac.palettes || {} };
  for (const [where, a] of [['accent', site.accent], ...Object.entries(site.accent.palettes).map(([pn, a]) => [`accent.palettes.${pn}`, a])]) {
    for (const k of ['color', 'box', 'boxText', 'boxEdge', 'underline']) needColor(a[k], `${where}.${k}`);
    if (a.gradient) [].concat(a.gradient).forEach((k, i) => needColor(k, `${where}.gradient[${i}]`));
  }
  const kc = cfg.kicker || {};
  const kshape = kc.shape || 'chip';
  if (!KICKER_SHAPES.includes(kshape)) errors.push(`kicker.shape must be ${KICKER_SHAPES.join(', ')}`);
  site.kicker = { shape: kshape, color: kc.color || 'pop', text: kc.text || (kshape === 'rule' ? 'accent' : 'popText') };
  needColor(site.kicker.color, 'kicker.color');
  needColor(site.kicker.text, 'kicker.text');
  site.depth = cfg.depth || 'flat';
  if (!DEPTHS.includes(site.depth)) errors.push(`depth must be ${DEPTHS.join(', ')}`);
  // palettes: colour keys only
  site.palettes = {};
  for (const [name, p] of Object.entries(cfg.palettes || {})) {
    const res = {};
    const bad = [];
    for (const k of PALETTE_KEYS) {
      const v = p[k];
      if (typeof v === 'string' && colors[v]) res[k] = colors[v];
      else if (typeof v === 'string' && colorSet.has(v.toLowerCase())) res[k] = v.toLowerCase();
      else bad.push(k);
    }
    if (bad.length) {
      errors.push(`palette ${name}: ${bad.join(', ')} missing or not a brand colour key`);
      continue;
    }
    for (const [a, b] of PALETTE_PAIRS) {
      const c = contrast(res[a], res[b]);
      if (c < GATES.contrast) errors.push(`palette ${name}: ${a} on ${b} is ${c.toFixed(2)}:1 (needs ${GATES.contrast})`);
    }
    site.palettes[name] = { ...res, name, dark: lum(res.bg) < 0.18 };
  }
  if (Object.keys(site.palettes).length < 3) warnings.push(`${Object.keys(site.palettes).length} palettes (3-5 recommended)`);
  // shapes, patterns, art
  site.shapes = {};
  for (const [id, sh] of Object.entries(cfg.shapes || {})) {
    if (!sh || typeof sh.d !== 'string' || !/^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]+$/.test(sh.d) || !(sh.w > 0) || !(sh.h > 0)) errors.push(`shape ${id}: needs { d (path data), w, h }`);
    else site.shapes[id] = { id, d: sh.d, w: sh.w, h: sh.h };
  }
  site.patterns = {};
  for (const [id, pt] of Object.entries(cfg.patterns || {})) {
    const fp = resolve(dir, pt.file || '');
    if (!pt.file || !existsSync(fp)) {
      errors.push(`pattern ${id}: file missing (${pt.file})`);
      continue;
    }
    const text = readFileSync(fp, 'utf8');
    const m = text.match(/<svg\b([^>]*)>([\s\S]*)<\/svg>/);
    const vb = m?.[1].match(/viewBox="([^"]+)"/)?.[1]?.trim().split(/[\s,]+/).map(Number);
    if (!m || vb?.length !== 4) {
      errors.push(`pattern ${id}: not an SVG with a viewBox`);
      continue;
    }
    let inner = m[2].replace(/<\?xml[^>]*>|<!--[\s\S]*?-->|<title>[\s\S]*?<\/title>|<desc>[\s\S]*?<\/desc>/g, '').trim();
    if (/<(?:image|text|style|script|foreignObject)\b/.test(inner)) errors.push(`pattern ${id}: no images, text, styles or scripts in a tile`);
    inner = inner.replace(/\s(?:class|style)="[^"]*"/g, '');
    site.patterns[id] = { id, w: vb[2], h: vb[3], vx: vb[0], vy: vb[1], inner };
  }
  site.art = {};
  for (const [id, a] of Object.entries(cfg.art || {})) {
    const fp = resolve(dir, a.file || '');
    if (!a.file || !existsSync(fp)) {
      errors.push(`art ${id}: file missing (${a.file})`);
      continue;
    }
    const buf = readFileSync(fp);
    const sz = imageSize(buf, fp);
    if (!sz) {
      errors.push(`art ${id}: cannot read its size (SVG needs a viewBox; PNG only otherwise)`);
      continue;
    }
    // resvg draws no text inside an <image> SVG, so art that carries <text> (Vocabee's word cards) is placed inline
    const raw = fp.endsWith('.svg') ? buf.toString('utf8').match(/<svg\b([^>]*)>([\s\S]*)<\/svg>/) : null;
    const inline = raw && /<text\b/.test(raw[2]) ? { vb: raw[1].match(/viewBox="([^"]+)"/)?.[1] || `0 0 ${sz[0]} ${sz[1]}`, body: raw[2] } : null;
    site.art[id] = { id, uri: `data:${mimeOf(fp)};base64,${buf.toString('base64')}`, w: sz[0], h: sz[1], inline, tags: (a.tags || []).map((t) => String(t).toLowerCase()) };
  }
  // the mark: icon + wordmark in a fixed corner
  const mk = cfg.mark;
  if (!mk) errors.push('mark is required (the app icon and the wordmark in a fixed corner)');
  else {
    const corner = mk.corner || 'bl';
    if (!CORNERS.includes(corner)) errors.push(`mark.corner must be ${CORNERS.join(', ')}`);
    const px = mk.px || 56;
    let uri = null;
    if (mk.icon) {
      const ip = resolve(dir, mk.icon);
      if (existsSync(ip)) uri = `data:${mimeOf(ip)};base64,${readFileSync(ip).toString('base64')}`;
      else errors.push(`mark.icon missing: ${mk.icon}`);
    } else errors.push('mark.icon is required (the real app icon)');
    const role = roles[mk.role || 'wordmark'] || roles.hook;
    const size = mk.size || 28, gap = mk.gap ?? 14;
    const wm = mk.wordmark && role && fontFiles.length ? site.measure([{ t: mk.wordmark, role }]) : null;
    const ww = wm ? (wm.w * size) / 100 : 0;
    const w = Math.ceil(px + (wm ? gap + ww : 0)), h = px;
    const x = corner[1] === 'l' ? SAFE[0] : SAFE[0] + SAFE[2] - w, y = corner[0] === 't' ? SAFE[1] : SAFE[1] + SAFE[3] - h;
    if (!['ios', 'none'].includes(mk.mask || 'none')) errors.push('mark.mask must be ios or none');
    needColor(mk.color || 'text', 'mark.color');
    site.mark = { uri, px, mask: mk.mask || 'none', radius: mk.radius ?? 0.2237, corner, box: [x, y, w, h], wordmark: mk.wordmark || '', role, size, gap, color: mk.color || 'text', wm };
  }
  site.kit = loadKit(join(dir, cfg.kit || 'kit'), errors, warnings);
  // templates
  site.templates = {};
  const markClear = site.mark ? pad(site.mark.box, GATES.markClear) : null;
  for (const [name, t] of Object.entries(cfg.templates || {})) {
    if (!t.text || !t.hero) {
      errors.push(`template ${name}: needs text and hero boxes`);
      continue;
    }
    const tt = { ...t, name, props: t.props || [], square: t.square || 'text', align: t.align || (t.kind === 'center' || t.kind === 'band' ? 'center' : 'left') };
    if (!['center', 'split', 'corner', 'band'].includes(tt.kind)) errors.push(`template ${name}: kind must be center, split, corner or band`);
    if (t.bleed && t.bleed !== 'bottom') errors.push(`template ${name}: bleed can only be "bottom"`);
    for (const [label, b] of [['text', tt.text], ['hero', tt.hero], ...tt.props.map((pb, i) => [`prop ${i + 1}`, pb])]) {
      const zone = label === 'hero' && t.bleed === 'bottom' ? [SAFE[0], SAFE[1], SAFE[2], MH - SAFE[1]] : SAFE;
      if (!inside(b, zone)) errors.push(`template ${name}: ${label} box leaves the safe box`);
      if (markClear && overlaps(markClear, b)) errors.push(`template ${name}: ${label} box comes within ${GATES.markClear} px of the mark (${site.mark.corner})`);
    }
    if (tt.text[0] < SQUARE_X[0] || tt.text[0] + tt.text[2] > SQUARE_X[1]) errors.push(`template ${name}: text box leaves the 1:1 crop (x 280-1000)`);
    if (tt.square === 'both' && (tt.hero[0] < SQUARE_X[0] || tt.hero[0] + tt.hero[2] > SQUARE_X[1])) errors.push(`template ${name}: square "both" but the hero box leaves x 280-1000`);
    site.templates[name] = tt;
  }
  // styles: 3-5 entries with weights
  site.styles = [];
  site.styleById = {};
  let wsum = 0;
  for (const [i, e] of (cfg.styles || []).entries()) {
    const st = STYLES[e.engine];
    if (!st) {
      errors.push(`styles[${i}]: engine "${e.engine}" is unknown (${STYLE_NAMES.join(', ')})`);
      continue;
    }
    const id = e.id || e.engine;
    if (site.styleById[id]) {
      errors.push(`styles: id "${id}" is used twice`);
      continue;
    }
    const ent = { id, engine: e.engine, name: e.name || id, weight: Number(e.weight) || 0, templates: e.templates || [], palettes: e.palettes || Object.keys(site.palettes), options: e.options || {}, grain: e.grain ?? st.grain, paper: e.paper ?? st.paper ?? 0, howToOnly: e.howToOnly ?? !!st.external, external: !!st.external, needs: [...(e.needs || [])], avoid: e.avoid || [] };
    for (const nm of ent.avoid) if (!site.kit[nm]) warnings.push(`style ${id}: avoid names "${nm}", which is not in the kit`);
    if (!ent.external) {
      if (!ent.templates.length) errors.push(`style ${id}: no templates`);
      for (const tn of ent.templates) if (!site.templates[tn]) errors.push(`style ${id}: template "${tn}" is not in templates`);
      for (const pn of ent.palettes) if (!site.palettes[pn] && !cfg.palettes?.[pn]) errors.push(`style ${id}: palette "${pn}" is not in palettes`);
      if (st.check) st.check(site, ent, (msg) => errors.push(`style ${id}: ${msg}`));
    }
    if (ent.weight <= 0) warnings.push(`style ${id}: weight ${ent.weight} (it is never picked)`);
    wsum += ent.weight;
    site.styles.push(ent);
    site.styleById[id] = ent;
  }
  if (!site.styles.length) errors.push('styles is empty');
  if (site.styles.length && Math.abs(wsum - 100) > 0.5) warnings.push(`style weights sum to ${wsum} (100 expected)`);
  if (site.styles.length && (site.styles.length < 3 || site.styles.length > 5)) warnings.push(`${site.styles.length} styles (a brand uses 3-5)`);
  // outputs and words
  site.outputs = (cfg.outputs?.length ? cfg.outputs : [{ frame: '16:9', width: 1280, format: 'webp', quality: 80 }]).map((o) => {
    if (!FRAMES[o.frame]) errors.push(`output frame "${o.frame}" unknown (${Object.keys(FRAMES).join(', ')})`);
    return { ...o };
  });
  site.banned = cfg.banned || [];
  site.ignoreWords = new Set((cfg.ignoreWords || []).map((w) => String(w).toLowerCase()));
  site.howToRe = new RegExp(cfg.howTo?.titleRegex || '^how to\\b', 'i');
  if (strict && errors.length) throw new Error(`cover data ${dir}: ${errors.length} problem(s)\n- ${errors.join('\n- ')}`);
  return site;
}
/** The name build scripts call (2.0.0 betas read site.json; 2.0.0 reads brand.json). */
export const loadSite = loadBrand;

// ── text layout (measured with resvg, never guessed) ────────────────────────────────────────────────────────────
export function splits(n, k) {
  const out = [];
  const rec = (start, left, acc) => {
    if (left === 1) {
      out.push([...acc, [start, n]]);
      return;
    }
    for (let e = start + 1; e <= n - left + 1; e++) rec(e, left - 1, [...acc, [start, e]]);
  };
  if (k >= 1 && k <= n) rec(0, k, []);
  return out;
}
const SHORT_WORDS = new Set(['a', 'an', 'the', 'of', 'for', 'to', 'in', 'on', 'at', 'and', 'or', 'by', 'with', 'your', 'my', 'is', 'it', 'as']);

function lineRuns(words, roles) {
  const runs = [];
  words.forEach((w, i) => {
    const role = w.accent ? roles.accent : roles.base;
    const t = w.t + (i < words.length - 1 ? ' ' : '');
    const last = runs[runs.length - 1];
    if (last && last.accent === w.accent) last.t += t;
    else runs.push({ t, role, accent: w.accent });
  });
  return runs;
}

/** Largest font size (up to max) at which the words fit the box in 1-3 lines, choosing the best line breaks. */
export function fitHook(site, words, box, { base, accent = base, max = GATES.maxHook, maxLines = GATES.maxLines, align = 'left', lineHeight } = {}) {
  const roles = { base, accent };
  const lh = lineHeight || base.lineHeight || 1;
  let best = null;
  for (let k = 1; k <= Math.min(maxLines, words.length); k++) {
    for (const sp of splits(words.length, k)) {
      const lines = sp.map(([a, b]) => words.slice(a, b));
      const runs = lines.map((lw) => lineRuns(lw, roles));
      const ms = runs.map((rr) => site.measure(rr));
      const maxW = Math.max(...ms.map((m) => m.w)), minW = Math.min(...ms.map((m) => m.w));
      if (!(maxW > 0)) continue;
      const hU = (ms[k - 1].bottom - ms[0].top) / 100 + (k - 1) * lh;
      const size = Math.min(max, (box[2] * 100) / maxW, box[3] / hU);
      let score = size * (k === 1 ? 1 : 0.8 + 0.2 * (minW / maxW));
      if (k > 1 && lines.some((lw) => lw.length === 1 && SHORT_WORDS.has(lw[0].t.toLowerCase()))) score *= 0.85;
      if (!best || score > best.score) best = { score, size, k, runs, ms, hU };
    }
  }
  if (!best) return null;
  const { size, ms, runs } = best;
  const s = size / 100, blockH = best.hU * size;
  const top = box[1] + (box[3] - blockH) / 2;
  const base0 = top - ms[0].top * s;
  const lines = runs.map((rr, i) => {
    const w = ms[i].w * s;
    const x0 = align === 'center' ? box[0] + (box[2] - w) / 2 : box[0];
    const y = base0 + i * lh * size;
    return { runs: rr, x: x0 - ms[i].l * s, y, w, ink: [x0, y + ms[i].top * s, w, (ms[i].bottom - ms[i].top) * s] };
  });
  return { size, lines, blockH, top };
}

const KICKER_PX = 28;
/**
 * The text block: an optional top element (the kicker, or a verse reference set big in the display role), then the
 * hook, fitted to the box and centred in it as one group. spec comes from the style's type(c).
 */
function layoutText(site, ctx, spec) {
  const t = ctx.t;
  const box = spec.box || t.text;
  const align = spec.align || t.align;
  const base = site.roles[spec.role || 'hook'] || site.roles.hook;
  const accent = site.roles[spec.accentRole || 'accent'] || base;
  let top = null;
  if (spec.top === 'ref' && ctx.ref) {
    const role = site.roles.display;
    const m = site.measure([{ t: ctx.ref, role }]);
    const size = Math.min(spec.refMax || 132, (box[2] * 100) / m.w);
    top = { kind: 'ref', role, text: ctx.ref, size, m, h: ((m.bottom - m.top) * size) / 100, gap: spec.rule ? 58 : 34 };
  } else if (spec.kicker !== false && ctx.pill && site.kicker.shape !== 'none') {
    const role = site.roles.label, shape = site.kicker.shape;
    const m = site.measure([{ t: ctx.pill, role }]);
    top = { kind: 'kicker', shape, role, text: ctx.pill, size: KICKER_PX, m, h: shape === 'rule' ? Math.ceil((role.cap * KICKER_PX) / 100) : 56, gap: shape === 'rule' ? 30 : 26 };
  }
  const topH = top ? top.h + top.gap : 0;
  const fit = fitHook(site, ctx.hook.words, [box[0], box[1] + topH, box[2], box[3] - topH], { base, accent, max: spec.max || GATES.maxHook, align, lineHeight: spec.lineHeight });
  if (!fit) return null;
  let dy = 0;
  if (top) {
    const gTop = box[1] + (box[3] - (topH + fit.blockH)) / 2;
    dy = gTop + topH - fit.top;
    const lw = (top.m.w * top.size) / 100;
    if (top.kind === 'ref') {
      const x0 = align === 'center' ? box[0] + (box[2] - lw) / 2 : box[0];
      top.x = x0 - (top.m.l * top.size) / 100;
      top.y = gTop - (top.m.top * top.size) / 100;
      top.box = [x0, gTop, lw, top.h];
      if (spec.rule) {
        const rw = 76, rx = align === 'center' ? box[0] + (box[2] - rw) / 2 : box[0];
        top.rule = [rx, gTop + top.h + top.gap / 2 - 2, rw, 4];
      }
    } else if (top.shape === 'rule') {
      const capPx = (top.role.cap * top.size) / 100, rw = 44, rg = 16;
      const total = align === 'center' ? lw + 2 * (rw + rg) : lw + rw + rg;
      const x0 = align === 'center' ? box[0] + (box[2] - total) / 2 : box[0];
      top.x = x0 + rw + rg - (top.m.l * top.size) / 100;
      top.y = gTop + capPx;
      top.rules = [[x0, gTop + capPx / 2 - 2, rw, 4]];
      if (align === 'center') top.rules.push([x0 + rw + rg + lw + rg, gTop + capPx / 2 - 2, rw, 4]);
      top.box = [x0, gTop, total, capPx];
    } else {
      const pw = lw + 48, px = align === 'center' ? box[0] + (box[2] - pw) / 2 : box[0];
      top.box = [px, gTop, pw, 56];
      top.x = px + 24 - (top.m.l * top.size) / 100;
      top.y = gTop + (56 + (top.role.cap * top.size) / 100) / 2;
    }
  }
  const lines = fit.lines.map((l) => ({ ...l, y: l.y + dy, ink: [l.ink[0], l.ink[1] + dy, l.ink[2], l.ink[3]] }));
  const segs = [];
  lines.forEach((l, li) => {
    l.capPx = Math.max(...l.runs.map((rn) => (rn.role.cap * fit.size) / 100));
    for (const rn of l.runs) segs.push({ k: segs.length, kind: 'hook', line: li, accent: rn.accent, role: rn.role, text: rn.t, size: fit.size, color: rn.accent ? spec.accentColor : spec.color, label: `hook line ${li + 1}${rn.accent ? ' (accent)' : ''}`, x: null });
  });
  if (top) segs.push({ k: segs.length, kind: top.kind, line: -1, role: top.role, text: top.text, size: top.size, color: top.kind === 'ref' ? spec.refColor || spec.color : spec.kickerText, label: top.kind === 'ref' ? 'reference' : 'kicker', x: top.x, y: top.y });
  return { size: fit.size, lines, segs, top, align, spec };
}

/** The wordmark is a text run too, so the contrast gate measures it. */
function addMarkSeg(site, ctx, lay) {
  const m = site.mark;
  if (!m || ctx.markOff || !m.wordmark || !m.wm) return;
  const [x, y, , h] = m.box;
  lay.segs.push({ k: lay.segs.length, kind: 'mark', line: -1, role: m.role, text: m.wordmark, size: m.size, color: colorOf(site, ctx.p, m.color), label: 'wordmark', x: x + m.px + m.gap - (m.wm.l * m.size) / 100, y: y + h / 2 + (m.role.cap * m.size) / 200 });
}

// Each text run renders once in a unique colour, so its glyph pixels can be found exactly.
const ID_RGB = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 0, 255], [0, 255, 255], [128, 0, 0], [0, 128, 0], [0, 0, 128], [128, 128, 0], [128, 0, 128], [0, 128, 128], [255, 128, 0], [128, 255, 0], [0, 128, 255], [255, 0, 128]];

function typeMarkup(lay, ids) {
  const fill = (sg) => (ids ? rgbHex(ID_RGB[sg.k]) : sg.fill || sg.color);
  let s = '';
  lay.lines.forEach((l, li) => {
    s += `<text x="${n1(l.x)}" y="${n1(l.y)}" xml:space="preserve">`;
    for (const sg of lay.segs) if (sg.kind === 'hook' && sg.line === li) s += `<tspan ${fontAttr(sg.role, sg.size)} fill="${fill(sg)}">${esc(caseOf(sg.role, sg.text))}</tspan>`;
    s += '</text>';
  });
  for (const sg of lay.segs) if (sg.kind !== 'hook') s += `<text x="${n1(sg.x)}" y="${n1(sg.y)}" xml:space="preserve"><tspan ${fontAttr(sg.role, sg.size)} fill="${fill(sg)}">${esc(caseOf(sg.role, sg.text))}</tspan></text>`;
  return s;
}

function analyseType(px, segs) {
  const N = MW * MH, nseg = segs.length;
  const seg = new Int8Array(N).fill(-1);
  const alpha = new Uint8Array(N);
  const bx = Array.from({ length: nseg }, () => [1e9, 1e9, -1, -1]);
  const all = [1e9, 1e9, -1, -1];
  const inAll = segs.map((sg) => sg.kind !== 'mark');
  const grow = (b, x, y) => {
    if (x < b[0]) b[0] = x;
    if (y < b[1]) b[1] = y;
    if (x > b[2]) b[2] = x;
    if (y > b[3]) b[3] = y;
  };
  for (let i = 0, q = 0; i < N; i++, q += 4) {
    const a = px[q + 3];
    if (a < 16) continue;
    const r = (px[q] * 255) / a, g = (px[q + 1] * 255) / a, b = (px[q + 2] * 255) / a; // resvg pixels are premultiplied
    let best = 0, bd = Infinity;
    for (let k = 0; k < nseg; k++) {
      const c = ID_RGB[k];
      const d = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2;
      if (d < bd) {
        bd = d;
        best = k;
      }
    }
    seg[i] = best;
    alpha[i] = a;
    const x = i % MW, y = (i / MW) | 0;
    grow(bx[best], x, y);
    if (inAll[best]) grow(all, x, y);
  }
  const box = (b) => (b[2] < 0 ? null : [b[0], b[1], b[2] - b[0] + 1, b[3] - b[1] + 1]);
  return { seg, alpha, boxes: bx.map(box), all: box(all) };
}

function attachInk(lay, ta) {
  lay.hookInk = null;
  lay.accentInk = null;
  lay.topInk = null;
  for (const sg of lay.segs) {
    const b = ta.boxes[sg.k];
    if (!b) continue;
    if (sg.kind === 'ref' || sg.kind === 'kicker') lay.topInk = b;
    if (sg.kind !== 'hook') continue;
    lay.hookInk = unionBox(lay.hookInk, b);
    if (sg.accent) {
      lay.accentInk = unionBox(lay.accentInk, b);
      lay.accentBase = lay.lines[sg.line].y;
    }
  }
  const topBox = lay.top ? unionBox(lay.top.box, lay.topInk) : null;
  lay.inkAll = unionBox(lay.hookInk, topBox) || lay.lines[0].ink;
}

// ── kit objects ──────────────────────────────────────────────────────────────────────────────────────────────────
function paintKit(obj, map, { hideLight = false, dropHalo = false, stroke = null, strokeWidth = 7 } = {}) {
  let s = obj.inner;
  if (hideLight) s = s.replace(/<(?:path|circle|ellipse|rect|polygon|polyline|line)\b[^>]*fill="#000003"[^>]*\/>/g, '');
  if (dropHalo) s = s.replace(/<(?:path|circle|ellipse|rect|polygon)\b(?=[^>]*fill="#000004")(?=[^>]*\sopacity=")[^>]*\/>/g, '');
  s = s
    .replace(/="currentColor"/g, `="${map.ink}"`)
    .replace(/="#000001"/g, `="${map.body}"`)
    .replace(/="#000002"/g, `="${map.shade}"`)
    .replace(/="#000003"/g, `="${map.light}"`)
    .replace(/="#000004"/g, `="${map.glow}"`);
  return stroke ? `<g stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${s}</g>` : s;
}

function placeKit(obj, painted, box, o = {}) {
  const [bx, by, bw, bh] = box;
  const s = (Math.min(bw, bh) / 240) * (o.fit || 1);
  const ground = o.ground ?? obj.ground;
  const ox = bx + bw / 2 - 120 * s + (o.dx || 0);
  const oy = (ground ? by + bh - 228 * s : by + bh / 2 - 120 * s) + (o.dy || 0);
  let tf = `translate(${n1(ox)} ${n1(oy)}) scale(${Math.round(s * 1000) / 1000})`;
  if (o.flip && obj.flip) tf += ' translate(240 0) scale(-1 1)';
  if (o.rot) tf = `rotate(${n1(o.rot)} ${n1(ox + 120 * s)} ${n1(oy + 120 * s)}) ${tf}`;
  return `<g transform="${tf}">${painted}</g>`;
}


/** Treatments: flat | mono | line | sticker, or a custom token map { ink, body, shade, light, glow }. */
function kitMarkup(ctx, obj, mode, box, o = {}) {
  if (!obj) return '';
  const p = ctx.p;
  const flat = { ink: p.ink, body: p.body, shade: p.shade, light: p.light, glow: p.glow };
  const one = (c) => ({ ink: c, body: c, shade: c, light: c, glow: c });
  let g;
  if (typeof mode === 'object') g = paintKit(obj, mode, o);
  else if (mode === 'flat') g = paintKit(obj, flat);
  else if (mode === 'mono') g = paintKit(obj, one(o.color), { dropHalo: true });
  else if (mode === 'line') g = paintKit(obj, { ink: o.line, body: o.fill, shade: o.fill2 || o.fill, light: 'none', glow: o.glow }, { hideLight: true, stroke: o.line, strokeWidth: o.sw || 7 });
  else if (mode === 'sticker') {
    const sw = o.sw || 16, shadow = o.shadow || p.ink, outline = o.outline || p.paper;
    g = `<g transform="translate(6 7)">${paintKit(obj, one(shadow), { dropHalo: true, stroke: shadow, strokeWidth: sw })}</g>${paintKit(obj, one(outline), { dropHalo: true, stroke: outline, strokeWidth: sw })}${paintKit(obj, flat)}`;
  } else throw new Error(`unknown kit treatment "${mode}"`);
  return placeKit(obj, g, box, o);
}

// ── drawing helpers (every colour comes from the palette or brand.json; tints are opacity, never mixes) ─────────────
/** A 4-point sparkle star. */
const sparkle = (x, y, s, fill, extra = '') =>
  `<path d="M${n1(x)} ${n1(y - s)}Q${n1(x + s * 0.18)} ${n1(y - s * 0.18)} ${n1(x + s)} ${n1(y)}Q${n1(x + s * 0.18)} ${n1(y + s * 0.18)} ${n1(x)} ${n1(y + s)}Q${n1(x - s * 0.18)} ${n1(y + s * 0.18)} ${n1(x - s)} ${n1(y)}Q${n1(x - s * 0.18)} ${n1(y - s * 0.18)} ${n1(x)} ${n1(y - s)}Z" fill="${fill}"${extra}/>`;
function swash(lay, color, w = 8) {
  const a = lay.accentInk, y = lay.accentBase + lay.size * 0.1;
  return `<path d="M${n1(a[0] - 4)} ${n1(y + 3)} Q${n1(a[0] + a[2] * 0.45)} ${n1(y + 13)} ${n1(a[0] + a[2] + 6)} ${n1(y - 5)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}
/** A card with the brand's 4 px bottom edge instead of a shadow (Vocabee's rule). */
function edgeCard(box, fill, edge, { rx = 16, e = 4, deg = 0, stroke = null, sw = 0 } = {}) {
  const [cx, cy] = mid(box);
  return `<g${rot(deg, cx, cy)}>${rect([box[0], box[1] + e, box[2], box[3]], `rx="${rx}" fill="${edge}"`)}${rect(box, `rx="${rx}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}`)}</g>`;
}
/** The hero glow (as the FaithWall hero draws it): colour at o0 in the centre, o1 at 58 %, gone at r. */
function glowMarkup(c, cx, cy, r, color, o0 = 0.22, o1 = 0.07) {
  const id = c.id('glow');
  c.defs.push(`<radialGradient id="${id}" cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${color}" stop-opacity="${o0}"/><stop offset=".58" stop-color="${color}" stop-opacity="${o1}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`);
  return `<rect width="${MW}" height="${MH}" fill="url(#${id})"/>`;
}
function vGradient(c, stops) {
  const id = c.id('vg');
  c.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, col, op = 1]) => `<stop offset="${o}" stop-color="${col}"${op < 1 ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient>`);
  return id;
}
function shadowFilter(c, color, { dx = 0, dy = 10, blur = 12, opacity = 0.35 } = {}) {
  const id = c.id('sh');
  c.defs.push(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${blur}" flood-color="${color}" flood-opacity="${opacity}"/></filter>`);
  return id;
}
function blurFilter(c, sd) {
  const id = c.id('bl');
  c.defs.push(`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${n1(sd)}"/></filter>`);
  return id;
}
/** A soft radial mask (visible in the middle, gone at r; inverted: hidden in the middle). Masks are not paint. */
function fadeMask(c, cx, cy, r, { inner = 0.25, invert = false, floor = 0 } = {}) {
  const id = c.id('fm'), gid = c.id('fg');
  const a = invert ? floor : 1, b = invert ? 1 : floor;
  c.defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${MW}" height="${MH}"><radialGradient id="${gid}" cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" gradientUnits="userSpaceOnUse"><stop offset="${inner}" stop-color="#ffffff" stop-opacity="${a}"/><stop offset="1" stop-color="#ffffff" stop-opacity="${b}"/></radialGradient><rect width="${MW}" height="${MH}" fill="url(#${gid})"/></mask>`);
  return id;
}
/** A brand shape ({ d, w, h }) scaled uniformly into a box: centred, or standing on the box bottom. */
function shapeFit(sh, box, { bottom = false, grow = 1 } = {}) {
  const s = Math.min(box[2] / sh.w, box[3] / sh.h) * grow;
  const w = sh.w * s, h = sh.h * s;
  const x = box[0] + (box[2] - w) / 2, y = bottom ? box[1] + box[3] - h : box[1] + (box[3] - h) / 2;
  return { x, y, w, h, s, box: [x, y, w, h] };
}
/** The shape drawn at a fit, optionally grown about its bottom centre (for concentric rings); sw stays in canvas px. */
function shapeAt(sh, f, attrs, { grow = 1, sw = 0 } = {}) {
  const s = f.s * grow, x = f.x + (f.w - sh.w * s) / 2, y = f.y + f.h - sh.h * s;
  return `<path d="${sh.d}" transform="translate(${n1(x)} ${n1(y)}) scale(${Math.round(s * 10000) / 10000})"${sw ? ` stroke-width="${r2(sw / s)}"` : ''} ${attrs}/>`;
}
/**
 * A brand pattern tile as a <pattern> painted in one brand colour; returns its id. sw (canvas px) overrides the tile's
 * stroke widths so a thin line survives scaling; ids and href="#id" inside a tile are made unique per instance.
 */
function patternDef(c, pid, color, { scale = 1, deg = 0, opacity = 1, sw = 0 } = {}) {
  const pt = c.site.patterns[pid];
  if (!pt) throw new Error(`pattern "${pid}" is not in brand.json`);
  const id = c.id('pt');
  let inner = pt.inner.replace(/\s(fill|stroke)="(?!none")[^"]*"/g, ` $1="${color}"`).replace(/\s(id|href|xlink:href)="(#?)([^"]*)"/g, (m, a, h, v) => (a === 'id' || h ? ` ${a}="${h}${id}-${v}"` : m));
  if (sw) inner = inner.replace(/\sstroke-width="[^"]*"/g, '').replace(/\sstroke="(?!none")/g, ` stroke-width="${r2(sw / scale)}" stroke="`);
  c.defs.push(`<pattern id="${id}" x="0" y="0" width="${n1(pt.w)}" height="${n1(pt.h)}" patternUnits="userSpaceOnUse" viewBox="${pt.vx} ${pt.vy} ${pt.w} ${pt.h}" patternTransform="scale(${scale})${deg ? ` rotate(${deg})` : ''}"><g fill="${color}" opacity="${opacity}">${inner}</g></pattern>`);
  return id;
}
/** Real brand art (an SVG or PNG file) placed unchanged into a box (inline when it carries text; post.word replaces the placeholder word on such art); outline { color, r } adds a flat key line round the shape. */
function artMarkup(c, aid, box, { deg = 0, bottom = false, flip = false, outline = null } = {}) {
  const a = c.site.art[aid], word = /^[\p{L}'-]{2,12}$/u.test(c.post.word || '') ? c.post.word : '';
  if (!a) return '';
  const s = Math.min(box[2] / a.w, box[3] / a.h);
  const w = a.w * s, h = a.h * s;
  const x = box[0] + (box[2] - w) / 2, y = bottom ? box[1] + box[3] - h : box[1] + (box[3] - h) / 2;
  const cx = x + w / 2, cy = y + h / 2;
  const tf = [deg ? `rotate(${n1(deg)} ${n1(cx)} ${n1(cy)})` : '', flip ? `translate(${n1(2 * cx)} 0) scale(-1 1)` : ''].filter(Boolean).join(' ');
  const img = a.inline
    ? `<g${tf ? ` transform="${tf}"` : ''}><svg data-art="1" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" viewBox="${a.inline.vb}">${word ? a.inline.body.replace(/(<text\b[^>]*?)font-size="([\d.]+)"([^>]*>)[^<]*(<\/text>)/g, (m, a1, fs, a2, a3) => `${a1}font-size="${n1(Math.min(+fs, (+fs * 7) / word.length))}"${a2}${esc(word)}${a3}`) : a.inline.body}</svg></g>`
    : `<image x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" xlink:href="${a.uri}" preserveAspectRatio="xMidYMid meet"${tf ? ` transform="${tf}"` : ''}/>`;
  if (!outline) return img;
  const fid = c.id('ol');
  c.defs.push(`<filter id="${fid}" x="-8%" y="-8%" width="116%" height="116%"><feMorphology in="SourceAlpha" operator="dilate" radius="${outline.r}" result="d"/><feFlood flood-color="${outline.color}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  return `<g filter="url(#${fid})">${img}</g>`;
}
/** Art picked for a post: tags that match its words first, then seeded. */
function pickArt(c, ids) {
  const all = (ids || []).filter((id) => c.site.art[id]);
  const list = all.filter((id) => !c.site.art[id].inline || /^[\p{L}'-]{2,12}$/u.test(c.post.word || '')); // art with a word on it needs post.word
  if (!list.length) return all.length ? pick(c.r, all) : null;
  if (!list.length) return null;
  const words = new Set(`${c.post.title || ''} ${c.post.hook || ''} ${c.post.pill || ''}`.toLowerCase().split(/[^a-z0-9]+/));
  const hit = list.filter((id) => c.site.art[id].tags.some((t) => words.has(t)));
  return pick(c.r, hit.length ? hit : list);
}

// ── styles ───────────────────────────────────────────────────────────────────────────────────────────────────────
/**
 * The style engines a brand.json picks from. Each has: about (what it draws, and its options), grain (film grain
 * sigma), paper (paper mottling), check(site, entry, err) to validate the entry's options, type(c) returning the text
 * spec, and draw(c, lay) returning the art under the text. c is the cover context: site, post, p (palette, hex),
 * t (template), opt (the entry's options), r (seeded PRNG), hero/props (kit objects), defs, id(), kit(), col().
 * Art paints only palette colours, brand colours (c.col) and opacity; the brand gate checks every cover.
 */
export const STYLES = {};
function defStyle(name, def) {
  STYLES[name] = { name, grain: 6, paper: 0, ...def };
}

/** The accent treatment for a palette (brand.json accent, with its per-palette overrides), resolved to hex. */
function accentFor(site, p) {
  const a = { ...site.accent, ...(site.accent.palettes[p.name] || {}) };
  const col = (k) => (k == null ? null : colorOf(site, p, k));
  return { color: col(a.color), gradient: a.gradient ? [].concat(a.gradient).map(col) : null, box: col(a.box), boxText: col(a.boxText), boxEdge: col(a.boxEdge), underline: col(a.underline) };
}
/** Text on the palette ground. */
function baseSpec(c, o = {}) {
  const a = accentFor(c.site, c.p);
  const accentColor = a.box ? a.boxText || c.p.ink : a.gradient ? a.gradient[0] : a.color;
  return { color: c.p.text, accentColor, kickerText: c.col(c.site.kicker.text), refColor: c.p.text, ruleColor: c.p.pop, accent: a, ...o };
}
/** Text on a paper surface (a note, a card): ink, with the accent set apart by its face, an underline or a box. */
function paperSpec(c, o = {}) {
  const a = accentFor(c.site, c.p);
  const acc = a.box ? a.boxText || c.p.ink : c.p.ink;
  const kickerText = c.site.kicker.shape === 'rule' ? c.p.ink : c.col(c.site.kicker.text);
  return baseSpec(c, { color: c.p.ink, accentColor: acc, refColor: c.p.ink, kickerText, accent: { ...a, gradient: null, color: acc, underline: a.box ? null : a.underline || c.p.pop }, ...o });
}
const bgFill = (c, top, bottom) => `<rect width="${MW}" height="${MH}" fill="url(#${vGradient(c, [[0, top], [1, bottom]])})"/>`;
/** The mark's corner, kept clear of busy art. */
/** Where the mark sits (kept the same in a mark-off render, so a blind-test cover differs only by the mark). */
const markZone = (c) => (c.site.mark ? pad(c.site.mark.box, 14) : null);
/** A mask that fades art out softly over the given boxes (the text, the mark). Masks are not paint. */
function softHole(c, boxes, sd = 22) {
  const id = c.id('sm'), fid = c.id('sf');
  c.defs.push(`<filter id="${fid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${sd}"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${MW}" height="${MH}"><rect width="${MW}" height="${MH}" fill="#ffffff"/>${boxes
    .filter(Boolean)
    .map((b) => rect(b, `rx="24" fill="#000000" filter="url(#${fid})"`))
    .join('')}</mask>`);
  return id;
}
const outOf = (boxes, x, y) => !boxes.some((b) => b && inBox(b, x, y));

// ── duotone (FaithWall "Lamplight") ─────────────────────────────────────────────────────────────────────────────
defStyle('duotone', {
  about:
    'Duotone big object (FaithWall "Lamplight"): the brand window shape glows with rings of light round it, as on the app icon, and the hero object stands in it as a backlit silhouette; or (lamp variant) the object is drawn large in the brand duotone in front of a faint lit window. The rest stays near-black, and the glow falls off under the text. Options: frame (shape id, required), rings (4), silhouette (colour key, default shade), lampObjects ([kit names always drawn lit]), lampShare (0-1: other objects drawn lit, default .3), motes (true).',
  grain: 7,
  check(site, e, err) {
    const o = e.options;
    if (!o.frame || !site.shapes[o.frame]) err('options.frame must name a shape (the lit window)');
    if (o.silhouette && !isColorRef(site, o.silhouette)) err(`options.silhouette "${o.silhouette}" is not a colour`);
  },
  type: (c) => baseSpec(c),
  draw(c, lay) {
    const { p, t, opt, r } = c;
    const sh = c.site.shapes[opt.frame];
    const hb = t.hero;
    const lamp = !!c.hero && ((opt.lampObjects || []).includes(c.hero.name) || r() < (opt.lampShare ?? 0.3));
    const keep = [pad(lay.inkAll, 26), markZone(c)];
    const hole = softHole(c, keep, 22), dim = softHole(c, [pad(lay.inkAll, 24)], 44);
    const f = shapeFit(sh, hb, { bottom: true, grow: lamp ? 0.96 : 0.84 });
    const cx = f.x + f.w / 2, cy = f.y + f.h * 0.42, base = f.y + f.h;
    let s = bgFill(c, p.bg, p.bg2) + `<g mask="url(#${dim})">${glowMarkup(c, cx, cy, Math.max(f.h * 1.15, 560), p.glow, lamp ? 0.26 : 0.22, 0.07)}</g>`;
    let back = '';
    const n = opt.rings ?? 4;
    for (let k = n; k >= 1; k--) back += shapeAt(sh, f, `fill="${p.glow}" opacity="${r2((lamp ? 0.035 : 0.05) + 0.03 * (n - k))}"`, { grow: 1 + 0.22 * k });
    if (!lamp) {
      const sg = vGradient(c, [[0, p.glow, 0.32], [1, p.glow, 0]]);
      back += `<path d="M${n1(f.x + f.w * 0.04)} ${n1(base)}H${n1(f.x + f.w * 0.96)}L${n1(f.x + f.w * 1.6)} ${MH}H${n1(f.x - f.w * 0.6)}Z" fill="url(#${sg})"/>`;
    }
    s += `<g mask="url(#${hole})">${back}</g>`;
    if (!lamp) {
      const bl = blurFilter(c, Math.max(12, f.w * 0.08));
      s += `<g filter="url(#${bl})" opacity=".8">${shapeAt(sh, f, `fill="${p.glow}"`, { grow: 1.06 })}</g>`;
      const gg = vGradient(c, [[0, p.light], [0.55, p.light], [1, p.glow]]);
      s += shapeAt(sh, f, `fill="url(#${gg})"`);
      if (c.hero) {
        const cid = c.id('win');
        c.defs.push(`<clipPath id="${cid}">${shapeAt(sh, f, '')}</clipPath>`);
        const ob = [f.x + f.w * 0.1, f.y + f.h * 0.3, f.w * 0.8, f.h * 0.7];
        s += `<g clip-path="url(#${cid})">${c.kit(c.hero, 'mono', ob, { color: c.col(opt.silhouette || 'shade') })}</g>`;
      }
      if (opt.motes !== false) {
        for (let i = 0; i < 8; i++) {
          const x = cx + (r() - 0.5) * f.w * 2.2, y = f.y + r() * f.h * 0.9;
          if (!outOf([pad(lay.inkAll, 30), keep[1], pad(f.box, 4)], x, y)) continue;
          s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(1.6 + r() * 3)}" fill="${p.light}" opacity="${r2(0.25 + r() * 0.5)}"/>`;
        }
      }
    } else {
      s += shapeAt(sh, f, `fill="${p.glow}" opacity=".12"`) + shapeAt(sh, f, `fill="none" stroke="${p.pop}" opacity=".55"`, { sw: 3 });
      const S = Math.min(hb[2] * 1.05, hb[3] * 0.92);
      s += `<g mask="url(#${hole})">${c.kit(c.hero, { ink: p.ink, body: p.body, shade: p.shade, light: p.light, glow: p.glow }, [cx - S / 2, base - S, S, S])}</g>`;
    }
    return s;
  },
});

// ── flat-scene (FaithWall "Dawn") ───────────────────────────────────────────────────────────────────────────────
/**
 * A gentle hill line across the canvas; y(x) gives its height so things can stand on it. lift { x0, x1, y, fade }
 * raises the hill to y between x0 and x1 (easing back over fade px), so a bottom-corner mark sits on its dark fill.
 */
function hill(r, base, amp, n = 64, lift = null) {
  const ph = r() * 6.28, ph2 = r() * 6.28, f1 = 0.8 + r() * 0.9, f2 = 2.2 + r() * 1.8;
  const y0 = (x) => base - amp * (0.68 * Math.sin((x / MW) * Math.PI * f1 + ph) + 0.32 * Math.sin((x / MW) * Math.PI * f2 + ph2));
  const y = !lift
    ? y0
    : (x) => {
        const d = x < lift.x0 ? lift.x0 - x : x > lift.x1 ? x - lift.x1 : 0;
        const t = Math.max(0, 1 - d / lift.fade), e = t * t * (3 - 2 * t);
        return Math.min(y0(x), y0(x) + (lift.y - y0(x)) * e);
      };
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = -20 + ((MW + 40) * i) / n;
    d += `${i ? 'L' : 'M'}${n1(x)} ${n1(y(x))}`;
  }
  return { d: `${d}L${MW + 20} ${MH + 40}L-20 ${MH + 40}Z`, y };
}
defStyle('flat-scene', {
  about:
    'Flat 2D scene (FaithWall "Dawn"): the hero object stands on the front hill as a silhouette against a rising sun, a lit path leads up to a house on the other side whose lit window (options.window) is big enough to read on a card, and the text sits in the dark sky above; a sky object (options.skyObjects) floats in the sky instead, with the sun across from it. The front hill rises under a bottom-corner mark. Options: window (shape id for the lit window), skyObjects ([kit names]), stars (true).',
  grain: 6,
  check(site, e, err) {
    if (e.options.window && !site.shapes[e.options.window]) err('options.window must name a shape');
  },
  type: (c) => baseSpec(c),
  draw(c, lay) {
    const { p, t, opt, r } = c;
    const hb = t.hero, side = hb[0] + hb[2] / 2 > MW / 2 ? 1 : -1;
    const textBottom = lay.inkAll[1] + lay.inkAll[3];
    const H0 = Math.max(hb[1] + hb[3] * 0.62, textBottom + 160);
    const sky = vGradient(c, [[0, p.bg], [Math.max(0.05, (H0 - 230) / MH, (textBottom + 36) / MH), p.bg], [Math.min(0.99, H0 / MH), p.pop], [1, p.light]]);
    let s = `<rect width="${MW}" height="${MH}" fill="url(#${sky})"/>`;
    if (opt.stars !== false) {
      for (let i = 0; i < 10; i++) {
        const x = 150 + r() * 980, y = 36 + r() * Math.max(40, H0 - 300);
        if (!outOf([pad(lay.inkAll, 30)], x, y)) continue;
        s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(1.4 + r() * 2.2)}" fill="${p.light}" opacity="${r2(0.3 + r() * 0.45)}"/>`;
      }
    }
    const [ox] = mid(hb), skyHero = !!c.hero && (opt.skyObjects || []).includes(c.hero.name);
    const behind = !!c.hero && !skyHero;
    const sunX = behind ? ox : MW / 2 - side * 250, sunY = H0 + 8, sunR = behind ? Math.min(150, hb[2] * 0.52) : 92;
    const dim = softHole(c, [pad(lay.inkAll, 24)], 44);
    s += `<g mask="url(#${dim})">${glowMarkup(c, sunX, sunY, 380 + sunR, p.light, 0.34, 0.1)}</g><circle cx="${n1(sunX)}" cy="${n1(sunY)}" r="${n1(sunR)}" fill="${p.light}"/>`;
    const mz = markZone(c), lift = mz && mz[1] > MH / 2 ? { x0: mz[0], x1: mz[0] + mz[2], y: mz[1] - 6, fade: 170 } : null;
    const back = hill(r, H0 + 12, 24), midH = hill(r, H0 + 78, 20), front = hill(r, Math.min(H0 + 146, 672), 16, 64, lift);
    s += `<path d="${back.d}" fill="${p.body}"/><path d="${midH.d}" fill="${p.shade}"/>`;
    // the house on the middle hill across from the hero, its window lit: house and window sized so the window still
    // reads as the brand shape on a 112 px card (the window is the signature)
    const hx = MW / 2 - side * (behind ? 200 : 70), hbase = midH.y(hx) + 6, k = 1.8, wb = [hx - 24, hbase - 120, 48, 84];
    s += `<path d="M${n1(hx - 44 * k)} ${n1(hbase + 12 * k)}V${n1(hbase - 52 * k)}L${n1(hx)} ${n1(hbase - 92 * k)}L${n1(hx + 44 * k)} ${n1(hbase - 52 * k)}V${n1(hbase + 12 * k)}Z" fill="${p.shade}"/>`;
    const win = c.site.shapes[opt.window];
    s += `<g mask="url(#${dim})">${glowMarkup(c, hx, hbase - 78, 140, p.glow, 0.42, 0.14)}</g>`;
    s += win ? shapeAt(win, shapeFit(win, wb), `fill="${p.light}"`) : rect(wb, `fill="${p.light}"`);
    s += `<path d="${front.d}" fill="${p.ink}"/>`;
    // the lit path from the door down to the viewer
    const bx = hx + side * 110;
    s += `<path d="M${n1(hx - 5)} ${n1(hbase + 10)}H${n1(hx + 5)}Q${n1(hx + side * 10 + 40)} ${n1(hbase + (MH - hbase) * 0.55)} ${n1(bx + 78)} ${MH + 2}H${n1(bx - 78)}Q${n1(hx - 30)} ${n1(hbase + (MH - hbase) * 0.5)} ${n1(hx - 5)} ${n1(hbase + 10)}Z" fill="${p.glow}" opacity=".3"/>`;
    if (skyHero) {
      // a star, the moon or a dove: lit, high in the sky across from the sun
      const top = Math.max(hb[1] - 30, lay.inkAll[1] + lay.inkAll[3] + 40), h = Math.max(90, Math.min(hb[3] * 0.62, H0 - 24 - top));
      const box = [hb[0] + hb[2] * 0.1, top, hb[2] * 0.8, h], [gx, gy] = mid(box);
      s += `<g mask="url(#${dim})">${glowMarkup(c, gx, gy, box[2] * 0.9, p.light, 0.3, 0.08)}</g>` + c.kit(c.hero, 'mono', box, { color: p.light, ground: false });
    } else if (c.hero) s += c.kit(c.hero, 'mono', [hb[0], hb[1], hb[2], front.y(ox) + 8 - hb[1]], { color: p.ink, ground: true });
    return s;
  },
});

// ── type-only (FaithWall "The reference", Vocabee "Word card") ──────────────────────────────────────────────────
defStyle('type-only', {
  noHero: true, // draws no kit object: one design per template x palette, not one per hero
  about:
    'Bold type only: the hook on the brand ground and glow. options.ref sets a verse reference big in the display face over a short rule (single-verse posts only: needs post.ref); options.frame draws a brand shape large and faint behind the text; options.card puts the text on a brand card with the 4 px edge (cardEdge: colour key).',
  grain: 5,
  check(site, e, err) {
    const o = e.options;
    if (o.ref && !e.needs.includes('ref')) e.needs.push('ref');
    if (o.frame && !site.shapes[o.frame]) err('options.frame must name a shape');
    if (o.cardEdge && !isColorRef(site, o.cardEdge)) err('options.cardEdge is not a colour');
  },
  type(c) {
    const top = c.opt.ref && c.ref ? { top: 'ref', rule: c.opt.rule !== false } : {};
    return c.opt.card ? paperSpec(c, top) : baseSpec(c, top);
  },
  draw(c, lay) {
    const { p, t, opt } = c;
    const center = t.kind === 'center';
    const [fx, fy] = center ? [MW / 2, Math.min(MH - 40, lay.inkAll[1] + lay.inkAll[3] + 60)] : mid(t.hero);
    const dim = softHole(c, [pad(lay.inkAll, 24)], 44), fade = softHole(c, [pad(lay.inkAll, 16)], 20);
    let s = bgFill(c, p.bg, p.bg2) + `<g mask="url(#${dim})">${glowMarkup(c, fx, fy, 620, p.glow, p.dark ? 0.24 : 0.32, 0.07)}</g>`;
    const sh = opt.frame && c.site.shapes[opt.frame];
    if (sh) {
      const box = center ? [MW / 2 - 290, 44, 580, 676] : [t.hero[0], t.hero[1] - 10, t.hero[2], MH - t.hero[1] + 10];
      const f = shapeFit(sh, box, { bottom: true });
      s += `<g mask="url(#${dim})">${shapeAt(sh, f, `fill="${p.glow}" opacity="${p.dark ? 0.08 : 0.16}"`)}</g>`;
      s += `<g mask="url(#${fade})">${shapeAt(sh, f, `fill="none" stroke="${p.pop}" opacity=".72"`, { sw: 3.5 })}${shapeAt(sh, f, `fill="none" stroke="${p.pop}" opacity=".3"`, { grow: 1.09, sw: 2 })}</g>`;
    }
    if (opt.card) s += edgeCard(pad(lay.inkAll, 46, 38), p.paper, c.col(opt.cardEdge || 'ink'), { rx: 28, e: 5, deg: -1, stroke: c.col(opt.cardEdge || 'ink'), sw: 4 });
    return s;
  },
});

// ── pattern-wall (QuranWall "Gold lattice") ─────────────────────────────────────────────────────────────────────
defStyle('pattern-wall', {
  about:
    'Pattern wall with a badge (QuranWall "Gold lattice"): the brand pattern in one brand colour as a fine line lattice that fades out from a medallion (a brand shape, with an inner and an outer ring) holding the hero object in line art, with a soft palette-glow behind it; the text sits on a calm darker field. Options: pattern (id, required), badge (shape id), color (colour key, default pop), opacity (.6), scale (1), line (lattice line width in px, 1.8), reach (how far the lattice spreads, in hero sizes, 1.6).',
  grain: 5,
  check(site, e, err) {
    const o = e.options;
    if (!o.pattern || !site.patterns[o.pattern]) err('options.pattern must name a pattern');
    if (o.badge && !site.shapes[o.badge]) err('options.badge must name a shape');
    if (o.color && !isColorRef(site, o.color)) err('options.color is not a colour');
  },
  type: (c) => baseSpec(c),
  draw(c, lay) {
    const { p, t, opt } = c;
    const hb = t.hero, [hx, hy] = mid(hb), col = c.col(opt.color || 'pop');
    let s = bgFill(c, p.bg2, p.bg);
    const pid = patternDef(c, opt.pattern, col, { scale: opt.scale || 1, sw: opt.line ?? 1.8 });
    const fm = fadeMask(c, hx, hy, Math.max(hb[2], hb[3]) * (opt.reach ?? 1.6), { inner: 0.2 });
    const hole = softHole(c, [pad(lay.inkAll, 34), markZone(c)], 30);
    s += `<g mask="url(#${hole})"><g mask="url(#${fm})"><rect width="${MW}" height="${MH}" fill="url(#${pid})" opacity="${opt.opacity ?? 0.6}"/></g></g>`;
    s += glowMarkup(c, hx, hy, Math.min(hb[2], hb[3]) * 1.1, p.glow, 0.26, 0.08);
    const sh = opt.badge && c.site.shapes[opt.badge];
    const B = Math.min(hb[2], hb[3]) * 0.9;
    const bb = [hx - B / 2, hy - B / 2, B, B];
    if (sh) {
      s += shapeAt(sh, shapeFit(sh, pad(bb, B * 0.1)), `fill="none" stroke="${col}" opacity=".38"`, { sw: 2 });
      s += shapeAt(sh, shapeFit(sh, bb), `fill="${p.bg2}" stroke="${col}"`, { sw: 4 }) + shapeAt(sh, shapeFit(sh, pad(bb, -B * 0.06)), `fill="none" stroke="${col}" opacity=".7"`, { sw: 2 });
    }
    if (c.hero) s += c.kit(c.hero, 'line', pad(bb, -B * 0.2), { line: col, fill: p.bg2, glow: col, sw: 6 });
    return s;
  },
});

// ── paper-cut (NoteWall "Sticky stack") ─────────────────────────────────────────────────────────────────────────
function todoLines(b, ink, tick) {
  let s = '';
  for (let i = 0; i < 3; i++) {
    const y = b[1] + b[3] * (0.3 + i * 0.22), x = b[0] + b[2] * 0.14, bs = b[3] * 0.11;
    s += rect([x, y - bs / 2, bs, bs], `rx="${n1(bs * 0.24)}" fill="none" stroke="${ink}" stroke-width="${n1(bs * 0.13)}" opacity=".85"`);
    if (i < 2) s += `<path d="M${n1(x + bs * 0.2)} ${n1(y)}l${n1(bs * 0.26)} ${n1(bs * 0.26)}l${n1(bs * 0.52)} ${n1(-bs * 0.58)}" fill="none" stroke="${tick}" stroke-width="${n1(bs * 0.22)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="M${n1(x + bs * 1.6)} ${n1(y)}H${n1(b[0] + b[2] * (0.86 - i * 0.14))}" stroke="${ink}" stroke-width="${n1(bs * 0.17)}" stroke-linecap="round" opacity="${i < 2 ? 0.35 : 0.8}"/>`;
  }
  return s;
}
defStyle('paper-cut', {
  about:
    'Paper-cut layers (NoteWall "Sticky stack"): sticky notes in the brand note colours on a dark desk with soft paper shadows, a to-do stack with ticks and a pin in the hero box, and the hook written on the front note (palette paper) with the accent underlined by hand. Options: notes ([colour keys], default [paper, pop, light]), tick (colour key, default accent), size (stack size against the hero box, .84).',
  grain: 5,
  check(site, e, err) {
    for (const k of e.options.notes || []) if (!isColorRef(site, k)) err(`options.notes: "${k}" is not a colour`);
    if (e.options.tick && !isColorRef(site, e.options.tick)) err('options.tick is not a colour');
  },
  type: (c) => paperSpec(c),
  draw(c, lay) {
    const { p, t, opt, r } = c;
    const notes = (opt.notes || ['paper', 'pop', 'light']).map((k) => c.col(k));
    const tick = c.col(opt.tick || 'accent');
    const hb = t.hero, [hx, hy] = mid(hb);
    let s = bgFill(c, p.bg2, p.bg) + glowMarkup(c, hx, hy, 560, p.glow, 0.16, 0.05);
    const sh = shadowFilter(c, p.bg, { dy: 14, blur: 16, opacity: 0.6 });
    const S = Math.min(hb[2], hb[3]) * (opt.size ?? 0.84);
    let top = null;
    for (let i = 0; i < 3; i++) {
      const b = [hx - S / 2 + (i - 1) * S * 0.1, hy - S / 2 + (1 - i) * S * 0.07, S, S];
      const deg = (i - 1) * 7 + (r() - 0.5) * 4;
      s += `<g filter="url(#${sh})"${rot(deg, ...mid(b))}>${rect(b, `rx="10" fill="${notes[(i + 1) % notes.length]}"`)}${i === 2 ? todoLines(b, p.ink, tick) : ''}</g>`;
      top = { b, deg };
    }
    const [px, py] = [top.b[0] + top.b[2] * 0.5, top.b[1] + 22];
    s += `<g${rot(top.deg, ...mid(top.b))}><circle cx="${n1(px + 4)}" cy="${n1(py + 8)}" r="13" fill="${p.ink}" opacity=".28"/><circle cx="${n1(px)}" cy="${n1(py)}" r="13" fill="${tick}"/><circle cx="${n1(px - 4)}" cy="${n1(py - 4)}" r="4.5" fill="${p.light}" opacity=".75"/></g>`;
    const nb = pad(lay.inkAll, 46, 40);
    s += `<g filter="url(#${sh})"${rot(-1.4, ...mid(nb))}>${rect(nb, `rx="12" fill="${p.paper}"`)}</g>`;
    return s;
  },
});

// ── sticker (Vocabee "Mel stickers") ────────────────────────────────────────────────────────────────────────────
defStyle('sticker', {
  about:
    'Sticker / neo-brutalist (Vocabee "Mel stickers"): the brand pattern faint on the bright ground, the mascot (brand art, unchanged, picked by tags; the two poses that hold a word card are used only when post.word is set, and it replaces the placeholder word) in the hero box, the hook on a card with an outline and the brand 4 px edge instead of a shadow; the accent word on its box. The brand art files carry empty margins, so it is drawn at artScale (1.3) times the hero box, standing on its bottom edge. Options: art ([art ids], required), artScale (1.3), pattern (id), patternColor (colour key), patternScale (2), patternOpacity (.35), card (colour key, default paper), edge (colour key, default ink).',
  grain: 3,
  check(site, e, err) {
    const o = e.options;
    if (!(o.art || []).some((id) => site.art[id])) err('options.art must list brand art');
    if (o.pattern && !site.patterns[o.pattern]) err('options.pattern must name a pattern');
    for (const k of ['patternColor', 'card', 'edge']) if (o[k] && !isColorRef(site, o[k])) err(`options.${k} is not a colour`);
  },
  type: (c) => paperSpec(c),
  draw(c, lay) {
    const { p, t, opt } = c;
    let s = bgFill(c, p.bg, p.bg2);
    if (opt.pattern) {
      const pid = patternDef(c, opt.pattern, c.col(opt.patternColor || 'shade'), { scale: opt.patternScale || 2 });
      s += `<rect width="${MW}" height="${MH}" fill="url(#${pid})" opacity="${opt.patternOpacity ?? 0.35}"/>`;
    }
    const aid = pickArt(c, opt.art), g = opt.artScale ?? 1.3, hb = t.hero;
    if (aid) s += artMarkup(c, aid, [hb[0] - ((g - 1) * hb[2]) / 2, hb[1] - (g - 1) * hb[3], hb[2] * g, hb[3] * g], { bottom: true });
    const edge = c.col(opt.edge || 'ink');
    s += edgeCard(pad(lay.inkAll, 42, 36), c.col(opt.card || 'paper'), edge, { rx: 28, e: 6, deg: -1.2, stroke: edge, sw: 4 });
    return s;
  },
});

// ── shape-collage (DreamWall "Vision board") ────────────────────────────────────────────────────────────────────
defStyle('shape-collage', {
  about:
    'Shape collage (DreamWall "Vision board"): soft blurred blobs of the brand colours behind the board (they fall away under the text), 3-6 rounded panel cards in a loose grid in the hero box, each holding a brand scene (art, unchanged) pinned at its own small angle, and sparkle stars; the accent word takes the brand gradient. Options: art ([art ids], required), blobs ([colour keys]), sparkle (shape id), cards (3-6; default by hero box size), pin (colour key, default pop).',
  grain: 5,
  check(site, e, err) {
    const o = e.options;
    if (!(o.art || []).some((id) => site.art[id])) err('options.art must list brand art');
    if (o.sparkle && !site.shapes[o.sparkle]) err('options.sparkle must name a shape');
    for (const k of o.blobs || []) if (!isColorRef(site, k)) err(`options.blobs: "${k}" is not a colour`);
    if (o.pin && !isColorRef(site, o.pin)) err('options.pin is not a colour');
  },
  type: (c) => baseSpec(c),
  draw(c, lay) {
    const { p, t, opt, r } = c;
    const hb = t.hero, text = pad(lay.inkAll, 30);
    let s = bgFill(c, p.bg2, p.bg);
    const bl = blurFilter(c, 70), dim = softHole(c, [text, markZone(c)], 40);
    const blobs = (opt.blobs || ['pop', 'accent', 'glow']).map((k) => c.col(k));
    s += `<g mask="url(#${dim})"><g filter="url(#${bl})">${blobs.map((col) => `<circle cx="${n1(hb[0] + r() * hb[2])}" cy="${n1(hb[1] + r() * hb[3])}" r="${n1(120 + r() * 70)}" fill="${col}" opacity="${p.dark ? 0.42 : 0.5}"/>`).join('')}</g></g>`;
    const ids = shuffle(r, (opt.art || []).filter((id) => c.site.art[id]));
    const area = hb[2] * hb[3];
    const n = Math.min(ids.length, opt.cards || (area > 300000 ? 5 : area > 150000 ? 4 : 3));
    // the loose grid: the column count that gives the biggest cards
    let cols = 1, cw = 0;
    for (let k = 1; k <= n; k++) {
      const w = Math.min((hb[2] / k) * 1.08, ((hb[3] / Math.ceil(n / k)) / 1.12) * 1.08);
      if (w > cw) { cw = w; cols = k; }
    }
    const rows = Math.ceil(n / cols), ch = cw * 1.12, sh = shadowFilter(c, p.ink, { dy: 12, blur: 14, opacity: p.dark ? 0.65 : 0.35 });
    const pin = c.col(opt.pin || 'pop');
    for (let i = 0; i < n; i++) {
      const gx = i % cols, gy = Math.floor(i / cols);
      const cx = hb[0] + ((gx + 0.5) * hb[2]) / cols + (r() - 0.5) * 16 + (gy % 2 ? hb[2] * 0.04 : -hb[2] * 0.02);
      const cy = hb[1] + ((gy + 0.5) * hb[3]) / rows + (r() - 0.5) * 14 + (gx % 2 ? hb[3] * 0.03 : -hb[3] * 0.02);
      const b = [Math.min(Math.max(cx - cw / 2, hb[0]), hb[0] + hb[2] - cw), Math.min(Math.max(cy - ch / 2, hb[1]), hb[1] + hb[3] - ch), cw, ch];
      const deg = (i % 2 ? 1 : -1) * (3 + r() * 4), cid = c.id('cd'), ib = pad(b, -12);
      c.defs.push(`<clipPath id="${cid}">${rect(ib, 'rx="14"')}</clipPath>`);
      const a = c.site.art[ids[i]], scale = Math.max(ib[2] / a.w, ib[3] / a.h);
      s += `<g filter="url(#${sh})"${rot(deg, ...mid(b))}>${rect(b, `rx="22" fill="${p.bg3}" stroke="${p.text}" stroke-opacity=".14" stroke-width="2"`)}<g clip-path="url(#${cid})"><image x="${n1(ib[0] + (ib[2] - a.w * scale) / 2)}" y="${n1(ib[1] + (ib[3] - a.h * scale) / 2)}" width="${n1(a.w * scale)}" height="${n1(a.h * scale)}" xlink:href="${a.uri}"/></g><circle cx="${n1(b[0] + b[2] / 2)}" cy="${n1(b[1] + 3)}" r="9" fill="${pin}"/><circle cx="${n1(b[0] + b[2] / 2 - 3)}" cy="${n1(b[1])}" r="3" fill="${p.light}" opacity=".8"/></g>`;
    }
    const sp = opt.sparkle && c.site.shapes[opt.sparkle];
    const cols3 = p.dark ? [p.light, p.text, p.pop] : [p.pop, p.glow, p.accent];
    for (let i = 0; i < 7; i++) {
      const x = hb[0] - 40 + r() * (hb[2] + 80), y = hb[1] - 30 + r() * (hb[3] + 40), z = 14 + r() * 26;
      if (!outOf([text, markZone(c)], x, y)) continue;
      s += sp ? shapeAt(sp, shapeFit(sp, [x - z, y - z, 2 * z, 2 * z]), `fill="${cols3[i % 3]}"`) : sparkle(x, y, z, cols3[i % 3]);
    }
    return s;
  },
});

// ── retro-poster (Samurai Vault "Woodblock poster") ─────────────────────────────────────────────────────────────
/** A flat, angular mountain ridge (woodblock style): peaks of height up to amp over the baseline y0, closed down to the canvas bottom. */
function ridge(r, y0, amp, n = 7) {
  let d = `M-20 ${n1(y0)}`;
  const step = (MW + 40) / n;
  for (let i = 0; i < n; i++) {
    const x = -20 + i * step, h = amp * (0.35 + 0.65 * r());
    d += `L${n1(x + step * (0.35 + 0.3 * r()))} ${n1(y0 - h)}L${n1(x + step)} ${n1(y0 - amp * 0.12 * r())}`;
  }
  return `${d}L${MW + 20} ${MH + 20}L-20 ${MH + 20}Z`;
}
defStyle('retro-poster', {
  about:
    'Retro poster (Samurai Vault "Woodblock poster"): a big sun disc in the brand red with a keyhole cut out of it, two flat mountain ridges across its foot, a patterned band along the bottom, the mascot (brand art, unchanged, picked by tags, with a flat key line round it) standing on the band in front of the sun, and a double frame (inside the 3:2 crop; light on dark palettes) with paper grain. Options: sun (colour key, default pop), keyhole (shape id), art ([art ids]), pattern (id for the band), band (colour key, default bg2), frame (true).',
  grain: 8,
  paper: 5,
  check(site, e, err) {
    const o = e.options;
    if (o.keyhole && !site.shapes[o.keyhole]) err('options.keyhole must name a shape');
    if (o.pattern && !site.patterns[o.pattern]) err('options.pattern must name a pattern');
    for (const k of ['sun', 'band']) if (o[k] && !isColorRef(site, o[k])) err(`options.${k} is not a colour`);
  },
  type: (c) => baseSpec(c),
  draw(c, lay) {
    const { p, t, opt, r } = c;
    const hb = t.hero, [hx] = mid(hb);
    const R = Math.min(hb[2] * 0.5, hb[3] * 0.4), hy = hb[1] + R + 6;
    const bandY = MH - 104, ink = p.dark ? p.light : p.ink;
    let s = `<rect width="${MW}" height="${MH}" fill="${p.bg}"/>`;
    s += `<circle cx="${n1(hx)}" cy="${n1(hy)}" r="${n1(R)}" fill="${c.col(opt.sun || 'pop')}"/>`;
    const kh = opt.keyhole && c.site.shapes[opt.keyhole];
    if (kh) s += shapeAt(kh, shapeFit(kh, [hx - R * 0.3, hy - R * 0.55, R * 0.6, R * 0.9]), `fill="${p.bg}"`);
    s += `<path d="${ridge(r, bandY - 16, 72, 6)}" fill="${p.shade}"/><path d="${ridge(r, bandY - 4, 44, 9)}" fill="${c.col(opt.band || 'bg2')}"/>`;
    s += rect([0, bandY, MW, MH - bandY], `fill="${c.col(opt.band || 'bg2')}"`);
    if (opt.pattern) {
      const pid = patternDef(c, opt.pattern, p.light, { scale: opt.patternScale || 0.5 });
      s += rect([0, bandY, MW, MH - bandY], `fill="url(#${pid})" opacity=".4"`);
    }
    s += rect([0, bandY - 5, MW, 5], `fill="${ink}"`);
    const aid = pickArt(c, opt.art);
    if (aid) s += artMarkup(c, aid, [hb[0], hb[1] + hb[3] * 0.3, hb[2], hb[3] * 0.7 + 4], { bottom: true, outline: { color: p.dark ? p.bg : p.ink, r: 5 } });
    if (opt.frame !== false) s += rect([118, 20, MW - 236, MH - 40], `fill="none" stroke="${ink}" stroke-width="5"`) + rect([130, 32, MW - 260, MH - 64], `fill="none" stroke="${ink}" stroke-width="2"`);
    return s;
  },
});

// ── iphone (v1, how-to posts) ───────────────────────────────────────────────────────────────────────────────────
// ── risograph (DreamWall "Dream print") ─────────────────────────────────────────────────────────────────────────
/**
 * A riso overprint: each ink is a flat brand colour printed with multiply, so two inks make a third where they meet.
 * Every ink after the first is shifted by a seeded misregistration (reg px, a touch of rotation) and loses a few
 * specks (ink dropout). inks: [{ color, draw: (color) => svg }]. The text is never printed through this (fringes on
 * glyph edges would fail the contrast gate); it stays one dark ink on the paper.
 */
function overprint(c, inks, { reg = 6, speckle = 0.035 } = {}) {
  return inks
    .map((ink, i) => {
      const a = c.r() * Math.PI * 2, d = i ? reg * (0.75 + c.r() * 0.5) : 0, rd = i ? (c.r() - 0.5) * 0.8 : 0, seed = 1 + Math.floor(c.r() * 90);
      const tf = i ? ` transform="translate(${n1(Math.cos(a) * d)} ${n1(Math.sin(a) * d)}) rotate(${r2(rd)} ${MW / 2} ${MH / 2})"` : '';
      let fid = '';
      if (speckle) {
        fid = c.id('rs');
        c.defs.push(`<filter id="${fid}" filterUnits="userSpaceOnUse" x="0" y="0" width="${MW}" height="${MH}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 ${r2(-9 * (1 - speckle * 4.2))}" result="m"/><feComposite in="SourceGraphic" in2="m" operator="out"/></filter>`);
      }
      return `<g style="mix-blend-mode:multiply"${fid ? ` filter="url(#${fid})"` : ''}><g${tf}>${ink.draw(ink.color)}</g></g>`;
    })
    .join('');
}
/** A filter that separates an image into one flat ink: its density follows 1 - (w . rgb), in `levels` flat steps. */
function inkSeparation(c, color, w, levels, bias = 1) {
  const id = c.id('is'), tv = Array.from({ length: levels }, (_, i) => r2(i / (levels - 1))).join(' ');
  c.defs.push(`<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${w.map((x) => -x).join(' ')} 0 ${bias}" result="d"/><feComponentTransfer in="d" result="t"><feFuncA type="discrete" tableValues="${tv}"/></feComponentTransfer><feFlood flood-color="${color}"/><feComposite in2="t" operator="in" result="ink"/><feComposite in="ink" in2="SourceAlpha" operator="in"/></filter>`);
  return id;
}
defStyle('risograph', {
  about:
    'Risograph overprint (DreamWall "Dream print"): flat brand inks printed with multiply on the light paper ground, violet where they meet, with a seeded misregistration between the inks, ink-dropout speckle, paper grain, a halftone halo and registration marks. The hero is brand art, unchanged, separated into the two inks by colour channel (ink 1 follows 1 - green, ink 2 follows 1 - red), with sparkles printed in one or both inks. The text stays one dark ink (never misregistered); the accent word sits on a tint of ink 1. Needs a light palette. Options: art ([art ids], required), inks ([2 colour keys], default magenta/cyan keys pop and cyan), sparkle (shape id), size (print size as a share of the hero box, 1; kept inside the safe box), reg (misregistration px, 6), levels (flat ink steps 2-4, 3), speckle (dropout 0-0.1, 0.035), halftone (false to drop the dot halo), marks (false to drop the registration marks).',
  grain: 7,
  paper: 4,
  check(site, e, err) {
    const o = e.options;
    if (!(o.art || []).some((id) => site.art[id])) err('options.art must list brand art');
    if (o.inks && (o.inks.length !== 2 || !o.inks.every((k) => isColorRef(site, k)))) err('options.inks must be two colour keys');
    if (o.sparkle && !site.shapes[o.sparkle]) err('options.sparkle must name a shape');
    if (o.levels != null && !(o.levels >= 2 && o.levels <= 4)) err('options.levels must be 2-4');
  },
  type: (c) => paperSpec(c, { accent: { color: c.p.ink, gradient: null, box: null, boxText: null, boxEdge: null, underline: null } }),
  draw(c, lay) {
    const { p, t, opt, r } = c;
    const inkKeys = opt.inks || ['pop', 'cyan'], [A, B] = inkKeys.map((k) => c.col(k));
    const text = pad(lay.inkAll, 30), keep = [text, markZone(c)];
    let s = bgFill(c, p.bg, p.bg);
    const hb = t.hero, [cx, cy] = mid(hb), side = Math.min(Math.min(hb[2], hb[3]) * (opt.size ?? 1), 2 * (cx - SAFE[0]), 2 * (SAFE[0] + SAFE[2] - cx));
    let box = [cx - side / 2, cy - side / 2, side, side];
    const ti = pad(lay.inkAll, 44, 20); // the print never runs under the text: it gives way on the text side
    if (overlaps(box, ti)) {
      const right = cx > ti[0] + ti[2] / 2, edge = right ? ti[0] + ti[2] : ti[0], s2 = right ? box[0] + box[2] - edge : edge - box[0];
      box = [right ? edge : box[0], cy - s2 / 2, s2, s2];
    }
    const deg = (r() - 0.5) * 5, aid = pickArt(c, opt.art);
    const levels = opt.levels ?? 3, fa = inkSeparation(c, A, [0.1, 0.85, 0.05], levels), fb = inkSeparation(c, B, [0.85, 0.1, 0.05], levels);
    const sp = opt.sparkle && c.site.shapes[opt.sparkle], sparks = [];
    for (let i = 0, tries = 0; i < 6 && tries < 60; tries++) {
      const z = 16 + r() * 24, x = box[0] - 70 + r() * (side + 140), y = box[1] - 40 + r() * (side + 80);
      if (!outOf([...keep, pad(box, 6)], x, y) || !outOf(keep, x - z, y - z) || !outOf(keep, x + z, y + z) || x - z < SAFE[0] - 40 || x + z > MW - SAFE[0] + 40) continue;
      sparks.push({ x, y, z, ink: i % 3 }); // 0 = both inks, 1 = ink 1, 2 = ink 2
      i++;
    }
    const spark = (k, col) => sparks.filter((q) => q.ink === 0 || q.ink === k).map((q) => (sp ? shapeAt(sp, shapeFit(sp, [q.x - q.z, q.y - q.z, 2 * q.z, 2 * q.z]), `fill="${col}"`) : sparkle(q.x, q.y, q.z, col))).join('');
    // the halftone halo: dots on a 45 degree grid that shrink away from the print, in ink 2, clear of the text and the mark
    const halo = (col) => {
      if (opt.halftone === false) return '';
      const R = side * 0.82, hx = cx - side * 0.1, hy = cy + side * 0.08, gap = 17, rmax = gap * 0.56;
      let d = '';
      for (let gy = -R; gy <= R; gy += gap / 2) {
        for (let gx = -R; gx <= R; gx += gap) {
          const x = hx + gx + (Math.round(gy / (gap / 2)) % 2 ? gap / 2 : 0), y = hy + gy, f = 1 - Math.hypot(x - hx, y - hy) / R;
          if (f <= 0.08 || !outOf(keep, x, y) || inBox(pad(box, -4), x, y) || x < SAFE[0] - 30 || x > MW - SAFE[0] + 30) continue;
          d += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(rmax * Math.pow(f, 0.7))}" fill="${col}"/>`;
        }
      }
      return d;
    };
    const cross = (col) => {
      if (opt.marks === false) return '';
      const L = 20, m = 16, g = pad(box, m);
      return [[g[0], g[1]], [g[0] + g[2], g[1]], [g[0], g[1] + g[3]], [g[0] + g[2], g[1] + g[3]]]
        .filter(([x, y]) => outOf(keep, x, y) && x > SAFE[0] - 40 && x < MW - SAFE[0] + 40 && y > 20 && y < MH - 20)
        .map(([x, y]) => `<path d="M${n1(x - L)} ${n1(y)}H${n1(x + L)}M${n1(x)} ${n1(y - L)}V${n1(y + L)}" stroke="${col}" stroke-width="2.5" fill="none"/>`)
        .join('');
    };
    const art = aid ? (f) => `<g filter="url(#${f})">${artMarkup(c, aid, box, { deg })}</g>` : () => '';
    s += overprint(
      c,
      [
        { color: A, draw: (col) => art(fa) + spark(1, col) + cross(col) },
        { color: B, draw: (col) => halo(col) + art(fb) + spark(2, col) + cross(col) },
      ],
      { reg: opt.reg ?? 6, speckle: opt.speckle ?? 0.035 },
    );
    if (lay.accentInk) s += `<g style="mix-blend-mode:multiply">${rect(pad(lay.accentInk, 14, 8), `rx="12" fill="${A}" opacity=".62"${rot(-1.2, ...mid(lay.accentInk))}`)}</g>`;
    return s;
  },
});

defStyle('iphone', {
  about: 'The real iPhone mockup, rendered by the site script with the v1 Chrome renderer; how-to posts only, at most 1 cover in 6.',
  external: true,
});
export const STYLE_NAMES = Object.keys(STYLES);

// ── composing and rendering ──────────────────────────────────────────────────────────────────────────────────────
function svgDoc(inner, defs, view = [0, 0, MW, MH], width = view[2]) {
  const height = Math.round((width * view[3]) / view[2]);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="${view.join(' ')}">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`;
}
function renderRaw(site, svg) {
  const { Resvg } = loadDeps();
  const img = new Resvg(svg, site.ropts).render();
  return { px: img.pixels, w: img.width, h: img.height };
}
/** Film grain from the seeded PRNG (2x2-pixel grains keep files small). Mutates opaque RGBA pixels. */
function addGrain(px, w, h, seed, sigma) {
  if (!sigma) return;
  const r = rng(seed);
  const gw = (w + 1) >> 1, gh = (h + 1) >> 1;
  const f = new Float32Array(gw * gh);
  for (let i = 0; i < f.length; i++) f[i] = (r() + r() + r() - 1.5) * 2 * sigma;
  for (let y = 0; y < h; y++) {
    const row = (y >> 1) * gw;
    for (let x = 0; x < w; x++) {
      const nz = f[row + (x >> 1)], q = (y * w + x) * 4;
      px[q] = clamp8(px[q] + nz);
      px[q + 1] = clamp8(px[q + 1] + nz);
      px[q + 2] = clamp8(px[q + 2] + nz);
    }
  }
}
/** Paper: soft low-frequency mottling (value noise on an 18 px grid at 1280, bilinear). Mutates opaque RGBA pixels. */
function addPaper(px, w, h, seed, amp) {
  if (!amp) return;
  const r = rng((seed ^ 0x9e3779b9) >>> 0);
  const cell = (18 * w) / MW, gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2;
  const g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) g[i] = (r() * 2 - 1) * amp;
  for (let y = 0; y < h; y++) {
    const fy = y / cell, iy = fy | 0, ty = fy - iy;
    for (let x = 0; x < w; x++) {
      const fx = x / cell, ix = fx | 0, tx = fx - ix;
      const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
      const nz = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty, q = (y * w + x) * 4;
      px[q] = clamp8(px[q] + nz);
      px[q + 1] = clamp8(px[q + 1] + nz);
      px[q + 2] = clamp8(px[q + 2] + nz);
    }
  }
}
async function encode(px, w, h, o) {
  const { sharp } = loadDeps();
  const s = sharp(px, { raw: { width: w, height: h, channels: 4 } }).removeAlpha();
  if (o.format === 'jpg' || o.format === 'jpeg') return s.jpeg({ quality: o.quality ?? 86, mozjpeg: true }).toBuffer();
  if (o.format === 'webp') return s.webp({ quality: o.quality ?? 80, effort: 5 }).toBuffer();
  if (o.format === 'avif') return s.avif({ quality: o.quality ?? 55, effort: 4 }).toBuffer();
  return s.png({ compressionLevel: 9 }).toBuffer();
}
async function webpKB(buf) {
  const { sharp } = loadDeps();
  return (await sharp(buf).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 72, effort: 4 }).toBuffer()).length / 1024;
}
/** 64-bit difference hash (hex) of an encoded image. */
export async function dhash(buf) {
  const { sharp } = loadDeps();
  const px = await sharp(buf).removeAlpha().greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer();
  const ch = px.length / 72;
  let bits = '';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += px[(y * 9 + x) * ch] > px[(y * 9 + x + 1) * ch] ? '1' : '0';
  return BigInt('0b' + bits).toString(16).padStart(16, '0');
}
export const hamming = (a, b) => {
  let x = BigInt('0x' + a) ^ BigInt('0x' + b), n = 0;
  while (x) {
    n += Number(x & 1n);
    x >>= 1n;
  }
  return n;
};
export async function meanLab(buf) {
  const { sharp } = loadDeps();
  const st = await sharp(buf).stats();
  return toLab(st.channels.slice(0, 3).map((c) => c.mean)).map((v) => Math.round(v * 10) / 10);
}

/** The cover context the styles draw with. */
function makeCtx(site, post, design, { markOff = false } = {}) {
  const ent = site.styleById[design.style];
  if (!ent || ent.external) throw new Error(`"${design.style}" is not a vector style of ${site.name}`);
  const st = STYLES[ent.engine];
  const p = site.palettes[design.palette], t = site.templates[design.template];
  if (!p || !t) throw new Error(`unknown palette "${design.palette}" or template "${design.template}"`);
  const objs = (design.objects || []).map((nm) => site.kit[nm]).filter(Boolean);
  const c = { site, post, ent, st, opt: ent.options || {}, p, t, d: design, r: rng(`${post.slug}|${design.style}|${design.template}|${design.palette}`), hook: parseHook(post.hook), pill: post.pill || null, ref: post.ref || null, hero: objs[0], props: objs.slice(1), defs: [], uid: 0, markOff };
  c.id = (nm) => `${nm}${++c.uid}`;
  c.kit = (o, mode, box, ko) => kitMarkup(c, o, mode, box, ko);
  c.col = (k) => colorOf(site, p, k);
  return c;
}
function kickerMarkup(c, lay) {
  const top = lay.top;
  if (!top) return '';
  if (top.kind === 'ref') return top.rule ? rect(top.rule, `rx="2" fill="${lay.spec.ruleColor || c.p.pop}"`) : '';
  const col = c.col(c.site.kicker.color);
  if (top.shape === 'rule') return top.rules.map((b) => rect(b, `rx="2" fill="${col}"`)).join('');
  return rect(top.box, `rx="${top.shape === 'tag' ? 8 : 28}" fill="${col}"`);
}
/** The accent word's box (with the 4 px edge) or hand-drawn underline, drawn under the text. */
function accentMarkup(c, lay, a) {
  if (!lay.accentInk) return '';
  let s = '';
  if (a.box) s += edgeCard(pad(lay.accentInk, 16, 10), a.box, a.boxEdge || a.box, { rx: 10, e: a.boxEdge ? 4 : 0, deg: -1.5 });
  if (a.underline) s += swash(lay, a.underline, Math.max(6, Math.round(lay.size * 0.075)));
  return s;
}
/** The real app icon in its fixed corner (clipped to the iOS rounded square when the PNG is full-bleed). */
function markMarkup(c) {
  const m = c.site.mark;
  if (!m || c.markOff || !m.uri) return '';
  const [x, y] = m.box, s = m.px;
  let clip = '';
  if (m.mask === 'ios') {
    const cid = c.id('mk');
    c.defs.push(`<clipPath id="${cid}"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${n1(s * m.radius)}"/></clipPath>`);
    clip = ` clip-path="url(#${cid})"`;
  }
  return `<g data-mark="1"><image x="${x}" y="${y}" width="${s}" height="${s}" xlink:href="${m.uri}"${clip}/></g>`;
}
/** Fallback after a contrast failure: a plate behind the text in the palette tone that suits it, in the brand depth. */
function plateMarkup(c, lay, spec) {
  const p = c.p, score = (f) => Math.min(contrast(spec.color, f), contrast(spec.accentColor, f));
  const fill = [p.bg3, p.bg, p.bg2, p.paper].sort((a, b) => score(b) - score(a))[0];
  const b = pad(lay.inkAll, 36, 28);
  if (c.site.depth === 'edge') return edgeCard(b, fill, p.ink, { rx: 22 });
  if (c.site.depth === 'gold-line') return rect(b, `rx="22" fill="${fill}" opacity=".95" stroke="${p.pop}" stroke-width="3"`);
  if (c.site.depth === 'paper-shadow') return rect(b, `rx="22" fill="${fill}" filter="url(#${shadowFilter(c, p.bg, { dy: 8, blur: 14, opacity: 0.4 })})"`);
  return rect(b, `rx="26" fill="${fill}" opacity=".94"`);
}

// ── QA gates ─────────────────────────────────────────────────────────────────────────────────────────────────────
const PAINT_ATTRS = 'fill|stroke|stop-color|flood-color|lighting-color|color';
/**
 * The brand gate: every paint in the SVG is a brand.json colour (#rrggbb or #rrggbbaa; opacity is free; url() paints
 * are checked through their stops), every font family is a brand.json family, and the mark is present. Masks and clip
 * paths are not paint and images (and the brand's own art placed inline, data-art="1") are the brand's own files, so they are skipped.
 */
export function brandGate(site, svg, { markOff = false } = {}) {
  const s = String(svg).replace(/<svg\b[^>]*data-art="1"[\s\S]*?<\/svg>/g, '').replace(/<image\b[^>]*>/g, '<image/>').replace(/<(mask|clipPath)\b[\s\S]*?<\/\1>/g, '');
  const colors = new Set(), fonts = new Set();
  const okPaint = (v) => {
    v = String(v).trim().toLowerCase();
    if (!v || v === 'none' || v === 'transparent' || v.startsWith('url(')) return true;
    if (/^#[0-9a-f]{6}$/.test(v)) return site.colorSet.has(v);
    if (/^#[0-9a-f]{8}$/.test(v)) return site.colorSet.has(v.slice(0, 7));
    return false;
  };
  const okFont = (f) => String(f).split(',').every((x) => site.families.has(x.trim().replace(/&quot;/g, '').replace(/^['"]|['"]$/g, '')));
  for (const [, k, v] of s.matchAll(new RegExp(`\\s(${PAINT_ATTRS})="([^"]*)"`, 'g'))) if (!okPaint(v)) colors.add(`${k}=${v}`);
  for (const [, f] of s.matchAll(/\sfont-family="([^"]*)"/g)) if (!okFont(f)) fonts.add(f);
  for (const [, style] of s.matchAll(/\sstyle="([^"]*)"/g)) {
    for (const decl of style.split(';')) {
      const i = decl.indexOf(':');
      if (i < 0) continue;
      const k = decl.slice(0, i).trim(), v = decl.slice(i + 1).trim();
      if (new RegExp(`^(${PAINT_ATTRS})$`).test(k) && !okPaint(v)) colors.add(`${k}:${v}`);
      if (k === 'font-family' && !okFont(v)) fonts.add(v);
    }
  }
  const mark = markOff || !site.mark || /\sdata-mark="1"/.test(s);
  return { ok: !colors.size && !fonts.size && mark, colors: [...colors], fonts: [...fonts], mark };
}
function gateContrast(lay, ta, fin, art) {
  const per = lay.segs.map(() => []);
  for (let i = 0, q = 0; i < ta.seg.length; i++, q += 4) {
    if (ta.alpha[i] !== 255) continue;
    per[ta.seg[i]].push(ratio(lumRgb(fin[q], fin[q + 1], fin[q + 2]), lumRgb(art[q], art[q + 1], art[q + 2])));
  }
  return lay.segs.map((sg, k) => {
    const v = Float64Array.from(per[k]).sort();
    return { seg: sg.label, px: v.length, p5: v.length ? r2(v[Math.floor((v.length - 1) * 0.05)]) : 0 };
  });
}
async function gateThumb(lay, ta, fin, art) {
  const { sharp } = loadDeps();
  const tw = GATES.thumbWidth, th = Math.round((MH * tw) / MW);
  const down = (buf, ch) => sharp(buf, { raw: { width: MW, height: MH, channels: ch } }).resize(tw, th, { fit: 'fill', kernel: 'lanczos3' }).raw().toBuffer();
  const [f, a] = await Promise.all([down(fin, 4), down(art, 4)]);
  const fc = f.length / (tw * th), ac = a.length / (tw * th);
  const lineOf = lay.segs.map((sg) => (sg.kind === 'hook' ? sg.line : -1));
  const out = [];
  for (const [li, line] of lay.lines.entries()) {
    const mask = Buffer.alloc(MW * MH);
    for (let i = 0; i < mask.length; i++) if (ta.seg[i] >= 0 && lineOf[ta.seg[i]] === li) mask[i] = ta.alpha[i];
    const mm = await down(mask, 1);
    const mc = mm.length / (tw * th); // sharp hands a one-channel image back as three channels
    const lf = [], lb = [];
    for (let i = 0; i < tw * th; i++) {
      if (mm[i * mc] < 170) continue;
      lf.push(lumRgb(f[i * fc], f[i * fc + 1], f[i * fc + 2]));
      lb.push(lumRgb(a[i * ac], a[i * ac + 1], a[i * ac + 2]));
    }
    const cap = r2((line.capPx * tw) / MW);
    if (lf.length < 8) {
      out.push({ line: li, ok: false, why: `glyph cores vanish (${lf.length} px)`, core: lf.length, cap });
      continue;
    }
    const med = (v) => v.sort((x, y) => x - y)[v.length >> 1];
    const cr = r2(ratio(med(lf), med(lb)));
    const ok = cr >= GATES.thumbContrast && cap >= GATES.thumbCap;
    out.push({ line: li, ok, why: ok ? '' : cr < GATES.thumbContrast ? `core contrast ${cr}:1` : `cap height ${cap} px`, contrast: cr, core: lf.length, cap });
  }
  return out;
}
async function runGates(site, c, { lay, ta, fin, art, svg }) {
  const fails = [], warns = [], m = {};
  const F = (code, msg) => fails.push({ code, msg });
  const t = c.t;
  m.hookPx = Math.round(lay.size);
  m.lines = lay.lines.length;
  if (lay.size < GATES.minHook) F('text', `hook ${m.hookPx} px (min ${GATES.minHook})`);
  if (lay.lines.length > GATES.maxLines) F('text', `${lay.lines.length} lines (max ${GATES.maxLines})`);
  const small = lay.segs.filter((sg) => sg.size * (sg.role.scale || 1) < GATES.minText);
  if (small.length) F('text', `text under ${GATES.minText} px: ${small.map((sg) => sg.label).join(', ')}`);
  m.contrast = gateContrast(lay, ta, fin, art);
  for (const x of m.contrast) if (x.p5 < GATES.contrast) F('contrast', `${x.seg}: ${x.p5}:1 (5th percentile, min ${GATES.contrast})`);
  m.thumb = await gateThumb(lay, ta, fin, art);
  for (const th of m.thumb) if (!th.ok) F('thumb', `line ${th.line + 1} at ${GATES.thumbWidth} px: ${th.why}`);
  const tb = ta.all;
  m.typeBox = tb;
  if (!tb || !inside(tb, SAFE)) F('safe', `text outside the safe box (${tb ? tb.join(',') : 'no text'})`);
  if (!inside(t.hero, t.bleed === 'bottom' ? [SAFE[0], SAFE[1], SAFE[2], MH - SAFE[1]] : SAFE)) F('safe', 'hero box outside the safe box');
  if (tb && (tb[0] < SQUARE_X[0] || tb[0] + tb[2] > SQUARE_X[1])) F('square', `text leaves the 1:1 crop (x ${tb[0]}-${tb[0] + tb[2]})`);
  if (t.square === 'both' && (t.hero[0] < SQUARE_X[0] || t.hero[0] + t.hero[2] > SQUARE_X[1])) F('square', 'hero box leaves the 1:1 crop');
  if (site.mark && !c.markOff) {
    if (!inside(site.mark.box, SAFE)) F('safe', 'mark outside the safe box');
    if (tb && overlaps(pad(tb, 4), site.mark.box)) F('mark', 'text touches the mark');
  }
  m.brand = brandGate(site, svg, { markOff: c.markOff });
  if (m.brand.colors.length) F('brand', `colours outside brand.json: ${m.brand.colors.slice(0, 6).join(', ')}`);
  if (m.brand.fonts.length) F('brand', `fonts outside brand.json: ${m.brand.fonts.join(', ')}`);
  if (!m.brand.mark) F('mark', 'the mark is missing');
  return { fails, warns, m };
}

/** Does the hook fit this design at 88 px or more in at most 3 lines? Cheap (measures, renders nothing). */
export function preflight(site, post, design) {
  const ent = site.styleById[design.style];
  if (!ent || ent.external) return { ok: true };
  try {
    const c = makeCtx(site, post, design);
    const lay = layoutText(site, c, c.st.type(c));
    if (!lay) return { ok: false, why: `the hook does not fit ${design.template}` };
    if (lay.size < GATES.minHook) return { ok: false, why: `hook ${Math.round(lay.size)} px in ${design.template} (min ${GATES.minHook})` };
    if (lay.lines.length > GATES.maxLines) return { ok: false, why: `${lay.lines.length} lines in ${design.template}` };
    return { ok: true, size: lay.size, lines: lay.lines.length };
  } catch (e) {
    return { ok: false, why: e.message };
  }
}

/** Render one design (style entry + template + palette + objects) for a post and run every gate. Writes nothing. */
export async function renderDesign(site, post, design, { history = [], peers = [], plate = false, markOff = false } = {}) {
  const c = makeCtx(site, post, design, { markOff });
  const spec = c.st.type(c);
  const lay = layoutText(site, c, spec);
  if (!lay) return { ok: false, design, fails: [{ code: 'text', msg: 'the hook does not fit' }], warns: [], score: 99 };
  addMarkSeg(site, c, lay);
  const ta = analyseType(renderRaw(site, svgDoc(typeMarkup(lay, true), '')).px, lay.segs);
  attachInk(lay, ta);
  const a = spec.accent || accentFor(site, c.p);
  if (a.gradient && lay.accentInk) {
    const gid = c.id('ag'), b = lay.accentInk, k = a.gradient.length;
    c.defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n1(b[0])}" y1="${n1(b[1])}" x2="${n1(b[0] + b[2])}" y2="${n1(b[1] + b[3] * 0.35)}">${a.gradient.map((col, i) => `<stop offset="${r2(k > 1 ? i / (k - 1) : 0)}" stop-color="${col}"/>`).join('')}</linearGradient>`);
    for (const sg of lay.segs) if (sg.kind === 'hook' && sg.accent) sg.fill = `url(#${gid})`;
  }
  let art = c.st.draw(c, lay);
  if (plate) art += plateMarkup(c, lay, spec);
  art += kickerMarkup(c, lay) + accentMarkup(c, lay, a) + markMarkup(c);
  const defs = c.defs.join(''), type = typeMarkup(lay, false);
  const svg = svgDoc(art + type, defs);
  const artImg = renderRaw(site, svgDoc(art, defs)), finImg = renderRaw(site, svg);
  const seed = hash32(`${post.slug}|grain`), grain = c.ent.grain, paper = c.ent.paper;
  for (const im of [artImg, finImg]) {
    addPaper(im.px, MW, MH, seed, paper);
    addGrain(im.px, MW, MH, seed, grain);
  }
  const g = await runGates(site, c, { lay, ta, fin: finImg.px, art: artImg.px, svg });
  let outputs, kb, gs;
  for (gs of [1, 0.55, 0.2]) {
    outputs = [];
    for (const o of site.outputs) {
      const img = renderRaw(site, svgDoc(art + type, defs, FRAMES[o.frame], o.width));
      addPaper(img.px, img.w, img.h, seed, paper);
      addGrain(img.px, img.w, img.h, seed, grain * gs);
      outputs.push({ frame: o.frame, format: o.format, width: img.w, height: img.h, buf: await encode(img.px, img.w, img.h, o) });
    }
    kb = await webpKB(outputs[0].buf);
    if (kb <= GATES.kbMax) break;
  }
  g.m.kb = n1(kb);
  g.m.grain = n1(grain * gs);
  if (kb > GATES.kbMax) g.fails.push({ code: 'weight', msg: `${n1(kb)} KB as a 1280 px webp (max ${GATES.kbMax})` });
  else if (kb < GATES.kbMin) g.warns.push(`${n1(kb)} KB as a 1280 px webp (under ${GATES.kbMin}: very flat)`);
  const dh = await dhash(outputs[0].buf), lab = await meanLab(outputs[0].buf);
  // uniqueness: the grid neighbours (the nearest dhashNear covers) need dhashMin bits, the rest of the window
  // dhashFar, peer-site covers in a similar colour dhashMin; under dhashHard is a duplicate and always fails
  const near = [];
  for (const [i, h] of history.slice(0, GATES.dhashWindow).entries()) if (h.dhash) near.push({ slug: h.slug, d: hamming(dh, h.dhash), min: i < GATES.dhashNear ? GATES.dhashMin : GATES.dhashFar });
  for (const pc of peers) if (pc.dhash && pc.lab && deltaE(pc.lab, lab) < GATES.peerDeltaE) near.push({ slug: `${pc.site || 'peer'}:${pc.slug}`, d: hamming(dh, pc.dhash), min: GATES.dhashMin });
  near.sort((x, y) => x.d - y.d);
  g.m.dhashMin = near.length ? near[0].d : 64;
  g.m.nearest = near[0]?.slug || null;
  const soft = near.filter((x) => x.d < x.min).sort((x, y) => x.d - x.min - (y.d - y.min))[0];
  if (near.length && near[0].d < GATES.dhashHard) g.fails.push({ code: 'dhash-hard', msg: `duplicate of ${near[0].slug} (${near[0].d} bits)` });
  else if (soft) g.fails.push({ code: 'dhash', msg: `too close to ${soft.slug} (${soft.d} bits, min ${soft.min})` });
  const ok = !g.fails.length;
  // a design that only misses the uniqueness gate ranks by how close it came, so the fallback keeps the nearest miss
  // Lower is better: any real failure outweighs a near miss on uniqueness, which can be kept as a last resort.
  const score = 10 * g.fails.filter((f) => f.code !== 'dhash').length + (soft && g.fails.some((f) => f.code === 'dhash') ? 1 + (soft.min - soft.d) / 100 : 0);
  return { ok, design, outputs, dhash: dh, lab, svg, qa: g, fails: g.fails, warns: g.warns, score, plate, markOff, retry: !ok && !plate && g.fails.some((f) => f.code === 'contrast' || f.code === 'thumb') ? 'plate' : null };
}

// ── picking: objects, then designs by the neighbour rule ───────────────────────────────────────────────────────
export function pickObjects(site, post, history = [], r = rng(`${post.slug}|objects`)) {
  const text = `${post.title || ''} ${[].concat(post.keywords || []).join(' ')} ${post.cluster || ''} ${String(post.hook || '').replace(/\*/g, '')} ${post.pill || ''}`.toLowerCase();
  const stem = (w) => w.replace(/(ies|es|s|ing|ed)$/, '');
  const words = text.split(/[^a-z0-9-]+/).filter((w) => w.length > 2 && !site.ignoreWords.has(w));
  const ws = new Set(words), stems = new Set(words.map(stem));
  const recent = new Set(history.slice(0, 3).map((h) => h.objects?.[0]).filter(Boolean));
  return Object.values(site.kit)
    .map((o) => {
      let score = 0;
      for (const tag of o.tags) if (ws.has(tag) || stems.has(stem(tag))) score += tag === o.name ? 3 : 2;
      if (recent.has(o.name)) score -= 2.5;
      return { name: o.name, score: score + r() * 0.9 };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.name);
}

/** How the neighbour rule relaxes, step by step, when no design passes (recorded in `relaxed`). */
const RELAX = [
  { pair: 8, pal: 3, run: 2, share: true },
  { pair: 8, pal: 2, run: 2, share: true },
  { pair: 4, pal: 1, run: 2, share: true },
  { pair: 2, pal: 0, run: 2, share: false },
  { pair: 0, pal: 0, run: 0, share: false }, // run 0: a one-style brand may repeat its style
];
const pairOf = (d) => `${d.template}|${d.objects?.[0] ?? ''}`;
/** Candidate designs for a post, best first: the neighbour rule (see the v2 notes), styles under their weight first, seeded. */
export function pickDesigns(site, post, history = [], { external = {}, from = 0 } = {}) {
  const r = rng(`${post.slug}|pick`);
  const H = history.slice(0, 30);
  const objects = post.objects?.length ? post.objects.filter((nm) => site.kit[nm]) : pickObjects(site, post, H);
  const howTo = post.howTo === true || site.howToRe.test(post.title || '');
  const count = (id, n) => H.slice(0, n).filter((h) => h.style === id).length;
  const usable = site.styles.filter((e) => {
    if (post.style) return e.id === post.style;
    if (e.weight <= 0) return false;
    if (e.external) return e.engine === 'iphone' && howTo && typeof external.iphone === 'function' && !H.slice(0, 5).some((h) => h.style === e.id);
    if (e.howToOnly && !howTo) return false;
    if (e.needs.includes('ref') && !post.ref) return false;
    return true;
  });
  // A style only some posts can take (how-to only, or needs a reference) goes first on such a post while it is under its weight.
  const share = (e) => (count(e.id, 30) / 30) * 100, narrow = (e) => e.howToOnly || e.needs.length > 0;
  const ordered = usable.map((e) => ({ e, first: narrow(e) && share(e) < e.weight ? 1 : 0, score: e.weight - share(e) + r() * 8 })).sort((a, b) => b.first - a.first || b.score - a.score).map((x) => x.e);
  const heroes = objects.length ? objects.slice(0, 3) : [null];
  for (const [li, lv] of RELAX.entries()) {
    if (li < from) continue;
    const pairs = new Set(H.slice(0, lv.pair).map(pairOf));
    const pals = new Set(H.slice(0, lv.pal).map((h) => h.palette));
    const groups = [];
    for (const e of ordered) {
      if (!post.style && lv.run > 0 && H.length >= lv.run && H.slice(0, lv.run).every((h) => h.style === e.id)) continue;
      if (!post.style && lv.share && ((count(e.id, 29) + 1) / 30) * 100 > e.weight + 10) continue;
      if (e.external) {
        groups.push({ e, list: [{ style: e.id, template: 'iphone', palette: 'iphone', objects }] });
        continue;
      }
      const list = [];
      for (const hero of STYLES[e.engine]?.noHero ? heroes.slice(0, 1) : heroes) {
        if (hero && e.avoid?.includes(hero)) continue;
        const objs = hero ? [hero, ...objects.filter((o) => o !== hero)] : objects;
        const byTemplate = [];
        for (const tn of shuffle(r, e.templates)) {
          if (post.template && tn !== post.template) continue;
          if (!post.template && pairs.has(`${tn}|${hero ?? ''}`)) continue;
          const pl = e.palettes.filter((pn) => (post.palette ? pn === post.palette : !pals.has(pn)));
          if (pl.length) byTemplate.push(shuffle(r, pl).map((pn) => ({ style: e.id, template: tn, palette: pn, objects: objs })));
        }
        // one palette of each layout first, then the next round: uniqueness depends mostly on the layout
        for (let i = 0; byTemplate.some((x) => x[i]); i++) for (const x of byTemplate) if (x[i]) list.push(x[i]);
      }
      if (list.length) groups.push({ e, list });
    }
    if (!groups.length) continue;
    const head = groups[0].list.splice(0, 6);
    const list = [...head];
    for (let i = 0; list.length < 40 && groups.some((gr) => gr.list[i]); i++) for (const gr of groups) if (gr.list[i] && list.length < 40) list.push(gr.list[i]);
    return { list, objects, howTo, level: li, relaxed: li ? [`neighbour rule relaxed to pair ${lv.pair} / palette ${lv.pal} / ${lv.run ? `run ${lv.run}` : 'no run limit'}${lv.share ? '' : ' / no share cap'}`] : [] };
  }
  return { list: [], objects, howTo, level: RELAX.length, relaxed: ['no design is possible (check the styles, templates and palettes in brand.json)'] };
}

/**
 * Make one cover: check the hook, pick designs by the neighbour rule, skip designs the hook cannot fit, render and
 * gate the rest until one passes.
 * post: { slug, title, hook, pill, ref?, keywords?, cluster?, howTo?, objects?, style?, template?, palette? }
 * history: the site's covers newest first [{ slug, style, template, palette, objects, dhash }]
 * external.iphone: async (post, design) => ({ buf }) renders the v1 iPhone cover (how-to posts), or omit it.
 * markOff: render without the corner mark (blind tests only; such covers are never published).
 * Returns { ok, design, outputs: [{ frame, format, width, height, buf }], dhash, lab, qa, fails, warns, relaxed, tried }.
 */
export async function makeCover(site, post, { history = [], peers = [], external = {}, maxTries = 16, markOff = false } = {}) {
  const hk = checkHook(post.hook, { title: post.title, pill: post.pill, banned: site.banned });
  if (!hk.ok) return { ok: false, stage: 'hook', fails: hk.errors.map((msg) => ({ code: 'hook', msg })), warns: [], tried: [] };
  const tried = [], seen = new Set();
  let best = null, tries = 0, pk = null;
  // When every design at a level of the neighbour rule fails a gate, the rule relaxes one step and the search goes on.
  for (let from = 0; tries < maxTries && from < RELAX.length; from = pk.level + 1) {
    pk = pickDesigns(site, post, history, { external, from });
    if (!pk.list.length) break;
    for (const d of pk.list) {
      if (tries >= maxTries) break;
      const key = `${d.style}|${d.template}|${d.palette}|${d.objects?.[0] ?? ''}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (site.styleById[d.style]?.external) {
        tries++;
        const ext = await external.iphone(post, d);
        if (ext?.buf) return { ok: true, external: true, design: d, outputs: [{ frame: site.outputs[0].frame, format: site.outputs[0].format, buf: ext.buf }], dhash: await dhash(ext.buf), lab: await meanLab(ext.buf), qa: { m: {}, fails: [], warns: [] }, fails: [], warns: ['iphone style: rendered by the v1 Chrome renderer, its own rules apply'], relaxed: pk.relaxed, tried, objects: pk.objects };
        tried.push({ design: d, fails: [{ code: 'external', msg: 'the iPhone renderer is unavailable for this post' }] });
        continue;
      }
      const pf = preflight(site, post, d);
      if (!pf.ok) {
        tried.push({ design: d, skipped: pf.why });
        continue;
      }
      tries++;
      let res = await renderDesign(site, post, d, { history, peers, markOff });
      if (res.retry === 'plate') {
        const again = await renderDesign(site, post, d, { history, peers, markOff, plate: true });
        if (again.score <= res.score) res = again;
      }
      tried.push({ design: d, plate: !!res.plate, fails: res.fails });
      if (res.ok) return { ...res, relaxed: pk.relaxed, tried, objects: pk.objects };
      if (!best || res.score < best.score) best = { ...res, relaxedAt: pk.relaxed };
    }
  }
  const objects = pk?.objects || [];
  if (best && best.fails.length && best.fails.every((f) => f.code === 'dhash')) return { ...best, ok: true, relaxed: [...best.relaxedAt, `dHash ${best.qa.m.dhashMin} bits from ${best.qa.m.nearest} (nearest miss of ${tried.length} designs)`], tried, objects };
  return { ...(best || { fails: [{ code: 'design', msg: tried.length ? 'every candidate design was skipped (the hook does not fit)' : 'no candidate design' }], warns: [] }), ok: false, relaxed: best?.relaxedAt || pk?.relaxed || [], tried, objects };
}

// ── sheets ───────────────────────────────────────────────────────────────────────────────────────────────────────
const trunc = (s, n) => (String(s).length > n ? `${String(s).slice(0, n - 1)}…` : String(s));
/**
 * Contact sheet of covers, plus the phone blog list (112 x 75 pt cards, shown at 2x) and a strip at true 1x size.
 * items: [{ buf, label, sub, title }] (buf = an encoded cover; title = the post title on the phone card). Sheet chrome
 * is neutral grey, not any site's brand. grid: false leaves only the phone cards (the 112 px review sheet).
 */
export async function contactSheet(site, items, { out, cols = 3, cell = 560, title = '', cards = true, grid = true } = {}) {
  const { sharp, Resvg } = loadDeps();
  const m0 = await sharp(items[0].buf).metadata();
  const cw = cell, ch = Math.round((cell * m0.height) / m0.width), gap = 26, lab = 60, head = title ? 96 : gap;
  const rows = grid ? Math.ceil(items.length / cols) : 0, W = cols * cw + (cols + 1) * gap;
  const gridH = head + rows * (ch + lab + gap);
  const cardW = Math.floor((W - 3 * gap) / 2), iw = 224, ih = 150, cardH = ih + 32, cardsTop = gridH + 76;
  const cardsH = cards ? Math.ceil(items.length / 2) * (cardH + 16) : 0;
  const stripTop = cardsTop + cardsH + 72, stripH = cards ? 75 + 40 : 0;
  const H = (cards ? stripTop + stripH : gridH) + gap;
  const fam = esc(site.roles.hook.family);
  let under = '', over = '';
  const comps = [];
  if (title) over += `<text x="${gap}" y="62" font-family="${fam}" font-weight="${site.roles.hook.weight}" font-size="32" fill="#f2f2f2">${esc(title)}</text>`;
  for (const [i, it] of (grid ? items : []).entries()) {
    const x = gap + (i % cols) * (cw + gap), y = head + Math.floor(i / cols) * (ch + lab + gap);
    comps.push({ input: await sharp(it.buf).resize(cw, ch, { fit: 'cover' }).toBuffer(), left: x, top: y });
    over += `<text x="${x}" y="${y + ch + 27}" font-family="${fam}" font-size="20" fill="#e8e8e8">${esc(trunc(it.label, 52))}</text><text x="${x}" y="${y + ch + 51}" font-family="${fam}" font-size="17" fill="#9a9a9a">${esc(trunc(it.sub || '', 60))}</text>`;
  }
  if (cards) {
    over += `<text x="${gap}" y="${cardsTop - 26}" font-family="${fam}" font-size="26" fill="#f2f2f2">Phone blog list: 112 x 75 pt cards, shown at 2x (an iPhone draws them at 3x)</text>`;
    for (const [i, it] of items.entries()) {
      const x = gap + (i % 2) * (cardW + gap), y = cardsTop + Math.floor(i / 2) * (cardH + 16);
      under += rect([x, y, cardW, cardH], 'rx="22" fill="#1c1c1e"');
      comps.push({ input: await sharp(it.buf).resize(iw, ih, { fit: 'cover' }).toBuffer(), left: x + 16, top: y + 16 });
      const words = String(it.title || it.sub || '').split(' ');
      const lines = [''];
      for (const w of words) {
        if ((lines[lines.length - 1] + ' ' + w).trim().length > 34 && lines.length < 3) lines.push(w);
        else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim();
      }
      lines.forEach((ln, k) => (over += `<text x="${x + iw + 40}" y="${y + 56 + k * 38}" font-family="${fam}" font-size="28" fill="#ffffff">${esc(trunc(ln, 40))}</text>`));
    }
    over += `<text x="${gap}" y="${stripTop - 22}" font-family="${fam}" font-size="26" fill="#f2f2f2">The same cards at true 1x (112 x 75 px)</text>`;
    for (const [i, it] of items.entries()) {
      const x = gap + i * (112 + 18);
      if (x + 112 > W) break;
      comps.push({ input: await sharp(it.buf).resize(112, 75, { fit: 'cover' }).toBuffer(), left: x, top: stripTop });
    }
  }
  const layer = (inner) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${inner}</svg>`, site.ropts).render().asPng();
  const img = sharp({ create: { width: W, height: H, channels: 3, background: '#111113' } }).composite([{ input: layer(under), left: 0, top: 0 }, ...comps, { input: layer(over), left: 0, top: 0 }]);
  const buf = await img.jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  if (out) writeFileSync(out, buf);
  return buf;
}

/** The kit in four treatments (flat on a dark and a light palette, line art, one colour at 48 px). */
export async function kitSheet(site, out) {
  const { sharp } = loadDeps();
  const pals = Object.values(site.palettes);
  const dark = pals.find((p) => p.dark) || pals[0], light = pals.find((p) => !p.dark) || pals[0];
  const names = Object.keys(site.kit), cell = 200, W = cell * 4, H = cell * names.length;
  let s = '';
  const ctx = (p) => ({ p });
  names.forEach((nm, i) => {
    const o = site.kit[nm], y = i * cell;
    s += rect([0, y, cell, cell], `fill="${dark.bg}"`) + kitMarkup(ctx(dark), o, 'flat', [20, y + 20, 160, 160]);
    s += rect([cell, y, cell, cell], `fill="${light.bg}"`) + kitMarkup(ctx(light), o, 'flat', [cell + 20, y + 20, 160, 160]);
    s += rect([cell * 2, y, cell, cell], `fill="${light.paper}"`) + kitMarkup(ctx(light), o, 'line', [cell * 2 + 20, y + 20, 160, 160], { line: light.ink, fill: light.paper, glow: light.pop });
    s += rect([cell * 3, y, cell, cell], `fill="${dark.bg2}"`) + kitMarkup(ctx(dark), o, 'mono', [cell * 3 + 76, y + 76, 48, 48], { color: dark.text });
    s += `<text x="8" y="${y + 24}" font-family="${esc(site.roles.label.family)}" font-size="18" fill="${dark.text}">${esc(nm)}</text>`;
  });
  const buf = await sharp(renderRaw(site, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${s}</svg>`).px, { raw: { width: W, height: H, channels: 4 } }).removeAlpha().jpeg({ quality: 86 }).toBuffer();
  if (out) writeFileSync(out, buf);
  return buf;
}

// ── self-tests ───────────────────────────────────────────────────────────────────────────────────────────────────
/** A post that every style entry of a site can draw (with a verse reference for ref styles). */
const samplePost = (site, extra = {}) => {
  const objects = ['dove', 'oil-lamp', 'arch-window', 'moon', 'star'].filter((nm) => site.kit[nm]);
  return { slug: 'sample', title: 'Bible Verses for Sleep That Fit on Your Lock Screen', hook: 'Verses for *anxious* nights', pill: 'Sleep', ref: 'Psalm 4:8', objects: objects.length ? objects.slice(0, 3) : Object.keys(site.kit).slice(0, 3), ...extra };
};
/** Pure tests always; with a brand folder also one cover per style entry through every gate, plus negative cases. */
export async function selfTest(siteDir, { log = console.log } = {}) {
  const T = [];
  const ok = (name, pass, info = '') => T.push({ name, pass: !!pass, info });
  ok('contrast black/white is 21', Math.abs(contrast('#000000', '#ffffff') - 21) < 0.01);
  ok('contrast #777 on white is 4.48', Math.abs(contrast('#777777', '#ffffff') - 4.48) < 0.02);
  ok('splits(4,2) = 3 and splits(5,3) = 6', splits(4, 2).length === 3 && splits(5, 3).length === 6);
  ok('hook ok', checkHook('Verses for *anxious* nights', { title: 'Bible Verses for Anxiety' }).ok);
  ok('hook without accent fails', !checkHook('Verses for anxious nights').ok);
  ok('hook with two accents fails', !checkHook('*Verses* for *anxious* nights').ok);
  ok('hook of 6 words fails', !checkHook('one two *three* four five six').ok);
  ok('hook of 1 word fails', !checkHook('*Peace*').ok);
  ok('hook repeating the title fails', !checkHook('Bible Verses for *Sleep*', { title: 'Bible Verses for Sleep That Fit on Your Lock Screen' }).ok);
  ok('price word fails ("free")', !checkHook('Verses for *free*').ok);
  ok('claim word fails ("best")', !checkHook('The *best* verses').ok);
  ok('money amount fails', !checkHook('Only *$4.99* now').ok);
  ok('banned word in the pill fails', !checkHook('Verses for *rest*', { pill: 'Premium' }).ok);
  ok('"Freedom" is not "free"', checkHook('*Freedom* in Christ').ok);
  ok('site extra banned word fails', !checkHook('Tap *download* today', { banned: ['download'] }).ok);
  ok('hamming', hamming('ffffffffffffffff', '0000000000000000') === 64 && hamming('00000000000000ff', '0000000000000000') === 8);
  // the brand gate on a synthetic brand
  const gs = { colorSet: new Set(['#0a0a0f', '#d97b3b']), families: new Set(['DM Sans']), mark: { box: [0, 0, 1, 1] } };
  const good = '<svg><defs><linearGradient id="g1"><stop offset="0" stop-color="#d97b3b"/><stop offset="1" stop-color="#0A0A0F" stop-opacity=".5"/></linearGradient><mask id="m1"><rect fill="#ffffff"/></mask><clipPath id="c1"><rect fill="#123456"/></clipPath></defs><rect fill="#0a0a0f"/><path stroke="#D97B3B" opacity=".4" fill="none"/><rect fill="#d97b3bcc"/><g data-mark="1"><image xlink:href="data:image/svg+xml;base64,AAAA" fill="#ff0000"/></g><text font-family="DM Sans" fill="url(#g1)">x</text></svg>';
  const bg = brandGate(gs, good);
  ok('brand gate passes brand colours, opacity, gradients, masks, clip paths and images', bg.ok, bg.ok ? '' : JSON.stringify(bg));
  ok('brand gate catches an off-brand fill', !brandGate(gs, good.replace('<rect fill="#0a0a0f"/>', '<rect fill="#00ff00"/>')).ok);
  ok('brand gate catches a named colour', !brandGate(gs, good.replace('<rect fill="#0a0a0f"/>', '<rect fill="black"/>')).ok);
  ok('brand gate catches an off-brand stop', !brandGate(gs, good.replace('stop-color="#d97b3b"', 'stop-color="#ffffff"')).ok);
  ok('brand gate catches a style="" colour', !brandGate(gs, good.replace('<rect fill="#0a0a0f"/>', '<rect style="fill:#abcdef"/>')).ok);
  ok('brand gate catches an off-brand font', !brandGate(gs, good.replace('font-family="DM Sans"', 'font-family="Arial"')).ok);
  ok('brand gate catches a missing mark (and allows it with markOff)', !brandGate(gs, good.replace('data-mark="1"', '')).ok && brandGate(gs, good.replace('data-mark="1"', ''), { markOff: true }).ok);
  // the neighbour rule on a synthetic brand
  const E = (id, engine, weight, templates, palettes, o = {}) => ({ id, engine, name: id, weight, templates, palettes, options: {}, needs: [], external: !!STYLES[engine].external, howToOnly: !!STYLES[engine].external, ...o });
  const mkFake = (styles) => ({ styles, styleById: Object.fromEntries(styles.map((e) => [e.id, e])), kit: Object.fromEntries(['x', 'y', 'z', 'w'].map((n) => [n, { name: n, tags: [n] }])), ignoreWords: new Set(), howToRe: /^how to\b/i });
  const fakeStyles = [E('main', 'duotone', 50, ['a', 'b', 'c'], ['p1', 'p2', 'p3', 'p4']), E('scene', 'flat-scene', 25, ['d', 'e'], ['p1', 'p2', 'p3', 'p5']), E('ref', 'type-only', 10, ['f', 'a'], ['p1', 'p2', 'p5', 'p4'], { needs: ['ref'] }), E('iphone', 'iphone', 15, [], [])];
  const fake = mkFake(fakeStyles);
  const ext = { iphone: async () => null };
  let hist = [];
  const broke = [];
  let relaxedN = 0;
  for (let i = 0; i < 60; i++) {
    const post = { slug: `post-${i}`, title: i % 5 === 4 ? `How to set verse ${i}` : `Post ${i}`, ref: i % 4 === 1 ? 'John 3:16' : undefined };
    const pk = pickDesigns(fake, post, hist, { external: ext });
    const d = pk.list[0];
    if (!d) {
      broke.push(`${i}: no design`);
      break;
    }
    if (pk.relaxed.length) relaxedN++;
    const e = fake.styleById[d.style];
    if (!e.external && hist.slice(0, 8).some((h) => !fake.styleById[h.style].external && pairOf(h) === pairOf(d))) broke.push(`${i}: pair ${pairOf(d)}`);
    if (!e.external && hist.slice(0, 3).some((h) => h.palette === d.palette)) broke.push(`${i}: palette ${d.palette}`);
    if (hist.length >= 2 && hist.slice(0, 2).every((h) => h.style === d.style)) broke.push(`${i}: 3 in a row`);
    if (e.external && (!/^how to/i.test(post.title) || hist.slice(0, 5).some((h) => h.style === 'iphone'))) broke.push(`${i}: iphone`);
    if (e.needs.includes('ref') && !post.ref) broke.push(`${i}: ref without a reference`);
    hist = [{ ...d, slug: post.slug }, ...hist];
    if (i >= 29) for (const s of fakeStyles) if ((hist.slice(0, 30).filter((h) => h.style === s.id).length / 30) * 100 > s.weight + 10) broke.push(`${i}: ${s.id} share`);
  }
  const shares = fakeStyles.map((s) => `${s.id} ${Math.round((hist.slice(0, 30).filter((h) => h.style === s.id).length / 30) * 100)}/${s.weight}`).join(', ');
  ok('neighbour rule holds over 60 covers (pair 8, palette 3, never 3 in a row, iphone how-to only and 1 in 6, ref styles only with a reference)', !broke.filter((b) => !b.endsWith('share')).length, broke.slice(0, 4).join('; ') || `${relaxedN} picks relaxed`);
  ok('style shares over the last 30 stay within 10 points above their weights', !broke.some((b) => b.endsWith('share')), shares);
  ok('iphone can be picked for a how-to post', pickDesigns(fake, { slug: 'how-to-x', title: 'How to set a verse' }, [], { external: ext }).list.some((d) => d.style === 'iphone'));
  ok('iphone never without the external renderer', !pickDesigns(fake, { slug: 'how-to-x', title: 'How to set a verse' }, []).list.some((d) => d.style === 'iphone'));
  const narrow = mkFake([E('only', 'duotone', 100, ['a'], ['p1', 'p2'])]);
  const nh = Array.from({ length: 10 }, (_, i) => ({ slug: `h${i}`, style: 'only', template: 'a', palette: i % 2 ? 'p1' : 'p2', objects: ['x'] }));
  const nr = pickDesigns(narrow, { slug: 'n', title: 'n', objects: ['x'] }, nh);
  ok('the rule relaxes instead of stalling (a one-style brand)', nr.list.length > 0 && nr.relaxed.length > 0, nr.relaxed.join('; '));
  ok('picks are seeded on the slug', JSON.stringify(pickDesigns(fake, { slug: 'same' }, hist).list.slice(0, 3)) === JSON.stringify(pickDesigns(fake, { slug: 'same' }, hist).list.slice(0, 3)));
  if (siteDir) {
    let site;
    try {
      site = loadBrand(siteDir);
      ok('brand data loads with no problems', true, site.warnings.join('; '));
    } catch (e) {
      ok('brand data loads with no problems', false, e.message);
    }
    if (site) {
      const post = samplePost(site, { slug: 'self-test-cover' });
      const made = [];
      for (const [i, e] of site.styles.filter((x) => !x.external).entries()) {
        for (const tn of e.templates) {
          const d = { style: e.id, template: tn, palette: e.palettes[(i + made.length) % e.palettes.length], objects: post.objects };
          const t0 = Date.now();
          let res = await renderDesign(site, post, d);
          if (res.retry === 'plate') res = await renderDesign(site, post, d, { plate: true });
          made.push(res);
          ok(`${e.id} / ${tn} passes every gate`, res.ok, `${d.palette} ${Date.now() - t0} ms, ${res.qa?.m?.kb} KB, hook ${res.qa?.m?.hookPx} px${res.plate ? ', with plate' : ''}${res.ok ? '' : ' | ' + res.fails.map((f) => f.msg).join('; ')}`);
        }
      }
      const hs = made.filter((x) => x.dhash).map((x) => x.dhash);
      let minPair = 64;
      for (let a = 0; a < hs.length; a++) for (let b = a + 1; b < hs.length; b++) minPair = Math.min(minPair, hamming(hs[a], hs[b]));
      ok('the sample covers differ from each other by dHash', minPair >= GATES.dhashHard, `closest pair ${minPair} bits`);
      const e0 = site.styles.find((x) => !x.external);
      const base = { style: e0.id, template: e0.templates[0], palette: e0.palettes[0], objects: post.objects };
      const pn = e0.palettes[0];
      site.palettes.__bad = { ...site.palettes[pn], name: '__bad', text: site.palettes[pn].bg, accent: site.palettes[pn].bg };
      const bad = await renderDesign(site, post, { ...base, palette: '__bad' });
      delete site.palettes.__bad;
      ok('the contrast gate catches text the colour of its background', bad.fails.some((f) => f.code === 'contrast'), bad.fails.map((f) => f.code).join(','));
      const long = await renderDesign(site, { ...post, hook: 'Unshakeable *encouragement* everlasting faithfulness forevermore' }, base);
      ok('the text gate catches a hook too long for its box', long.fails.some((f) => f.code === 'text'), long.fails.map((f) => f.msg).join('; '));
      ok('preflight skips that design before rendering', !preflight(site, { ...post, hook: 'Unshakeable *encouragement* everlasting faithfulness forevermore' }, base).ok);
      const same = made.find((x) => x.ok);
      if (same) {
        const dup = await renderDesign(site, post, same.design, { history: [{ slug: 'twin', dhash: same.dhash }] });
        ok('the uniqueness gate catches a duplicate', dup.fails.some((f) => f.code === 'dhash-hard'));
        const off = brandGate(site, same.svg.replace('</svg>', `<rect width="9" height="9" fill="#00ff01"/></svg>`));
        ok('the brand gate catches a colour that is not in brand.json', !off.ok && off.colors.length === 1, off.colors.join(', '));
        ok('every passing cover carries the mark', made.filter((x) => x.ok).every((x) => /data-mark="1"/.test(x.svg)));
        const blind = await renderDesign(site, post, same.design, { markOff: true });
        ok('a mark-off render (blind tests) has no mark and passes the brand gate', !/data-mark/.test(blind.svg) && blind.qa.m.brand.ok);
      }
      const mc = await makeCover(site, { ...post, slug: 'self-test-make' }, { history: [] });
      ok('makeCover returns a passing cover', mc.ok, mc.ok ? `${mc.design.style}/${mc.design.template}/${mc.design.palette}` : mc.fails.map((f) => f.msg).join('; '));
      const neg = await makeCover(site, { ...post, hook: 'The *best* verses' });
      ok('makeCover refuses a banned hook', !neg.ok && neg.stage === 'hook');
    }
  }
  const failed = T.filter((x) => !x.pass);
  for (const x of T) log(`${x.pass ? 'ok  ' : 'FAIL'} ${x.name}${x.info ? `  (${x.info})` : ''}`);
  log(`${T.length - failed.length}/${T.length} passed`);
  return failed.length;
}

// ── CLI ──────────────────────────────────────────────────────────────────────────────────────────────────────────
async function cli(argv) {
  const [cmd, dir, out] = argv;
  if (cmd === 'test') return selfTest(dir);
  if (!dir || !['check', 'kit', 'sample'].includes(cmd)) {
    console.log('usage: node scripts/cover-engine.mjs test|check|kit|sample <brandDir> [out.jpg]');
    return 1;
  }
  if (cmd === 'check') {
    const site = loadBrand(dir, { strict: false });
    site.errors.forEach((e) => console.log(`ERROR ${e}`));
    site.warnings.forEach((w) => console.log(`warn  ${w}`));
    console.log(`${site.name}: ${Object.keys(site.colors).length} colours, ${site.families.size} font families, ${Object.keys(site.kit).length} kit objects, ${Object.keys(site.palettes).length} palettes, ${Object.keys(site.templates).length} templates, ${site.styles.length} styles (${site.styles.map((e) => `${e.id} ${e.weight}`).join(', ')}); ${site.errors.length} errors`);
    return site.errors.length ? 1 : 0;
  }
  const site = loadBrand(dir);
  if (cmd === 'kit') {
    await kitSheet(site, out || 'kit-sheet.jpg');
    console.log(`kit sheet: ${out || 'kit-sheet.jpg'}`);
    return 0;
  }
  const post = samplePost(site);
  const items = [];
  for (const [i, e] of site.styles.filter((x) => !x.external).entries()) {
    const d = { style: e.id, template: e.templates[0], palette: e.palettes[i % e.palettes.length], objects: post.objects };
    let res = await renderDesign(site, post, d);
    if (res.retry === 'plate') res = await renderDesign(site, post, d, { plate: true });
    items.push({ buf: res.outputs[0].buf, label: `${e.id} · ${d.template} · ${d.palette}${res.ok ? '' : ' · FAILS'}`, sub: res.ok ? `${res.qa.m.kb} KB` : res.fails.map((f) => f.msg).join('; ') });
  }
  await contactSheet(site, items, { out: out || 'sample-sheet.jpg', title: `${site.title}: one cover per style`, cards: false });
  console.log(`sample sheet: ${out || 'sample-sheet.jpg'}`);
  return 0;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  cli(process.argv.slice(2)).then(
    (code) => process.exit(code || 0),
    (e) => {
      console.error(e?.message || e);
      process.exit(1);
    },
  );
}
