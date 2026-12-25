import initialData from './data.json';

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

const DB_NAME = 'SettlementManagerDB';
const DB_VERSION = 1;
const STORE_NAME = 'settlementData';

function openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'settlement' });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function runTx<T>(
    mode: IDBTransactionMode,
    fn: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
    return openDB().then(
        (db) =>
            new Promise<T>((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, mode);
                const store = tx.objectStore(STORE_NAME);
                const req = fn(store);

                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            })
    );
}

// Seed from data.json once if IndexedDB is empty
export async function getOrSeedSettlementData(): Promise<SettlementRecord[]> {
    const existing = await getAllSettlementData();
    if (existing.length > 0) return existing;

    const seeded: SettlementRecord[] = (initialData as SettlementRecord[]).map(
        (item) => ({
            ...item,
            settlers: item.settlers.map((s) => ({
                ...s,
                id: s.id ?? crypto.randomUUID(),
                stats: s.stats ?? [],
            })),
        })
    );

    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        seeded.forEach((record) => store.put(record));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });

    return seeded;
}

// Settlement-level CRUD
export const getAllSettlementData = () =>
    runTx<SettlementRecord[]>('readonly', (store) => store.getAll());

export const saveSettlementRecord = (record: SettlementRecord) =>
    runTx<IDBValidKey>('readwrite', (store) => store.put(record));

export const deleteSettlementRecord = (settlementName: string) =>
    runTx<undefined>('readwrite', (store) => store.delete(settlementName));

// Settler-level CRUD (updates the parent settlement record in IndexedDB)
export async function addSettler(
    settlementName: string,
    newSettler: Omit<Settler, 'id'>
): Promise<SettlementRecord[]> {
    const record = await runTx<SettlementRecord | undefined>(
        'readonly',
        (store) => store.get(settlementName)
    );

    const settlerWithId: Settler = { ...newSettler, id: crypto.randomUUID() };
    const updatedRecord: SettlementRecord = record
        ? { ...record, settlers: [...record.settlers, settlerWithId] }
        : { settlement: settlementName, settlers: [settlerWithId] };

    await saveSettlementRecord(updatedRecord);
    return getAllSettlementData();
}

export async function updateSettler(
    settlementName: string,
    updatedSettler: Settler
): Promise<SettlementRecord[]> {
    const record = await runTx<SettlementRecord | undefined>(
        'readonly',
        (store) => store.get(settlementName)
    );
    if (!record) return getAllSettlementData();

    const updatedRecord: SettlementRecord = {
        ...record,
        settlers: record.settlers.map((s) =>
            s.id === updatedSettler.id ? updatedSettler : s
        ),
    };

    await saveSettlementRecord(updatedRecord);
    return getAllSettlementData();
}

export async function moveOrUpdateSettler(
    originalSettlement: string,
    targetSettlement: string,
    updatedSettler: Settler
): Promise<SettlementRecord[]> {
    if (originalSettlement === targetSettlement) {
        return updateSettler(originalSettlement, updatedSettler);
    }

    await deleteSettler(originalSettlement, updatedSettler.id!);
    const targetRecord = await runTx<SettlementRecord | undefined>(
        'readonly',
        (store) => store.get(targetSettlement)
    );

    const nextTarget: SettlementRecord = targetRecord
        ? { ...targetRecord, settlers: [...targetRecord.settlers, updatedSettler] }
        : { settlement: targetSettlement, settlers: [updatedSettler] };

    await saveSettlementRecord(nextTarget);
    return getAllSettlementData();
}

export async function deleteSettler(
    settlementName: string,
    settlerId: string | number
): Promise<SettlementRecord[]> {
    const record = await runTx<SettlementRecord | undefined>(
        'readonly',
        (store) => store.get(settlementName)
    );
    if (!record) return getAllSettlementData();

    const updatedRecord: SettlementRecord = {
        ...record,
        settlers: record.settlers.filter((s) => s.id !== settlerId),
    };

    await saveSettlementRecord(updatedRecord);
    return getAllSettlementData();
}
