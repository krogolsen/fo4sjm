import { stripThe } from './stripThe';
import settlements from '../assets/settlements.json';

import type { Settlement } from '../types/';

export const sortedSettlements: Settlement[] = [...settlements].sort(
  (a, b) => stripThe(a.name).localeCompare(stripThe(b.name))
);