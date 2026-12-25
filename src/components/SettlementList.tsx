import { getStatValue, normalizeStatsArray, sortedSettlements } from "../helpers";
import { useSettlementStore } from "../store/useSettlementStore";
import jobs from '../assets/jobs.json';
import stats from '../assets/stats.json';
import { useState } from "react";
import { deleteSettler, moveOrUpdateSettler, updateSettler, type Settler } from "../services/db";

export const SettlementList = () => {

    // Settlement State Managment
    const data = useSettlementStore((state) => state.data);
    const setData = useSettlementStore((state) => state.setData);

    // Edit form states
    const [editingKey, setEditingKey] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editSettlement, setEditSettlement] = useState('');
    const [editJob, setEditJob] = useState(-1);
    const [editNote, setEditNote] = useState('');
    const [editTraining, setEditTraining] = useState(false);
    const [editStats, setEditStats] = useState<number[]>([]);

    // Cancel Editing
    const cancelEditing = () => {
        setEditingKey(null);
    };

    // Handle Save Edit
    const handleSaveEdit = async (
        originalSettlement: string,
        settler: Settler
    ) => {
        if (!editName.trim()) return;

        const updatedSettler: Settler = {
            ...settler,
            name: editName.trim(),
            job: editJob,
            training: editTraining,
            stats: editStats,
            note: editNote.trim() || undefined,
        };

        const updated = await moveOrUpdateSettler(
            originalSettlement,
            editSettlement,
            updatedSettler
        );

        setData(updated);
        setEditingKey(null);
    };

    // Handle Toggle Training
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

    // Start Editing
    const startEditing = (settlementName: string, settler: Settler) => {
        setEditingKey(`${settlementName}::${settler.id}`);
        setEditSettlement(settlementName);
        setEditName(settler.name);
        setEditJob(settler.job);
        setEditTraining(settler.training);
        setEditStats(normalizeStatsArray(settler.stats));
        setEditNote(settler.note ?? '');
    };

    // Handle Delete Settler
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
            {
                data.map((item) => (
                    <details key={item.settlement} open className="settlement-group">
                        <summary className="settlement-header">
                            <h3>
                                {item.settlement} ({item.settlers.length})
                            </h3>
                        </summary>

                        <div className="settler-grid">
                            {item.settlers.map((settler, index) => {
                                const rowKey = `${item.settlement}::${settler.id}`;
                                const isEditing = editingKey === rowKey;

                                const job = jobs[settler.job];
                                const rawStat =
                                    job?.stat !== undefined && job?.stat !== null
                                        ? Number(job.stat)
                                        : NaN;
                                const statIndex = !Number.isNaN(rawStat) ? rawStat - 1 : -1;

                                if (isEditing) {
                                    return (
                                        <div
                                            key={settler.id ?? `${settler.name}-${index}`}
                                            className="settler-card editing"
                                        >
                                            <label>
                                                Name
                                                <input
                                                    type="text"
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                />
                                            </label>

                                            <label>
                                                Settlement
                                                <select
                                                    value={editSettlement}
                                                    onChange={(e) => setEditSettlement(e.target.value)}
                                                >
                                                    {sortedSettlements.map((s) => (
                                                        <option key={s.name} value={s.name}>
                                                            {s.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </label>

                                            <label>
                                                Job
                                                <select
                                                    value={editJob}
                                                    onChange={(e) => setEditJob(Number(e.target.value))}
                                                >
                                                    {jobs.map((job, idx) => (
                                                        <option key={job.name} value={idx}>
                                                            {job.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </label>

                                            <label>
                                                Note
                                                <input
                                                    type="text"
                                                    placeholder="Optional note..."
                                                    value={editNote}
                                                    onChange={(e) => setEditNote(e.target.value)}
                                                />
                                            </label>

                                            <label className="checkbox-row">
                                                <input
                                                    type="checkbox"
                                                    checked={editTraining}
                                                    onChange={(e) => setEditTraining(e.target.checked)}
                                                />
                                                Training
                                            </label>

                                            <div className="edit-stats-grid">
                                                {stats.map((s, idx) => (
                                                    <label key={s.Abbreviation}>
                                                        {s.Abbreviation}
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            max={50}
                                                            value={editStats[idx] ?? 1}
                                                            onChange={(e) =>
                                                                setEditStats((prev) =>
                                                                    prev.map((val, i) =>
                                                                        i === idx ? Number(e.target.value) : val
                                                                    )
                                                                )
                                                            }
                                                        />
                                                    </label>
                                                ))}
                                            </div>

                                            <div className="settler-actions">
                                                <button
                                                    type="button"
                                                    className="btn-save"
                                                    onClick={() => handleSaveEdit(item.settlement, settler)}
                                                >
                                                    Save
                                                </button>
                                                <button type="button" onClick={cancelEditing}>
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    );
                                }

                                return (
                                    <div
                                        key={settler.id ?? `${settler.name}-${index}`}
                                        className="settler-row"
                                    >
                                        <strong className="settler-name" title={settler.name}>
                                            {settler.name}
                                        </strong>

                                        <span className="settler-job" title={job?.name ?? 'Unemployed'}>
                                            {job?.name ?? 'Unemployed'}
                                        </span>

                                        <span className="settler-note" title={settler.note ?? ''}>
                                            {settler.note ?? ''}
                                        </span>

                                        <div className="stat-strip">
                                            {settler.stats &&
                                                stats.map((s, idx) => {
                                                    const val = getStatValue(settler.stats, idx, s.Abbreviation);
                                                    const isJobStat = idx === statIndex;
                                                    return (
                                                        <span
                                                            key={s.Abbreviation}
                                                            className={isJobStat ? 'stat-highlight' : undefined}
                                                            title={
                                                                isJobStat
                                                                    ? `${s.Stat} (Required for ${job?.name})`
                                                                    : s.Stat
                                                            }
                                                        >
                                                            {s.Abbreviation[0]}
                                                            {val ?? '-'}
                                                        </span>
                                                    );
                                                })}
                                        </div>

                                        <div className="settler-actions">
                                            <button
                                                type="button"
                                                className={`btn-train ${settler.training ? 'active' : ''}`}
                                                title={
                                                    settler.training
                                                        ? 'Training (click to stop)'
                                                        : 'Not training (click to train)'
                                                }
                                                onClick={() => handleToggleTraining(item.settlement, settler)}
                                            >Training
                                                {/* {settler.training ? 'Training' : 'Train'} */}
                                            </button>
                                            <button
                                                type="button"
                                                title="Edit settler"
                                                onClick={() => startEditing(item.settlement, settler)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-delete"
                                                title="Delete settler"
                                                onClick={() => handleDeleteSettler(item.settlement, settler.id)}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </details>
                ))
            }
        </>
    )

}
