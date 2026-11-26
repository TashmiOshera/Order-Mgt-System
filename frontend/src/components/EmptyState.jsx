export default function EmptyState({ children }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-muted">
      {children}
    </div>
  );
}
