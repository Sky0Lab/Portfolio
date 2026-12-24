import { creerEspace } from './espace.js';
import { creerArrivee, PLONGE, SORTIE, FIN } from './arrivee.js';
import { traduire, MOTS, langue, choisir } from './textes.js';
import { terminal } from './terminal.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let coupe = false; try { coupe = localStorage.getItem('calme') === '1' } catch { /* sans stockage */ }
const calme = coupe, corps = document.body, page = document.documentElement, tete = $('#tete'), voile = $('#voile'), toile = $('#arrivee');
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), doux = x => x * x * (3 - 2 * x), mele = (a, b, t) => a + (b - a) * t;

/* ---- Le voyage : une composition par chapitre. Astres : x, y, rayon, en hauteurs d'écran depuis le centre. ---- */
const cou = (a, b) => ({ r1: a[0], g1: a[1], b1: a[2], r2: b[0], g2: b[1], b2: b[2] }), sol = (sx, sy, sz) => ({ sx, sy, sz }), astres = (t, l, g, m) => ({ tx: t[0], ty: t[1], tr: t[2], lx: l[0], ly: l[1], lr: l[2], gx: g[0], gy: g[1], gr: g[2], mx: m[0], my: m[1], mr: m[2], ax: 0, ay: 1.5, ar: .1 });
const base = { haut: .16, tour: .4, loin: 1200, penche: 0, x: 0, y: 0, lumiere: 1, spin: 2.3 }, BLEU = cou([.13, .42, 1], [.38, .17, .95]);
const large = [
  { ...base, ...BLEU, ...sol(-.62, .5, .5), ...astres([.6, -.26, .66], [.02, .37, .022], [1.7, .5, .12], [2.4, 0, .1]) },
  { ...base, ...cou([.16, .4, 1], [.45, .2, .9]), ...sol(-.6, .5, .62), tour: .9, haut: .3, spin: 2.9, ...astres([-.98, .62, .2], [.4, 0, .105], [1.5, .3, .1], [1.9, 0, .1]) },
  { ...base, ...cou([.42, .28, 1], [.66, .16, .78]), ...sol(-.55, .5, .66), tour: 1.5, haut: .2, spin: 3.2, ...astres([-1.5, .7, .1], [.5, 0, .1], [1.9, .1, .12], [-.5, 0, .1]) },
  { ...base, ...cou([.05, .6, .85], [.2, .25, .7]), ...sol(-.72, .42, .42), tour: 2.2, haut: .12, spin: 3.5, ...astres([-1.4, .5, .05], [.12, .36, .02], [.5, -.02, .235], [1.5, -.2, .2]) },
  { ...base, ...cou([1, .3, .3], [.6, .1, .35]), ...sol(.72, .4, .5), tour: 2.9, haut: .25, spin: 3.8, ...astres([-1.5, .5, .05], [-.05, .38, .018], [-1.6, .3, .1], [-.62, -.1, .43]) },
  { ...base, ...cou([.12, .7, .55], [.1, .3, .6]), ...sol(-.45, .85, .12), tour: 3.5, haut: .2, spin: 4.4, ...astres([-.63, .31, .042], [.15, -1.32, 1.0], [1.7, .5, .08], [-1.7, .3, .2]) },
  { ...base, ...cou([1, .5, .16], [.75, .14, .3]), ...sol(-.5, .5, .6), tour: 4.6, haut: .075, loin: 19, penche: .12, y: -.24, lumiere: .92, ...astres([.72, .33, .03], [.4, -1.9, .8], [1.8, .5, .05], [-1.8, .3, .1]) },
];
const PETIT = [astres([.05, .5, .3], [-.17, .22, .012], [.6, .4, .05], [.8, 0, .05]), astres([-.3, .5, .07], [0, .2, .06], [.6, .3, .05], [.8, 0, .05]), astres([-.6, .6, .06], [0, -.2, .05], [.7, .3, .05], [0, .2, .05]), astres([-.6, .5, .04], [-.17, .39, .012], [.03, .24, .1], [.7, 0, .1]), astres([-.6, .5, .04], [.17, .4, .012], [-.6, .3, .05], [-.05, .27, .15]), astres([.16, .4, .022], [.05, -1.02, .62], [.7, .5, .05], [-.7, .3, .1]), astres([.16, .39, .016], [.1, -1.5, .5], [.7, .5, .05], [-.7, .3, .1])];
const haut = large.map((v, i) => ({ ...v, ...PETIT[i], x: 0, y: i === 6 ? -.16 : 0, loin: i === 6 ? 24 : 1200 }));
// Un projet ouvert : on s'approche de son monde, les autres s'écartent
const PROCHE = { large: [{ mx: -.45, my: -.02, mr: .3, ax: 1.7, lx: 2.1 }, { ax: -.45, ay: -.02, ar: .27, mx: -1.9, lx: 1.8 }, { lx: -.45, ly: -.02, lr: .3, ax: -1.7, mx: -2.1 }], haut: [{ mx: 0, my: .36, mr: .085, ax: .9, lx: .9 }, { ax: 0, ay: .355, ar: .075, mx: -.9, lx: .9 }, { lx: 0, ly: .36, lr: .085, ax: -.9, mx: -.9 }] };
const ORIGINE = large.map(v => ({ ...v })); let serre = 0; const sections = $$('main > section'), ronds = $$('.rond'); let reperes = [], vues = large, foyer = -1, dernier = 0, approche = 0;
const mesurer = () => {
  vues = innerWidth < 900 && innerHeight > 480 ? haut : large; const h = innerHeight, fin = page.scrollHeight - h; serre = vues === large ? Math.max(0, 1.7 - innerWidth / h) : 0; for (const i of [0, 3, 4]) for (const k of ['tx', 'gx', 'mx']) large[i][k] = ORIGINE[i][k] * (1 + serre * .6); reperes = sections.map((s, i) => [i ? Math.min(s.offsetTop, fin) : 0, borne(s.offsetTop + s.offsetHeight - h, i ? Math.min(s.offsetTop, fin) : 0, fin)]);
  ronds.forEach((e, i) => { let y = 0, x = 0, o = e; while (o && o !== sections[2]) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent } const k = 'mal'[i]; vues[2][k + 'x'] = (x + e.offsetWidth / 2 - innerWidth / 2) / h; vues[2][k + 'y'] = (h / 2 - y - e.offsetHeight / 2) / h; vues[2][k + 'r'] = e.offsetWidth / 2 / h * (i === 1 ? .74 : 1) });
};
const RAYONS = ['tr', 'lr', 'gr', 'mr', 'ar'];
const viser = y => {
  let i = 0; while (i < reperes.length - 2 && y >= reperes[i + 1][0]) i++; const a = vues[i], b = vues[i + 1], t = doux(borne((y - reperes[i][1]) / Math.max(1, reperes[i + 1][0] - reperes[i][1]))), v = {}, s = Math.sin(Math.PI * t); for (const k in a) v[k] = mele(a[k], b[k], t);
  v.loin = a.loin * (b.loin / a.loin) ** t; for (const k of RAYONS) v[k] *= 1 + s * .3; v.penche += s * (i % 2 ? -.16 : .16); v.lumiere *= 1 - s * .12; return v;
};

/* ---- Moteur ---- */
const nuit = creerEspace($('#espace'), { calme }); if (!nuit) page.classList.add('sans-3d'); const vivant = nuit && !calme; if (nuit) page.classList.add('vif'); if (vivant) page.classList.add('anime'); const tactile = !matchMedia('(pointer:fine)').matches;
const ouverture = vivant ? creerArrivee(toile) : null; mesurer(); addEventListener('resize', mesurer, { passive: true }); new ResizeObserver(mesurer).observe($('main')); document.fonts?.ready.then(mesurer);
let vue = null, souris = [0, 0], oeil = [0, 0], chute = 0, tombe = false, entree = !vivant, debut = 0, depart = 0, sale = true, avant = 0, file = 0;
addEventListener('pointermove', e => { souris = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5] }, { passive: true });
addEventListener('scroll', () => { sale = true; tete.classList.toggle('dense', scrollY > 40) }, { passive: true });
function image(t) {
  requestAnimationFrame(image); if (!nuit || document.hidden) return; sale = false;
  const dt = Math.min(.05, (t - avant) / 1000); avant = t; debut ||= t - depart * 1000; voler(dt);
  const but = viser(scrollY); approche += ((foyer >= 0 ? 1 : 0) - approche) * (calme ? 1 : 1 - Math.exp(-dt * 4)); if (approche > .001) { const p = PROCHE[vues === large ? 'large' : 'haut'][dernier]; for (const k in p) but[k] = mele(but[k], p[k], doux(borne(approche))) }
  if (!vue) vue = { ...but }; const k = calme ? 1 : 1 - Math.exp(-dt * 7); for (const n in but) vue[n] += (but[n] - vue[n]) * k;
  oeil = oeil.map((x, i) => x + (souris[i] - x) * Math.min(1, dt * 2.4)); const v = { ...vue }; v.tour += oeil[0] * .12 + (calme ? 0 : t / 90000); v.haut += oeil[1] * .06; v.ox = oeil[0] * 1.5; v.oy = oeil[1] * 1.1;
  file += (borne(Math.abs(elan) / innerHeight / 2.4) - file) * Math.min(1, dt * 9); v.file = calme ? 0 : Math.max(file, tombe ? chute : 0);
  for (const c of 'tlgma') { const p = .02 + v[c + 'r'] * .06; v[c + 'x'] -= oeil[0] * p; v[c + 'y'] += oeil[1] * p }
  if (!entree) {
    let s = (t - debut) / 1000; if (s > SORTIE - .35 && s < SORTIE && !nuit.pret()) { debut = t - (SORTIE - .35) * 1000; s = SORTIE - .35 } ouverture.dessiner(depart > 2.5 && s < 9 && depart >= PLONGE ? 99 : s); if (s < SORTIE) { Object.assign(v, BLEU, { lumiere: 1, ver: s < PLONGE ? .02 : .04 + .96 * (s - PLONGE) / (SORTIE - PLONGE) }); voile.style.opacity = borne((s - SORTIE + .16) / .16) }
    else { const b = 1 - (1 - borne((s - SORTIE) / (FIN - SORTIE))) ** 3; v.tx = mele(0, v.tx, b); v.ty = mele(0, v.ty, b); v.tr = mele(.05, v.tr, b); v.spin -= (1 - b) * 1.2; v.penche += (1 - b) * .7; v.file = (1 - b) * .8; voile.style.opacity = (1 - borne((s - SORTIE) / .7)) ** 2; if (s > SORTIE + .85) ouvrir(); if (s >= FIN) { entree = true; voile.style.opacity = 0; voile.style.background = '#000' } }
  }
  if (tombe) { chute = Math.min(1, chute + dt / 1.6); const c = chute ** 3; v.loin = mele(v.loin, 1.6, c); v.y = mele(v.y, 0, c); v.penche += c * 2.4; for (const a of RAYONS) v[a] *= 1 - chute; voile.style.opacity = doux(borne((chute - .66) / .34)); if (chute >= 1) renaitre() }
  if (nuit.dessiner(v, t) === false) { if (!entree) { entree = true; voile.style.opacity = 0; ouvrir() } page.classList.remove('anime') } graviter(v, t, dt);
}
let ouvert = false;
function ouvrir() { corps.classList.remove('arrive'); if (ouvert) return; ouvert = true; toile.classList.add('parti'); setTimeout(() => toile.remove(), 600); mesurer(); reveler() }
function renaitre() { tombe = false; chute = 0; corps.classList.remove('chute'); corps.classList.add('arrive'); arreter(); elan = 0; scrollTo({ top: 0, behavior: 'instant' }); vue = null; entree = false; debut = 0; depart = PLONGE + .35; voile.style.background = '#cfe2ff'; voile.style.opacity = 0; $('.marque').focus({ preventScroll: true }) }
function tomber() { if (tombe || !entree) return; if (calme && nuit) { sauter(0); return } if (!vivant || page.classList.contains('sans-3d')) { scrollTo({ top: 0 }); return } tombe = true; corps.classList.add('chute') }

/* ---- Le vol : un cran de molette = l'étape suivante. Ressort sans rebond, comme sur l'accueil de SkyAI. ---- */
let avantY = 0, vol = null, position = null, elan = 0, dernierCran = 0; const arreter = () => { vol = null; position = null };
const arrets = () => reperes.flatMap(([a, b]) => { const l = [a], h = innerHeight; for (let y = a + h * .82; y < b - h * .12; y += h * .82) l.push(y); if (b > a + h * .12) l.push(b); return l });
// Mouvement réduit : pas de vol, un fondu. Écran tactile : le navigateur s'arrête lui-même sur chaque page.
let fondu = false; const sauter = y => { if (fondu) return; fondu = true; corps.classList.add('fondu'); setTimeout(() => { scrollTo({ top: y, behavior: 'instant' }); vue = null; requestAnimationFrame(() => { corps.classList.remove('fondu'); fondu = false }) }, 190) };
const viserArret = y => { const f = borne(y, 0, page.scrollHeight - innerHeight); if (calme) sauter(f); else if (tactile) scrollTo({ top: f, behavior: 'smooth' }); else vol = f };
const occupe = () => fondu || (vol !== null && Math.abs(vol - scrollY) > innerHeight * .05);
const etape = sens => { const y = vol ?? scrollY, l = arrets(), n = sens > 0 ? l.find(a => a > y + 6) : l.findLast(a => a < y - 6); if (n === undefined) { if (sens > 0) tomber(); return } viserArret(n) };
function voler(dt) {
  const vu = scrollY, allure = dt > 0 ? (vu - avantY) / dt : 0; avantY = vu; if (vol === null) { elan += ((tactile ? borne(allure, -6000, 6000) : 0) - elan) * Math.min(1, dt * 7); return } const D = 4.6, y = position ?? scrollY; elan += (-D * D * (y - vol) - 2 * D * elan) * dt; position = y + elan * dt;
  if (Math.abs(vol - position) < .6 && Math.abs(elan) < 12) { scrollTo({ top: vol, behavior: 'instant' }); arreter(); elan = 0 } else scrollTo({ top: position, behavior: 'instant' });
}
if (nuit) {
  if (matchMedia('(pointer:fine)').matches) addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaY) < 4 || page.classList.contains('sans-3d')) return; const z = e.target.closest?.('.sortie,dialog'); if (z && (e.deltaY > 0 ? z.scrollTop + z.clientHeight < z.scrollHeight - 2 : z.scrollTop > 0)) return;
    e.preventDefault(); if (tombe || !ouvert || foyer >= 0) return; const t = performance.now(); if (t - dernierCran < 90) { dernierCran = t; return } dernierCran = t; if (!occupe()) etape(Math.sign(e.deltaY));
  }, { passive: false });
  addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || foyer >= 0 || e.target.closest('input,[role=log],[role=tab]')) return; const n = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (n && !tombe) { e.preventDefault(); if (!occupe()) etape(n) } });
  for (const n of ['touchstart', 'pointerdown']) addEventListener(n, arreter, { passive: true });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), c = a && $(a.hash), i = sections.indexOf(c); if (i < 0 || a.classList.contains('saut')) return; e.preventDefault(); history.replaceState(null, '', a.hash); viserArret(reperes[i][0]); const h = c.querySelector('h1,h2'); h.tabIndex = -1; h.focus({ preventScroll: true }) });
}
let doigt = 0; const enBas = () => scrollY + innerHeight >= page.scrollHeight - 3; $('#tomber').addEventListener('click', tomber);
addEventListener('touchstart', e => { doigt = enBas() && foyer < 0 ? e.touches[0].clientY : 0 }, { passive: true }); addEventListener('touchend', e => { if (doigt && doigt - e.changedTouches[0].clientY > 110) tomber(); doigt = 0 }, { passive: true });

/* ---- La stack : des mots en gravité autour de la lune. On s'approche, ils s'écartent ; on en choisit un, il se pose. ---- */
const mots = $('.mots'), legende = $('.legende'); let choisi = -1, angle = 0, vitesse = 1; const M = MOTS.map(([nom, genre], i) => { const b = document.createElement('button'); b.textContent = nom; b.dataset.g = genre; b.type = 'button'; mots.append(b); b.addEventListener('pointerenter', () => poserMot(i)); b.addEventListener('focus', () => poserMot(i)); b.addEventListener('click', () => poserMot(i)); return { b, x: 0, y: 0, vx: 0, vy: 0, l: 0, h: 0 } });
mots.addEventListener('pointerleave', () => poserMot(-1)); for (const m of M) m.b.addEventListener('pointerleave', () => poserMot(-1));
function poserMot(i) { choisi = i; M.forEach((m, n) => m.b.classList.toggle('la', n === i)); const T = $('#mots-textes').dataset; legende.textContent = i < 0 ? T.vide : `${MOTS[i][0]}. ${MOTS[i][1] ? T.projets : T.cours}` }
let objets = null, corpsMot = 30; if (nuit && !page.classList.contains('sans-3d')) import('./objets.js').then(m => { objets = m.creerObjets($('#objets'), MOTS); if (objets) { mots.classList.add('en3d'); mesurerMots() } }).catch(() => 0);
function mesurerMots() { corpsMot = parseFloat(getComputedStyle(M[0].b).fontSize) * .8; M.forEach((m, i) => { if (objets) { m.l = objets.largeur(i) * corpsMot * .8 + 16; m.b.style.width = m.l + 'px' } else m.l = m.b.offsetWidth; m.h = m.b.offsetHeight }) } addEventListener('resize', () => setTimeout(mesurerMots, 60));
const pres = i => { const H = innerHeight, [a, b] = reperes[i], e = scrollY < a ? (scrollY - a) / H : scrollY > b ? (scrollY - b) / H : 0; return { o: ouvert && !tombe && foyer < 0 ? borne(1 - Math.abs(e) * 1.7) : 0, e } };
function placer(v, t) {
  if (!objets) return; const H = innerHeight, p = vues === haut, A0 = pres(0), A3 = pres(3), A4 = pres(4), inc = { rx: oeil[1] * .5, ry: oeil[0] * .8 }, m = M.map((q, i) => ({ x: q.px ?? 0, y: q.py ?? 0, z: 0, e: 1, a: 0, rx: 0, ry: 0, la: choisi === i, ...q.pose })), o1 = m.length && mots.style.visibility !== 'hidden' ? motsO : 0;
  objets.dessiner(t / 1000, { terre: [v.tx * H, v.ty * H, v.tr * H], lune: [v.lx * H, v.ly * H, v.lr * H], mots: { o: o1, l: m }, sky: { x: (p ? .0 : .235) * H + oeil[0] * -26, y: (p ? .1 : .2) * H + oeil[1] * 18 + A0.e * H * .9, e: (p ? .06 : .098) * H, o: A0.o, ...inc }, baie: { x: (p ? -.13 : .13 + serre * .75) * H + oeil[0] * -30, y: (p ? .31 : -.33) * H + A3.e * H * .9, e: (p ? .038 : .062) * H, o: A3.o }, verrou: { x: (p ? .14 : -.1 - serre * .75) * H + oeil[0] * -34, y: (p ? .2 : .2) * H + A4.e * H * .9, e: (p ? .045 : .07) * H, o: A4.o } });
}
let motsO = 0;
function graviter(v, t, dt) { graviterMots(v, t, dt); placer(v, t) }
function graviterMots(v, t, dt) {
  if (!nuit || page.classList.contains('sans-3d')) return; const H = innerHeight, [a, b] = reperes[1], loin = Math.max(a - scrollY, scrollY - b, 0) / H, o = ouvert && !tombe ? borne(1 - loin * 1.9) : 0; motsO = foyer >= 0 ? 0 : o; mots.style.visibility = o > .01 ? 'visible' : 'hidden'; mots.style.pointerEvents = o > .8 ? 'auto' : 'none'; if (o <= .01) return;
  vitesse += ((choisi < 0 ? 1 : 0) - vitesse) * Math.min(1, dt * 5); angle += dt * (calme ? .06 : .16) * vitesse; const petit = vues === haut, cx = innerWidth / 2 + v.lx * H, cy = H / 2 - v.ly * H, rx = petit ? Math.min(innerWidth * .37, H * .22) : H * .4, ry = petit ? H * .135 : H * .3, px = (souris[0] + .5) * innerWidth, py = (souris[1] + .5) * H, ecart = 1 + (1 - o) * 1.8;
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const a = M[i], b = M[j]; if (a.px === undefined || b.px === undefined) continue; const dx = b.px - a.px, dy = b.py - a.py, lx = (a.l + b.l) / 2 + 6 - Math.abs(dx), ly = (a.h + b.h) / 2 * .92 - Math.abs(dy); if (lx > 0 && ly > 0) { const f = Math.min(ly, 30) * 46 * dt * (dy < 0 ? -1 : 1); a.vy -= f; b.vy += f } }
  M.forEach((m, i) => {
    if (!m.l) mesurerMots(); const q = i / M.length * Math.PI * 2 + angle, z = Math.sin(q), k = 1 / (1 - z * .3), bx = Math.cos(q) * rx * k, by = (z * .30 + ((i * 2) % 5 - 2) * .29) * ry * k, dx = bx + m.x + cx - px, dy = by + m.y + cy - py, d = Math.hypot(dx, dy) || 1, f = petit || choisi === i ? 0 : borne(1 - d / 190) ** 2 * 900;
    m.vx += (dx / d * f - m.x * 26 - m.vx * 6) * dt; m.vy += (dy / d * f - m.y * 26 - m.vy * 6) * dt; m.x += m.vx * dt; m.y += m.vy * dt; const large2 = m.l / 2 * k * 1.12 + 26 - (1 - o) * innerWidth, x = borne(bx * ecart + m.x, large2 - cx, innerWidth - cx - large2), y = by * ecart + m.y; m.px = x; m.py = y; const derriere = z < 0 && Math.hypot(x, y) < v.lr * H + m.l * .3; m.pose = { x: cx + x - innerWidth / 2, y: H / 2 - cy - y, z: z * v.lr * H * 1.5, e: corpsMot * k * (choisi === i ? 1.14 : 1), a: .5 + .5 * borne((z + 1) / 1.4), rx: -m.vy * .002 + z * .12 + oeil[1] * .3, ry: choisi === i ? 0 : -Math.cos(q) * .62 + m.vx * .003 + oeil[0] * .4 };
    m.b.style.transform = `translate3d(${(cx + x - m.l / 2).toFixed(1)}px,${(cy + y - m.h / 2).toFixed(1)}px,0) perspective(700px) rotateY(${(-Math.cos(q) * 34 + m.vx * .12).toFixed(1)}deg) rotateX(${(m.vy * -.1 + z * 6).toFixed(1)}deg) scale(${(k * (choisi === i ? 1.14 : 1)).toFixed(3)})`;
    m.b.style.opacity = (o * (choisi === i ? 1 : derriere ? .05 : .42 + .58 * borne((z + 1) / 1.5))).toFixed(3); m.b.style.zIndex = Math.round(z * 10) + 10;
  });
}

/* ---- Projets : trois mondes, on s'approche de celui qu'on choisit ---- */
const fiches = $$('dialog'), portes = $$('.monde');
function ouvrirProjet(i) { arreter(); fiches.forEach((d, n) => n !== i && d.open && d.close('suite')); foyer = dernier = i; sale = true; corps.classList.add('detail'); fiches[i].showModal(); fiches[i].scrollTop = 0; if (calme) approche = 1 }
portes.forEach((b, i) => b.addEventListener('click', () => { if (reperes[2] && Math.abs(scrollY - reperes[2][0]) > innerHeight * .2 && vivant && !tactile) viserArret(reperes[2][0]); ouvrirProjet(i) }));
fiches.forEach((d, i) => { d.addEventListener('close', () => { if (d.returnValue === 'suite') { d.returnValue = ''; return } foyer = -1; sale = true; corps.classList.remove('detail'); portes[i].focus({ preventScroll: true }) }); $('.fermer', d).addEventListener('click', () => d.close('')); $('.suivant', d).addEventListener('click', () => ouvrirProjet((i + 1) % fiches.length)); d.addEventListener('click', e => { if (e.target === d && e.clientX < d.getBoundingClientRect().left) d.close('') }) });

/* ---- Apparitions, menu, ordinateur ---- */
function reveler() {
  const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); o.unobserve(e.target) } }), { rootMargin: '0px' }); $$('.r').forEach(e => { e.style.setProperty('--i', [...e.parentElement.children].indexOf(e) % 6); o.observe(e) });
  const m = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) $$('nav a').forEach(a => a.classList.toggle('ici', a.hash === '#' + e.target.id)) }), { rootMargin: '-45% 0px -45% 0px' }); sections.forEach(s => m.observe(s));
}
if (vivant && innerWidth > 899) addEventListener('pointermove', e => { const c = $('.corps').style; c.setProperty('--ry', -13 + (e.clientX / innerWidth - .5) * 13 + 'deg'); c.setProperty('--rx', 5 - (e.clientY / innerHeight - .5) * 7 + 'deg') }, { passive: true });

/* ---- Langues ---- */
const poser = l => { choisir(l); traduire(document); $$('.langues button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l)); poserMot(-1); mesurer(); sale = true };
$$('.langues button').forEach(b => b.addEventListener('click', () => poser(b.dataset.l))); if (coupe) $('#animer').dataset.t = 'h.on'; poser(langue()); terminal($('#ecran'), langue);
// Clavier du portable : cinq rangées, largeurs réelles
$('.clavier').innerHTML = [Array(14).fill(1), [1.4, ...Array(12).fill(1), 1.3], [1.7, ...Array(11).fill(1), 2], [2.2, ...Array(10).fill(1), 2.5], [1.3, 1, 1, 1.2, 5.6, 1.2, 1, 1, 1, 1]].map(r => `<p>${r.map(l => `<i style="flex:${l}"></i>`).join('')}</p>`).join('');

/* ---- Couper ou remettre les animations ---- */
$('#animer').addEventListener('click', () => { try { if (coupe) localStorage.removeItem('calme'); else localStorage.setItem('calme', '1') } catch { /* idem */ } location.replace(location.pathname) });

/* ---- Départ. Un lien direct (#projets…) saute l'arrivée ; au retour dans la même visite, elle est courte ; un geste suffit pour la passer. ---- */
if (!vivant || (location.hash.length > 1 && $(location.hash))) { entree = true; ouvrir() } else {
  corps.classList.add('arrive'); voile.style.background = '#cfe2ff'; 
  const passer = () => { if (!ouvert && debut && performance.now() - debut < SORTIE * 1000 - 500) debut = performance.now() - (SORTIE - .4) * 1000 }; setTimeout(() => { for (const n of ['wheel', 'keydown', 'pointerdown', 'touchmove']) addEventListener(n, passer, { passive: true }) }, 400);
}
requestAnimationFrame(image); if (new URLSearchParams(location.search).has('mesure')) window.mesure = () => nuit?.etat();
