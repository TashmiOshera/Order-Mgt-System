import EmptyState from "../components/EmptyState.jsx";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" });

export default function ShopOrdersPage({ name, orders, onBack, onSelectOrder }) {
  const total = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <section className="space-y-6">
      <button
        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-slate-50"
        onClick={onBack}
        type="button"
      >
        ← Back to order history
      </button>
      <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <div className="mb-5">
          <h2 className="font-bold">{name} orders</h2>
          <p className="mt-1 text-sm text-muted">Select an order to open its invoice.</p>
        </div>
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Orders</p>
            <p className="mt-1 text-lg font-bold text-ink">{orders.length}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Total order value</p>
            <p className="mt-1 text-lg font-bold text-ink">{currency.format(total)}</p>
          </div>
        </div>
        {!orders.length ? <EmptyState>No orders found for this shop.</EmptyState> : (
          <div className="space-y-3">
            {orders.map((order) => (
              <button
                className="grid w-full grid-cols-1 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40 sm:grid-cols-[1fr_1fr_auto] sm:px-5"
                key={order._id}
                onClick={() => onSelectOrder(order._id)}
                type="button"
              >
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wide text-muted">Date</span>
                  <span className="mt-1 block text-sm font-semibold text-ink">{new Date(order.createdAt).toLocaleDateString()}</span>
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wide text-muted">Shop</span>
                  <span className="mt-1 block text-sm font-semibold text-ink">{order.shopName}</span>
                </span>
                <span className="sm:text-right">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-muted">Total</span>
                  <span className="mt-1 block text-sm font-bold text-ink">{currency.format(order.total)}</span>
                </span>
                <span aria-hidden="true" className="hidden text-brand sm:block">View invoice →</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
