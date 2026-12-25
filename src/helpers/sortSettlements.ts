import settlements from '../assets/settlements.json';
import type { Settlement } from '../types/';
import { stripThe } from './stripThe';

export const sortedSettlements: Settlement[] = [...settlements].sort(
  (a, b) => stripThe(a.name).localeCompare(stripThe(b.name))
);