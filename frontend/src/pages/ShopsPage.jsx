import EmptyState from "../components/EmptyState.jsx";

export default function ShopsPage({ shops, name, onNameChange, onSubmit }) {
  return (
    <section className="grid gap-6 lg:grid-cols-[350px_1fr]">
      <section className="h-fit rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-bold">Add a shop</h2>
        <p className="mt-1 text-sm text-muted">Save a shop to use when creating orders.</p>
        <form className="mt-5 space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm font-semibold">Shop name
            <input className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" maxLength="120" onChange={(event) => onNameChange(event.target.value)} placeholder="e.g. City Supermarket" required value={name} />
          </label>
          <button className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-blue-700">Add shop</button>
        </form>
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-bold">Shops</h2>
        <p className="mt-1 text-sm text-muted">Shops available for orders</p>
        <div className="mt-5">
          {shops.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {shops.map((shop) => (
                <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-4" key={shop._id}>
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 font-bold text-brand">{shop.name.slice(0, 1).toUpperCase()}</span>
                  <div>
                    <p className="font-semibold">{shop.name}</p>
                    <p className="mt-1 text-xs text-muted">Added {new Date(shop.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : <EmptyState>No shops yet. Add a shop before creating an order.</EmptyState>}
        </div>
      </section>
    </section>
  );
}
