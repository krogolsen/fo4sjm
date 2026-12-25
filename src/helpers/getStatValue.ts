import type { Settler } from "../services/db";

export function getStatValue(
    rawStats: Settler['stats'],
    statIndex: number,
    abbreviation?: string
): number | undefined {
    if (!rawStats) return undefined;
    if (Array.isArray(rawStats)) {
        return statIndex >= 0 ? rawStats[statIndex] : undefined;
    }
    return abbreviation ? rawStats[abbreviation] : undefined;
}