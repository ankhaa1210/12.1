import type { Stats } from "../types";

export type StatKey = "all" | "TODO" | "IN_PROGRESS" | "DONE" | "overdue";

interface Props {
  stats: Stats | null;
  active?: StatKey;
  onSelect?: (key: StatKey) => void;
}

export default function StatCards({ stats, active, onSelect }: Props) {
  const items: { key: StatKey; label: string; value: number | undefined }[] = [
    { key: "all", label: "Total", value: stats?.total },
    { key: "TODO", label: "To Do", value: stats?.todo },
    { key: "IN_PROGRESS", label: "In Progress", value: stats?.inProgress },
    { key: "DONE", label: "Completed", value: stats?.done },
    { key: "overdue", label: "Overdue", value: stats?.overdue },
  ];
  return (
    <div className="stats five">
      {items.map((i) => (
        <button
          key={i.key}
          className={"stat" + (active === i.key ? " selected" : "")}
          onClick={() => onSelect?.(i.key)}
        >
          <span>{i.label}</span>
          <b>{i.value ?? "–"}</b>
        </button>
      ))}
    </div>
  );
}
