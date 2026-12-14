// Durées : stockées en heures décimales (3.73), affichées en heures et minutes (3 h 44).
export const toHM = h => { const m = Math.round(+h * 60); return [Math.floor(m / 60), m % 60]; };
export const fromHM = (h, m) => (h === '' && m === '' ? null : ((+h || 0) * 60 + (+m || 0)) / 60);
export const fmtDur = (h, en) => {
  const [hh, mm] = toHM(h);
  if (!hh) return mm + (en ? 'm' : ' min');
  if (!mm) return hh + (en ? 'h' : ' h');
  return en ? `${hh}h ${String(mm).padStart(2, '0')}m` : `${hh} h ${String(mm).padStart(2, '0')}`;
};
