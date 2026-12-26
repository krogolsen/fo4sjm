import { deleteSettler, updateSettler } from "../services/db";
import { useSettlementStore } from "../store/useSettlementStore";
import type { Settler, SettlerItemProps } from "../types";
import styles from './SettlerAction.module.css'

export const SettlerAction = ({ settler, item, rowKey }: SettlerItemProps) => {
    const setData = useSettlementStore((state) => state.setData);
    const editingKey = useSettlementStore((state) => state.editingKey);
    const setEditingKey = useSettlementStore((state) => state.setEditingKey);

    const handleToggleTraining = async (
        settlementName: string,
        settler: Settler
    ) => {
        const updated = await updateSettler(settlementName, {
            ...settler,
            training: !settler.training,
        });
        setData(updated);
    };

    const handleDeleteSettler = async (
        settlementName: string,
        settlerId?: string | number
    ) => {
        if (settlerId === undefined) return;
        const updated = await deleteSettler(settlementName, settlerId);
        if (editingKey === `${settlementName}::${settlerId}`) {
            setEditingKey(null);
        }
        setData(updated);
    };

    return (
        <div className={styles.settlerActions}>
            <button
                type="button"
                className={`${styles.btnTrain} ${settler.training ? styles.active : ""}`}
                title={
                    settler.training
                        ? "Training (click to stop)"
                        : "Not training (click to train)"
                }
                onClick={() =>
                    handleToggleTraining(item.settlement, settler)
                }
            >
                Training
            </button>

            <button
                type="button"
                title="Edit settler"
                onClick={() => setEditingKey(rowKey)}
            >
                Edit
            </button>

            <button
                type="button"
                className={styles.btnDelete}
                title="Delete settler"
                onClick={() =>
                    handleDeleteSettler(item.settlement, settler.id)
                }
            >
                ×
            </button>
        </div>
    )
}