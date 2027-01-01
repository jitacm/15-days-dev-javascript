/** Return a safe integer percentage for completed work. */
export function progressPercent(done, total) {
  if (!Number.isFinite(done) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.round((Math.min(total, Math.max(0, done)) / total) * 100);
}
