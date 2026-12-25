import { useState } from "react";
import { getStatValue } from "../helpers";
import { useSettlementStore } from "../store/useSettlementStore";
import jobs from "../assets/jobs.json";
import stats from "../assets/stats.json";
import {
    deleteSettler,
    moveOrUpdateSettler,
    updateSettler,
    type Settler,
} from "../services/db";
import { EditSettlerForm } from "./EditSettlerForm";

export const SettlementList = () => {
    const data = useSettlementStore((state) => state.data);
    const setData = useSettlementStore((state) => state.setData);

    const [editingKey, setEditingKey] = useState<string | null>(null);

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
        <>
            {data.map((item) => (
                <details key={item.settlement} className="settlement-group">
                    <summary className="settlement-header">
                        <h3>
                            {item.settlement} ({item.settlers.length})
                        </h3>
                    </summary>

                    <div className="settler-grid">
                        {item.settlers.map((settler, index) => {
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
                            const rawStat =
                                job?.stat !== undefined && job?.stat !== null
                                    ? Number(job.stat)
                                    : NaN;
                            const statIndex = !Number.isNaN(rawStat) ? rawStat - 1 : -1;

                            return (
                                <div key={reactKey} className="settler-row">
                                    <strong className="settler-name" title={settler.name}>
                                        {settler.name}
                                    </strong>

                                    <span
                                        className="settler-job"
                                        title={job?.name ?? "Unemployed"}
                                    >
                                        {job?.name ?? "Unemployed"}
                                    </span>

                                    <span className="settler-note" title={settler.note ?? ""}>
                                        {settler.note ?? ""}
                                    </span>

                                    <div className="stat-strip">
                                        {settler.stats &&
                                            stats.map((s, idx) => {
                                                const val = getStatValue(
                                                    settler.stats,
                                                    idx,
                                                    s.Abbreviation
                                                );
                                                const isJobStat = idx === statIndex;
                                                return (
                                                    <span
                                                        key={s.Abbreviation}
                                                        className={isJobStat ? "stat-highlight" : undefined}
                                                        title={
                                                            isJobStat
                                                                ? `${s.Stat} (Required for ${job?.name})`
                                                                : s.Stat
                                                        }
                                                    >
                                                        {s.Abbreviation[0]} {val ?? "-"}
                                                    </span>
                                                );
                                            })}
                                    </div>

                                    <div className="settler-actions">
                                        <button
                                            type="button"
                                            className={`btn-train ${settler.training ? "active" : ""}`}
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
                                            className="btn-delete"
                                            title="Delete settler"
                                            onClick={() =>
                                                handleDeleteSettler(item.settlement, settler.id)
                                            }
                                        >
                                            ×
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </details>
            ))}
        </>
    );
};
