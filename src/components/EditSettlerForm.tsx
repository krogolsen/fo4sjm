import { useState } from "react";
import { normalizeStatsArray, sortedSettlements } from "../helpers";
import jobs from "../assets/jobs.json";
import stats from "../assets/stats.json";
import styles from './EditSettlerForm.module.css'
import type { EditSettlerFormProps, Settler } from "../types/";

export const EditSettlerForm = ({
  currentSettlement,
  settler,
  onSave,
  onCancel,
}: EditSettlerFormProps) => {
  const [editName, setEditName] = useState(settler.name);
  const [editSettlement, setEditSettlement] = useState(currentSettlement);
  const [editJob, setEditJob] = useState(settler.job);
  const [editNote, setEditNote] = useState(settler.note ?? "");
  const [editTraining, setEditTraining] = useState(settler.training);
  const [editStats, setEditStats] = useState<number[]>(() =>
    normalizeStatsArray(settler.stats)
  );

  const handleSave = () => {
    if (!editName.trim()) return;

    const updatedSettler: Settler = {
      ...settler,
      name: editName.trim(),
      job: editJob,
      training: editTraining,
      stats: editStats,
      note: editNote.trim() || undefined,
    };

    onSave(currentSettlement, editSettlement, updatedSettler);
  };

  return (
    <div className={`${styles.settlerCard} ${styles.editing}`}>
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

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={editTraining}
          onChange={(e) => setEditTraining(e.target.checked)}
        />
        Training
      </label>

      <div className={styles.editStatsGrid}>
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

      <div className={styles.settlerActions}>
        <button type="button" className={styles.btnSave} onClick={handleSave}>
          Save
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
};
