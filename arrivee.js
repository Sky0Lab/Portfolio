// L'ouverture : cinq lumières volent, se rejoignent, le signe naît d'elles. Puis il file vers le fond et on le suit dans le trou de ver.
const TAU = Math.PI * 2, borne = x => Math.min(1, Math.max(0, x)), doux = x => { x = borne(x); return x * x * (3 - 2 * x) }, sortie = x => 1 - (1 - borne(x)) ** 3, part = (t, a, b) => borne((t - a) / (b - a)), TONS = ['132,160,255', '150,146,255', '184,146,255', '146,192,255', '116,190,255'];
export const NAISSANCE = 2, PLONGE = 3.7, SORTIE = 5.5, FIN = 7.2;

export function creerArrivee(toile) {
  const c = toile.getContext('2d'), signe = new Image(); signe.src = 'images/signe-grand.png'; let L = 0, H = 0, D = 1;
  const taille = () => { D = Math.min(devicePixelRatio, 1.5); L = innerWidth; H = innerHeight; toile.width = L * D; toile.height = H * D }; taille(); addEventListener('resize', taille);
  const point = (ton, n) => { const s = document.createElement('canvas'); s.width = s.height = n; const g = s.getContext('2d'), d = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); [[0, 'rgba(255,255,255,1)'], [.1, `rgba(${ton},.85)`], [.35, `rgba(${ton},.2)`], [1, `rgba(${ton},0)`]].forEach(x => d.addColorStop(...x)); g.fillStyle = d; g.fillRect(0, 0, n, n); return s }, halos = TONS.map(t => point(t, 128));
  // Vol d'une lumière : une boucle en profondeur qui se resserre jusqu'au centre
  const vol = (t, i) => { const u = t * (2.5 + .3 * Math.sin(i * 2.1)) + i * 1.9, s = i % 2 ? 1 : -1, r = sortie(part(t, .15, 1)) * (1 - doux(part(t, 1.15, NAISSANCE)) ** .9), tilt = .7 + .4 * Math.sin(t + i * 2.2), a = Math.cos(u * s) * r, b = Math.sin(u * s) * r * Math.cos(tilt), p = i * 1.3 + t * .5, z = Math.sin(u * s) * r * Math.sin(tilt), k = 1 / (1 - z * .42); return [(a * Math.cos(p) - b * Math.sin(p)) * Math.min(L * .4, H * .62) * k, (a * Math.sin(p) + b * Math.cos(p)) * H * .36 * k, z] };
  const image = (s, x, y, n, a) => { if (a <= .003) return; c.globalAlpha = Math.min(1, a); c.drawImage(s, x - n / 2, y - n / 2, n, n) };
  return {
    dessiner(t) {
      c.setTransform(D, 0, 0, D, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, L, H); if (t > PLONGE + 1) return; c.globalCompositeOperation = 'lighter';
      const x = L / 2, y = H * .46, n = Math.min(230, Math.max(150, Math.min(L, H) * .26));
      // Les lumières et leur ruban
      if (t < NAISSANCE + .1) TONS.forEach((ton, i) => { const vu = doux(part(t, .1, .5)) * (1 - part(t, NAISSANCE - .05, NAISSANCE + .1)); let [px, py] = vol(t, i); const [hx, hy, hz] = [px, py, vol(t, i)[2]]; c.lineCap = 'butt';
        for (let k = 1; k < 30; k++) { const s = t - k * .024; if (s < .1) break; const [qx, qy] = vol(s, i), f = 1 - k / 30; c.globalAlpha = 1; c.strokeStyle = `rgba(${ton},${vu * f * f * .85})`; c.lineWidth = 4.6 * f + .3; c.beginPath(); c.moveTo(x + px, y + py); c.lineTo(x + qx, y + qy); c.stroke(); px = qx; py = qy } image(halos[i], x + hx, y + hy, 62 * (1 + hz * .4), vu) });
      // L'étoile au centre grossit, puis éclate
      const coeur = doux(part(t, .9, NAISSANCE)) * (1 - part(t, NAISSANCE, NAISSANCE + .45)); image(halos[0], x, y, 70 + coeur * 210, coeur); if (coeur > 0) { const l = 420 * coeur; c.globalAlpha = coeur * .5; c.drawImage(halos[0], x - l, y - 4, l * 2, 8) }
      const o = part(t, NAISSANCE, NAISSANCE + 1.5); if (o > 0 && o < 1) { c.globalAlpha = (1 - o) ** 2 * .2; c.strokeStyle = 'rgb(170,190,255)'; c.lineWidth = 44 * (1 - o) + 1; c.beginPath(); c.arc(x, y, sortie(o) * L * .55 + n * .3, 0, TAU); c.stroke() }
      // Le signe : net, jamais délavé ; puis il file vers le fond
      const p = part(t, NAISSANCE - .05, NAISSANCE + .75), va = part(t, PLONGE, PLONGE + .75) ** 2.2, vis = sortie(p) * (1 - part(t, PLONGE + .5, PLONGE + .75));
      if (vis > 0 && signe.complete) { const g = n * (.6 + .4 * sortie(p)) * (1 + .05 * Math.sin(p * Math.PI)) / (1 + va * 24); image(halos[1], x, y, g * 2.7, vis * .3); c.globalCompositeOperation = 'source-over'; image(signe, x, y, g, vis); c.globalCompositeOperation = 'lighter'; image(signe, x, y, g, vis * .75 * (1 - part(t, NAISSANCE, NAISSANCE + .8))) }
      // Le nom : le zéro reste éteint, puis il s'allume
      const m = 'SKY0LAB', a0 = part(t, NAISSANCE + .35, NAISSANCE + 1.1), fini = 1 - part(t, PLONGE - .1, PLONGE + .25); if (a0 > 0 && fini > 0) { const f = Math.min(24, Math.max(17, L * .017)), e = f * (1.05 - .3 * sortie(a0)); c.font = `500 ${f}px SG,sans-serif`; c.textAlign = 'center'; c.globalCompositeOperation = 'source-over'; const y2 = y + n / 2 + 58;
        [...m].forEach((l, i) => { const lx = x + (i - 3) * (f * .62 + e), v = sortie(part(t, NAISSANCE + .35 + Math.abs(i - 3) * .06, NAISSANCE + 1.1 + Math.abs(i - 3) * .06)) * fini, z = i === 3 ? doux(part(t, NAISSANCE + 1, NAISSANCE + 1.3)) : 1; c.fillStyle = '#eef3ff'; c.globalAlpha = v * (i === 3 ? .12 + .88 * z : .92); c.fillText(l, lx, y2); if (i === 3 && z > 0) { c.globalCompositeOperation = 'lighter'; image(halos[3], lx, y2 - f * .35, f * (3.2 + 3 * Math.sin(z * Math.PI)), v * z * .55); c.globalCompositeOperation = 'source-over' } }) }
      c.globalAlpha = 1;
    },
  };
}
