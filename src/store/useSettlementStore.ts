import { create } from 'zustand';
import type { SettlementRecord } from '../types/';

// Handle data
interface SettlementStore {
  data: SettlementRecord[];
  setData: (newValue: SettlementRecord[]) => void;
  editingKey: string | null;
  setEditingKey: (key: string | null) => void;
}

export const useSettlementStore = create<SettlementStore>((set) => ({
  data: [],
  setData: (newValue) => set({ data: newValue }),
  editingKey: null,
  setEditingKey: (editingKey) => set({ editingKey }),
}));


// const [editingKey, setEditingKey] = useState<string | null>(null);