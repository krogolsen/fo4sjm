import type { Settler } from "../types/";

interface GetStatValue {
    rawStats: Settler['stats'],
    statIndex: number,
    abbreviation?: string
}

export function getStatValue({ rawStats, statIndex, abbreviation }: GetStatValue): number | undefined {
    if (!rawStats) return undefined;
    if (Array.isArray(rawStats)) {
        return statIndex >= 0 ? rawStats[statIndex] : undefined;
    }
    return abbreviation ? rawStats[abbreviation] : undefined;
}