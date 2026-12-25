import { STORE_NAME } from "./DBInfo";
import { openDB } from "./openDB";

export function runTx<T>(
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