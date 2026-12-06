/** Time left as "2d 4h", "3h" or "under 1h". Never minutes or seconds: closing times are on the hour. */
export function formatRemaining(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h`;
  return 'under 1h';
}

/** The next top of the hour at least `hours` from now, so a default closing time is always on the hour. */
export function topOfHourAhead(hours: number) {
  const t = new Date(Date.now() + hours * 3_600_000);
  if (t.getMinutes() || t.getSeconds() || t.getMilliseconds()) t.setHours(t.getHours() + 1);
  t.setMinutes(0, 0, 0);
  return t;
}
