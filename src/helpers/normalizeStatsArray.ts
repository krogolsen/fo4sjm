import stats from '.././assets/stats.json';

interface NormalizeArray {
  rawStats?: number[] | Record<string, number>
}

export function normalizeStatsArray({ rawStats }: NormalizeArray): number[] {
  if (Array.isArray(rawStats)) {
    return stats.map((_, idx) => Number(rawStats[idx] ?? 1));
  }
  if (rawStats && typeof rawStats === 'object') {
    return stats.map((s) => Number(rawStats[s.Abbreviation] ?? 1));
  }
  return Array(stats.length).fill(1);
}