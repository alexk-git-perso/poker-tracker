// Carte 1080×1350 dessinée sur un canvas, puis partage natif (WhatsApp, Messages…) ou téléchargement.
import { summary, cumulative, profitOf } from './stats.js';
import { eur, fmtD, num, pct } from './format.js';
import { t, tn, ord, lang } from './i18n.js';
import { fmtDur } from './duree.js';
const tr = t; // « t » sert aussi de variable locale (tournoi)
const placeTxt = s => s.joueurs ? tr('{p} sur {n}', { p: ord(s.place), n: s.joueurs }) : ord(s.place);
import { theme, initials, loadImage } from './profile.js';
import { isCard, handName, drawCard } from './cards.js';

// style : 'detail' (infos complètes), 'poster' (grande photo, résultat en très grand) ou 'album' (photos de la session)
export async function card(kind, payload, P = {}, style = 'detail', pics = []) {
  const th = theme(P), photo = await loadImage(P.photo), name = (P.name || '').trim();
  try { await Promise.all(['800 120px Rubik', '700 40px Rubik', '500 34px Inter'].map(f => document.fonts.load(f))); } catch (e) { /* polices système */ }
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(320, 0, 80, 540, 500, 1300);
  g.addColorStop(0, th.felt2); g.addColorStop(1, th.felt);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(230,195,106,.5)'; x.lineWidth = 6; x.beginPath(); x.roundRect(40, 40, W - 80, H - 80, 40); x.stroke();
  const chip = (cx, cy, r, col) => {
    x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = r * .18; x.setLineDash([r * .42, r * .36]);
    x.beginPath(); x.arc(cx, cy, r * .82, 0, 7); x.stroke(); x.setLineDash([]);
    x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(cx, cy, r * .5, 0, 7); x.fill();
    x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r * .4, 0, 7); x.fill();
  };
  const T = (t, px, py, f, col, al) => { x.font = f; x.fillStyle = col; x.textAlign = al || 'left'; x.fillText(t, px, py); };
  const fit = (t, f0, max, w) => { let z = max; do { x.font = f0.replace('SZ', z); } while (x.measureText(t).width > w && (z -= 4) > 40); return f0.replace('SZ', z); };
  const rowsAt = (rows, y0, gap, big) => rows.forEach((r, i) => {
    const yy = y0 + i * gap;
    x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(100, yy + (big ? 36 : 28), 880, 2);
    T(r[0], 100, yy, big ? '500 44px Inter' : '500 36px Inter', '#cfe3d7'); T(r[1], 980, yy, big ? '700 60px Rubik' : '700 42px Rubik', '#f3efe4', 'right');
  });

  if (style === 'album') {
    const imgs = (await Promise.all(pics.slice(0, 5).map(b => createImageBitmap(b).catch(() => null)))).filter(Boolean);
    if (!imgs.length || kind !== 'one') return null;
    album(x, payload, imgs, { th, photo, name, chip, T, fit }); return new Promise(ok => c.toBlob(ok, 'image/png'));
  }
  if (style === 'poster') { poster(x, kind, payload, { th, photo, name, chip, T, fit }); return new Promise(ok => c.toBlob(ok, 'image/png')); }
  if (photo) {
    // Photo du joueur en médaillon, cerclée de laiton
    x.save(); x.beginPath(); x.arc(860, 230, 126, 0, 7); x.clip(); x.drawImage(photo, 734, 104, 252, 252); x.restore();
    x.strokeStyle = '#e6c36a'; x.lineWidth = 8; x.beginPath(); x.arc(860, 230, 130, 0, 7); x.stroke();
    chip(975, 340, 40, th.accent);
  } else if (initials(name)) {
    chip(860, 230, 126, th.accent);
    x.fillStyle = th.accent; x.beginPath(); x.arc(860, 230, 126 * .64, 0, 7); x.fill();
    x.font = '800 84px Rubik, sans-serif'; x.fillStyle = '#fdfbf6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(initials(name), 860, 236); x.textBaseline = 'alphabetic';
  } else { chip(930, 180, 70, th.accent); chip(860, 250, 46, '#1f3a8a'); }
  if (kind === 'one') {
    const s = payload, p = profitOf(s), t = s.type === 'tournoi';
    T(t ? tr('Tournoi') : tr('Cash game'), 100, 170, '600 38px Inter', '#e6c36a');
    const title = s.lieu || t('Session de poker');
    T(title, 100, 240, fit(title, '700 SZpx Rubik', 64, 580), '#f3efe4');
    T((s.jeu ? s.jeu + ' · ' : '') + fmtD(s.date), 100, 300, '500 34px Inter', '#cfe3d7');
    if (s.duree) T(dur(s), 100, 350, '500 30px Inter', 'rgba(207,227,215,.75)');
    const hand = (s.hand || []).filter(isCard);
    const big = eur(p, true); T(big, 100, hand.length ? 590 : 620, fit(big, '800 SZpx Rubik', hand.length ? 180 : 200, 880), p >= 0 ? '#e6c36a' : '#ff8a8f');
    if (hand.length) {
      hand.forEach((c, i) => drawCard(x, c, 100 + i * 100, 640, 88));
      const hn = handName(hand), hx = 100 + hand.length * 100 + 14;
      if (hn) { T(tr('Meilleure main'), hx, 690, '500 28px Inter', '#cfe3d7'); T(hn, hx, 735, fit(hn, '700 SZpx Rubik', 38, 980 - hx), '#f3efe4'); }
    }
    const rows = [[tr('Buy-in'), eur(s.buyin)], [tr('Cash-out'), eur(s.cashout)]];
    if (s.recaves) rows.push([tr('Recaves'), String(s.recaves)]);
    if (t && s.place) rows.push([tr('Place'), placeTxt(s)]);
    rowsAt(rows, hand.length ? 850 : 800, hand.length ? 105 : 125, true);
  } else {
    const { list: L, label } = payload, k = summary(L), sub2 = payload.kindLabel;
    const head = name ? tr('Bilan de {name}', { name }) + (sub2 ? ' · ' + sub2 : '') : label;
    T(head, 100, 170, fit(head, '600 SZpx Inter', 38, 600), '#e6c36a');
    if (L.length) T(fmtD(L[0].date) + ' → ' + fmtD(L[L.length - 1].date), 100, 230, fit(fmtD(L[0].date) + ' → ' + fmtD(L[L.length - 1].date), '500 SZpx Inter', 34, 600), '#cfe3d7');
    const big = eur(k.profit, true); T(big, 100, 520, fit(big, '800 SZpx Rubik', 190, 880), k.profit >= 0 ? '#e6c36a' : '#ff8a8f');
    const v = cumulative(L).map(q => q.v);
    if (v.length) {
      const lo = Math.min(0, ...v), hi = Math.max(0, ...v), sp = hi - lo || 1;
      const X = i => 100 + 880 * i / (v.length - 1 || 1), Y = q => 600 + 260 * (hi - q) / sp;
      x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(100, Y(0)); x.lineTo(980, Y(0)); x.stroke();
      const path = () => { x.beginPath(); x.moveTo(X(0), Y(0)); v.forEach((q, i) => { if (i) { x.lineTo(X(i), Y(v[i - 1])); x.lineTo(X(i), Y(q)); } }); };
      path(); x.lineTo(X(v.length - 1), Y(0)); x.closePath(); x.fillStyle = 'rgba(230,195,106,.3)'; x.fill();
      path(); x.strokeStyle = '#e6c36a'; x.lineWidth = 7; x.lineJoin = 'round'; x.stroke();
    }
    rowsAt([[tr('Sessions'), String(k.n)], [tr('Bénéfice horaire'), k.hourly == null ? '—' : eur(k.hourly, true) + '/h'], [tr('Sessions gagnantes'), k.win == null ? '—' : pct(k.win)]], 960, 90);
  }
  if (name && kind === 'one') T(name, 100, H - 80, fit(name, '700 SZpx Rubik', 40, 880), 'rgba(243,239,228,.8)');
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}

export const canShareFiles = blob => {
  try { return !!navigator.canShare?.({ files: [new File([blob], 'x.png', { type: 'image/png' })] }); } catch (e) { return false; }
};

// 'shared' | 'cancelled' | 'downloaded'
export async function shareImage(blob, name) {
  if (canShareFiles(blob)) {
    try { await navigator.share({ files: [new File([blob], name, { type: 'image/png' })] }); return 'shared'; }
    catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
  }
  download(blob, name);
  return 'downloaded';
}

export function download(blob, name) {
  const a = document.createElement('a'), u = URL.createObjectURL(blob);
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}

function poster(x, kind, payload, { th, photo, name, chip, T, fit }) {
  const hand = kind === 'one' ? (payload.hand || []).filter(isCard) : [], hd = hand.length > 0;
  const cx = 540, cy = hd ? 250 : 290, r = hd ? 160 : 185;
  if (photo) {
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.drawImage(photo, cx - r, cy - r, 2 * r, 2 * r); x.restore();
    x.strokeStyle = '#e6c36a'; x.lineWidth = 10; x.beginPath(); x.arc(cx, cy, r + 6, 0, 7); x.stroke();
    chip(cx + 150, cy + 150, 52, th.accent);
  } else if (initials(name)) {
    chip(cx, cy, r, th.accent);
    x.fillStyle = th.accent; x.beginPath(); x.arc(cx, cy, r * .64, 0, 7); x.fill();
    x.font = '800 140px Rubik, sans-serif'; x.fillStyle = '#fdfbf6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(initials(name), cx, cy + 8); x.textBaseline = 'alphabetic';
  } else { chip(cx - 60, cy, 150, th.accent); chip(cx + 120, cy + 70, 100, '#1f3a8a'); }
  let sub, big, cols, foot = '', date = '', small = '';
  if (kind === 'one') {
    const s = payload, p = profitOf(s), t = s.type === 'tournoi';
    sub = [t ? tr('Tournoi') : tr('Cash game'), s.lieu, s.jeu].filter(Boolean).join(' · ');
    date = fmtD(s.date); small = s.duree ? dur(s) : '';
    big = [eur(p, true), p];
    cols = [[tr('Buy-in'), eur(s.buyin)], [tr('Cash-out'), eur(s.cashout)]];
    foot = t && s.place ? placeTxt(s) : '';
  } else {
    const { list: L, label } = payload, k = summary(L);
    sub = payload.kindLabel || tr('Bilan');
    date = L.length ? fmtD(L[0].date) + ' → ' + fmtD(L[L.length - 1].date) : '';
    big = [eur(k.profit, true), k.profit];
    cols = [[tr('Sessions'), String(k.n)], [tr('Bénéfice horaire'), k.hourly == null ? '—' : eur(k.hourly, true) + '/h']];
  }
  let y = hd ? 490 : 580;
  if (name) { T(name, cx, y, fit(name, '800 SZpx Rubik', 72, 880), '#f3efe4', 'center'); y += 60; }
  T(sub, cx, y, fit(sub, '500 SZpx Inter', 36, 900), '#cfe3d7', 'center');
  if (date) T(date, cx, y + 50, '500 34px Inter', '#cfe3d7', 'center');
  if (small) T(small, cx, y + 94, '500 28px Inter', 'rgba(207,227,215,.75)', 'center');
  T(big[0], cx, hd ? 830 : 960, fit(big[0], '800 SZpx Rubik', hd ? 210 : 260, 920), big[1] >= 0 ? '#e6c36a' : '#ff8a8f', 'center');
  if (hd) {
    const w = 84, gap = 14, x0 = cx - (hand.length * w + (hand.length - 1) * gap) / 2;
    hand.forEach((c, i) => drawCard(x, c, x0 + i * (w + gap), 872, w));
    const hn = handName(hand); if (hn) T(hn, cx, 1040, fit(hn, '600 SZpx Inter', 34, 900), '#f3efe4', 'center');
  }
  const dy = hd ? 45 : 0;
  x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(540, 1030 + dy, 2, hd ? 130 : 150);
  cols.forEach((c, i) => { const px = i ? 790 : 290; T(c[0], px, 1070 + dy, '500 38px Inter', '#cfe3d7', 'center'); T(c[1], px, 1150 + dy - (hd ? 10 : 0), fit(c[1], '700 SZpx Rubik', 68, 440), '#f3efe4', 'center'); });
  if (foot) T(foot, cx, hd ? 1268 : 1250, fit(foot, '500 SZpx Inter', 34, 900), '#cfe3d7', 'center');
}

// Mosaïque des photos de la session en haut, résumé en bas.
function album(x, s, imgs, { th, photo, name, chip, T, fit }) {
  const X0 = 70, Y0 = 70, W = 940, H = 800, g = 14, n = imgs.length;
  const half = (W - g) / 2, third = (W - 2 * g) / 3, hh = (H - g) / 2;
  const R = n === 1 ? [[X0, Y0, W, H]]
    : n === 2 ? [[X0, Y0, half, H], [X0 + half + g, Y0, half, H]]
    : n === 3 ? [[X0, Y0, W * .6, H], [X0 + W * .6 + g, Y0, W * .4 - g, hh], [X0 + W * .6 + g, Y0 + hh + g, W * .4 - g, hh]]
    : n === 4 ? [[X0, Y0, half, hh], [X0 + half + g, Y0, half, hh], [X0, Y0 + hh + g, half, hh], [X0 + half + g, Y0 + hh + g, half, hh]]
    : [[X0, Y0, half, hh], [X0 + half + g, Y0, half, hh], [X0, Y0 + hh + g, third, hh], [X0 + third + g, Y0 + hh + g, third, hh], [X0 + 2 * (third + g), Y0 + hh + g, third, hh]];
  imgs.forEach((im, i) => {
    const [rx, ry, rw, rh] = R[i], k = Math.max(rw / im.width, rh / im.height), sw = rw / k, sh = rh / k;
    x.save(); x.beginPath(); x.roundRect(rx, ry, rw, rh, 22); x.clip();
    x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, rx, ry, rw, rh); x.restore();
  });
  const p = profitOf(s), t = s.type === 'tournoi', ay = 985;
  // Joueur : photo, initiales ou jeton
  if (photo) {
    x.save(); x.beginPath(); x.arc(140, ay, 62, 0, 7); x.clip(); x.drawImage(photo, 78, ay - 62, 124, 124); x.restore();
    x.strokeStyle = '#e6c36a'; x.lineWidth = 6; x.beginPath(); x.arc(140, ay, 65, 0, 7); x.stroke();
  } else if (initials(name)) {
    chip(140, ay, 64, th.accent); x.fillStyle = th.accent; x.beginPath(); x.arc(140, ay, 41, 0, 7); x.fill();
    x.font = '800 44px Rubik, sans-serif'; x.fillStyle = '#fdfbf6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(initials(name), 140, ay + 3); x.textBaseline = 'alphabetic';
  } else chip(140, ay, 64, th.accent);
  const fitS = (txt, f0, max, w) => { let z = max; do { x.font = f0.replace('SZ', z); } while (x.measureText(txt).width > w && (z -= 2) > 18); return f0.replace('SZ', z); };
  const sub = [t ? tr('Tournoi') : tr('Cash game'), s.lieu, s.jeu].filter(Boolean).join(' · ');
  const when = [fmtD(s.date), s.duree ? dur(s) : '', t && s.place ? placeTxt(s) : ''].filter(Boolean).join(' · ');
  if (name) {
    T(name, 230, ay - 22, fitS(name, '700 SZpx Rubik', 50, 780), '#f3efe4');
    T(sub, 230, ay + 22, fitS(sub, '500 SZpx Inter', 32, 780), '#cfe3d7');
    T(when, 230, ay + 62, fitS(when, '500 SZpx Inter', 28, 780), 'rgba(207,227,215,.75)');
  } else {
    T(sub, 230, ay - 2, fitS(sub, '600 SZpx Inter', 38, 780), '#f3efe4');
    T(when, 230, ay + 44, fitS(when, '500 SZpx Inter', 30, 780), '#cfe3d7');
  }
  x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(70, 1085, 940, 2);
  const hand = (s.hand || []).filter(isCard), big = eur(p, true);
  T(big, 70, hand.length ? 1200 : 1235, fitS(big, '800 SZpx Rubik', hand.length ? 104 : 124, 520), p >= 0 ? '#e6c36a' : '#ff8a8f');
  if (hand.length) { const hn = handName(hand); if (hn) T(tr('Meilleure main') + ' : ' + hn, 70, 1262, fitS(tr('Meilleure main') + ' : ' + hn, '500 SZpx Inter', 28, 520), '#cfe3d7'); }
  const io = eur(s.buyin) + ' → ' + eur(s.cashout);
  T(tr('Buy-in') + ' → ' + tr('Cash-out'), 1010, 1140, '500 28px Inter', 'rgba(207,227,215,.75)', 'right');
  T(io, 1010, 1192, fitS(io, '700 SZpx Rubik', 48, 400), '#f3efe4', 'right');
  if (hand.length) hand.forEach((c, i) => drawCard(x, c, 1010 - (hand.length - i) * 56 + 6, 1212, 50));
}

const dur = s => tr('{d} de jeu', { d: fmtDur(s.duree, lang === 'en') });
