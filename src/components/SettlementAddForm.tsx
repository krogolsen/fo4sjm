import { useEffect, useState } from 'react';
import { addSettler, getOrSeedSettlementData } from '../services/db';
import { sortedSettlements } from '../helpers';
import { useSettlementStore } from '../store/useSettlementStore';
import stats from '../assets/stats.json';
import jobs from '../assets/jobs.json';
import styles from './SettlementAddForm.module.css'

export const SettlementAddForm = () => {

    // Add-settler form state
    const [selectedSettlement, setSelectedSettlement] = useState('');
    const [selectedJob, setSelectedJob] = useState(-1);
    const [newSettlerName, setNewSettlerName] = useState('');
    const [newSettlerNote, setNewSettlerNote] = useState('');
    const [newSettlerStats, setNewSettlerStats] = useState<number[]>(() =>
        Array(stats.length).fill(1)
    );

    // Settlement Data
    const setData = useSettlementStore((state) => state.setData);

    // Create
    const handleAddSettler = async (e: { preventDefault: () => void; }) => {
        e.preventDefault();
        if (!newSettlerName.trim() || !selectedSettlement) return;

        const updated = await addSettler(selectedSettlement, {
            name: newSettlerName.trim(),
            job: selectedJob,
            training: false,
            stats: newSettlerStats,
            note: newSettlerNote.trim() || undefined,
        });
        setData(updated);
        setNewSettlerName('');
        setNewSettlerNote('');
        setNewSettlerStats(Array(stats.length).fill(1));
    };

    // useEffect
    useEffect(() => {
        getOrSeedSettlementData().then((records) => {
            setData(records);
            if (sortedSettlements.length > 0) {
                setSelectedSettlement(sortedSettlements[0].name);
            }
        });
    }, [setData]);

    return (
        <form onSubmit={handleAddSettler} className={styles.form}>
            <div className={styles.formInputDiv}>
                <label htmlFor="settlement-select">Settlements</label>
                <select
                    id="settlement-select"
                    value={selectedSettlement}
                    onChange={(e) => setSelectedSettlement(e.target.value)}
                >
                    {sortedSettlements.map((settlement) => (
                        <option key={settlement.name} value={settlement.name}>
                            {settlement.name}
                        </option>
                    ))}
                </select>

                <label htmlFor="job-select">Jobs</label>
                <select
                    id="job-select"
                    value={selectedJob}
                    onChange={(e) => setSelectedJob(Number(e.target.value))}
                >
                    {jobs.map((job, idx) => (
                        <option key={job.name} value={idx}>
                            {job.name}
                        </option>
                    ))}
                </select>

                <label htmlFor="settler-name">Settler Name</label>
                <input
                    id="settler-name"
                    type="text"
                    placeholder="Settler name"
                    value={newSettlerName}
                    onChange={(e) => setNewSettlerName(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Note (optional)"
                    value={newSettlerNote}
                    onChange={(e) => setNewSettlerNote(e.target.value)}
                />


            </div>

            <div className={styles.formStats}>
                {stats.map((s, idx) => (
                    <label key={s.Abbreviation} style={{ marginRight: '8px' }}>
                        {s.Abbreviation}
                        <input
                            type="number"
                            min={1}
                            max={50}
                            value={newSettlerStats[idx] ?? 1}
                            onChange={(e) =>
                                setNewSettlerStats((prev) =>
                                    prev.map((val, i) =>
                                        i === idx ? Number(e.target.value) : val
                                    )
                                )
                            }
                            style={{ width: '48px', marginLeft: '4px' }}
                        />
                    </label>
                ))}
            </div>
            <button type="submit">Add Settler</button>
        </form>
    )
}
