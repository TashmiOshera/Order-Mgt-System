import { useMemo } from "react";
import EmptyState from "./EmptyState.jsx";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" });

export default function ShopOrderHistory({ orders, onSelectShop }) {
  const shops = useMemo(() => {
    const groups = new Map();
    for (const order of orders) {
      const shopId = order.shop?._id || order.shop || order.shopName;
      const key = String(shopId);
      if (!groups.has(key)) {
        groups.set(key, { id: key, name: order.shopName, orders: [], total: 0 });
      }
      const shop = groups.get(key);
      shop.orders.push(order);
      shop.total += order.total;
    }
    return [...groups.values()].sort((first, second) => first.name.localeCompare(second.name));
  }, [orders]);

  if (!shops.length) {
    return <EmptyState>No orders yet. Create your first order to see it here.</EmptyState>;
  }

  return (
    <div className="space-y-3">
      {shops.map((shop) => (
        <button
          className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 text-left transition hover:bg-slate-50"
          key={shop.id}
          onClick={() => onSelectShop(shop)}
          type="button"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 font-bold text-brand">
              {shop.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-ink">{shop.name}</span>
              <span className="mt-1 block text-xs text-muted">
                {shop.orders.length} {shop.orders.length === 1 ? "order" : "orders"}
              </span>
            </span>
          </span>
          <span className="flex items-center gap-3">
            <span className="text-sm font-bold text-ink">{currency.format(shop.total)}</span>
            <span aria-hidden="true" className="text-sm text-brand">View orders →</span>
          </span>
        </button>
      ))}
    </div>
  );
}
