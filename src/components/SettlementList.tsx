import { Fragment } from "react";
import { useSettlementStore } from "../store/useSettlementStore";
import jobs from "../assets/jobs.json";
import { moveOrUpdateSettler } from "../services/db";
import { EditSettlerForm } from "./EditSettlerForm";
import { SettlerAction } from "./SettlerAction";
import type { Settler } from "../types/";
import { SpecialBar } from "./SpecialBar";
import styles from './SettlementList.module.css'

const UNASSIGNED_GROUP = "Unassigned";

function groupSettlersByJobGroup(settlers: Settler[]): Array<[string, Settler[]]> {
    const grouped = settlers.reduce<Record<string, Settler[]>>((acc, settler) => {
        const job = jobs[settler.job];
        const groupName = job?.group?.trim() || UNASSIGNED_GROUP;

        if (!acc[groupName]) {
            acc[groupName] = [];
        }
        acc[groupName].push(settler);
        return acc;
    }, {});

    return Object.entries(grouped).sort(([a], [b]) => {
        if (a === UNASSIGNED_GROUP) return 1;
        if (b === UNASSIGNED_GROUP) return -1;
        return a.localeCompare(b);
    });
}

export const SettlementList = () => {
    const data = useSettlementStore((state) => state.data);
    const setData = useSettlementStore((state) => state.setData);
    const editingKey = useSettlementStore((state) => state.editingKey);
    const setEditingKey = useSettlementStore((state) => state.setEditingKey);

    const handleSaveEdit = async (
        originalSettlement: string,
        targetSettlement: string,
        updatedSettler: Settler
    ) => {
        const updated = await moveOrUpdateSettler(
            originalSettlement,
            targetSettlement,
            updatedSettler
        );
        setData(updated);
        setEditingKey(null);
    };

    return (
        <>
            {data.map((item) => {
                const groupedSettlers = groupSettlersByJobGroup(item.settlers);

                return (
                    <details key={item.settlement} className={styles.settlementGroup}>
                        <summary className={styles.settlementHeader}>
                            <h3>
                                {item.settlement} ({item.settlers.length})
                            </h3>
                        </summary>

                        {groupedSettlers.map(([groupName, groupSettlers]) => (
                            <Fragment key={groupName}>
                                <span className={styles.jobGroupHeader}>
                                    {groupName} ({groupSettlers.length})
                                </span>

                                <div className={styles.settlerGrid}>
                                    {groupSettlers.map((settler: Settler, index) => {
                                        const rowKey = `${item.settlement}::${settler.id}`;
                                        const isEditing = editingKey === rowKey;
                                        const reactKey = settler.id ?? `${settler.name}-${index}`;

                                        // Edit
                                        if (isEditing) {
                                            return (
                                                <EditSettlerForm
                                                    key={reactKey}
                                                    currentSettlement={item.settlement}
                                                    settler={settler}
                                                    onSave={handleSaveEdit}
                                                    onCancel={() => setEditingKey(null)}
                                                />
                                            );
                                        }

                                        // Display
                                        const job = jobs[settler.job];

                                        return (
                                            <div key={reactKey} className={styles.settlerRow}>
                                                <strong className={styles.settlerName} title={settler.name}>
                                                    {settler.name}
                                                </strong>

                                                <span
                                                    className={styles.settlerJob}
                                                    title={job?.name ?? "Unemployed"}
                                                >
                                                    {job?.name ?? "Unemployed"}
                                                </span>

                                                <span className={styles.settlerNote} title={settler.note ?? ""}>
                                                    {settler.note ?? ""}
                                                </span>

                                                <SpecialBar settler={settler} />

                                                <SettlerAction
                                                    settler={settler}
                                                    item={item}
                                                    rowKey={rowKey}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </Fragment>
                        ))}
                    </details>
                );
            })}
        </>
    );
};
