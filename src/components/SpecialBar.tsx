import { getStatValue } from "../helpers";
import stats from "../assets/stats.json";
import jobs from "../assets/jobs.json";
import type { SpecialBarProps } from "../types";

export const SpecialBar = ({ settler }: SpecialBarProps) => {

    const job = jobs[settler.job];
    const rawStat =
        job?.stat !== undefined && job?.stat !== null
            ? Number(job.stat)
            : NaN;
    const statIndex = !Number.isNaN(rawStat) ? rawStat - 1 : -1;

    return (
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
    )
}
