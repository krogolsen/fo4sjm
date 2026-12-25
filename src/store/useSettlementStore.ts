import { create } from 'zustand';
import type { SettlementRecord } from '../services/db';

// Handle data
interface SettlementStore {
  data: SettlementRecord[];
  setData: (newValue: SettlementRecord[]) => void;
}

export const useSettlementStore = create<SettlementStore>((set) => ({
  data: [],
  setData: (newValue) => set({ data: newValue }),
}));


// const [editJob, setEditJob] = useState(-1);