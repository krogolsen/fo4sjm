import { useSettlementStore } from "../store/useSettlementStore";
import jobs from "../assets/jobs.json";
import { moveOrUpdateSettler } from "../services/db";
import { EditSettlerForm } from "./EditSettlerForm";
import { SettlerAction } from "./SettlerAction";
import type { Settler } from "../types/";
import { SpecialBar } from "./SpecialBar";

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
            {data.map((item) => (
                <details key={item.settlement} className="settlement-group">
                    <summary className="settlement-header">
                        <h3>
                            {item.settlement} ({item.settlers.length})
                        </h3>
                    </summary>

                    <div className="settler-grid">
                        {item.settlers.map((settler: Settler, index) => {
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

                                    <SpecialBar settler={settler} />

                                    <SettlerAction settler={settler} item={item} rowKey={rowKey} />
                                </div>
                            );
                        })}
                    </div>
                </details>
            ))}
        </>
    );
};
