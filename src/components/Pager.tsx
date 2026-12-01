interface Props {
  page: number;
  pages: number;
  total: number;
  onChange: (p: number) => void;
}

export default function Pager({ page, pages, total, onChange }: Props) {
  return (
    <footer className="pager">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)}>‹</button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button key={p} className={p === page ? "current" : ""} onClick={() => onChange(p)}>
          {p}
        </button>
      ))}
      <button disabled={page >= pages} onClick={() => onChange(page + 1)}>›</button>
      <em>Total {total} Data</em>
    </footer>
  );
}
