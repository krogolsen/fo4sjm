export interface Settler {
    id?: string | number;
    name: string;
    job: number;
    training: boolean;
    stats?: number[] | Record<string, number>;
    note?: string;
}

export interface Settlement {
    name: string;
    dlc: string;
}

export interface SettlementRecord {
    settlement: string;
    settlers: Settler[];
}

export interface SettlerItemProps {
    settler: Settler;
    item: SettlementRecord;
    rowKey: string;
}

export interface SpecialBarProps {
    settler: Settler;
}

export interface EditSettlerFormProps {
    currentSettlement: string;
    settler: Settler;
    onSave: (
        originalSettlement: string,
        targetSettlement: string,
        updatedSettler: Settler
    ) => Promise<void> | void;
    onCancel: () => void;
}