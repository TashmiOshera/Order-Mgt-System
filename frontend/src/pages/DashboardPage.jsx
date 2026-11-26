import { useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import ProductImage from "../components/ProductImage.jsx";

export default function DashboardPage({ products, orders, salesByProductId, onExportError }) {
  const [downloadingChart, setDownloadingChart] = useState(false);
  const lowStock = products.filter((product) => product.quantity <= 5).slice(0, 6);
  const getSold = (product) => salesByProductId[product._id] || 0;
  const maxUnits = Math.max(...products.map((product) => product.quantity + getSold(product)), 0);
  const stockChartItems = [...products].sort(
    (first, second) => (second.quantity + getSold(second)) - (first.quantity + getSold(first))
  );
  const stats = [
    ["Items in catalogue", products.length, "Unique stock items", "text-ink"],
    ["Units in stock", products.reduce((sum, product) => sum + product.quantity, 0), "Across all items", "text-ink"],
    ["Low stock", products.filter((product) => product.quantity <= 5).length, "Items with 5 units or less", "text-amber-600"],
    ["Orders recorded", orders.length, "Recorded shop orders", "text-ink"]
  ];

  const downloadStockChart = async () => {
    setDownloadingChart(true);
    try {
      const { downloadStockChartPdf } = await import("../utils/pdfReports.js");
      await downloadStockChartPdf(products, salesByProductId);
    } catch (error) {
      onExportError(error.message || "Unable to download the stock chart PDF.");
    } finally {
      setDownloadingChart(false);
    }
  };

  return (
    <section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value, caption, color]) => (
          <article className="rounded-2xl bg-white p-5 shadow-card" key={label}>
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className={`mt-3 text-3xl font-bold ${color}`}>{value}</p>
            <p className="mt-1 text-xs text-muted">{caption}</p>
          </article>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-bold">Items sold and available</h2>
              <p className="mt-1 text-sm text-muted">Lifetime sold quantities and current stock for every item</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-brand">
                {products.length} {products.length === 1 ? "item" : "items"}
              </span>
              <button
                className="rounded-xl border border-brand px-3 py-2 text-xs font-bold text-brand transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
                disabled={!products.length || downloadingChart}
                onClick={downloadStockChart}
                type="button"
              >
                {downloadingChart ? "Preparing PDF..." : "Download chart PDF"}
              </button>
            </div>
          </div>
          {stockChartItems.length ? (
            <>
            <div className="mb-5 flex flex-wrap gap-4 text-xs font-medium text-muted">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                Sold
              </span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Available now
              </span>
            </div>
            <div className="max-h-[460px] space-y-6 overflow-y-auto pr-2">
              {stockChartItems.map((product) => {
                const quantitySold = getSold(product);
                const totalQuantity = quantitySold + product.quantity;
                const soldPercentage = maxUnits > 0 ? (quantitySold / maxUnits) * 100 : 0;
                const availablePercentage = maxUnits > 0 ? (product.quantity / maxUnits) * 100 : 0;
                const isLowStock = product.quantity <= 5;

                return (
                  <div key={product._id}>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductImage alt={product.name} className="h-11 w-11 shrink-0 rounded-lg" src={product.imageUrl} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">{product.name}</p>
                          <p className="mt-0.5 text-xs text-muted">Code: {product.itemCode}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        Total: {totalQuantity}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-[76px_1fr_42px] items-center gap-2 sm:grid-cols-[88px_1fr_52px]">
                        <span className="text-xs font-medium text-muted">Sold</span>
                        <div
                          aria-label={`${product.name}, ${quantitySold} units sold`}
                          className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                          role="img"
                        >
                          <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-400 transition-all" style={{ width: `${soldPercentage}%` }} />
                        </div>
                        <span className="text-right text-xs font-bold text-brand">{quantitySold}</span>
                      </div>
                      <div className="grid grid-cols-[76px_1fr_42px] items-center gap-2 sm:grid-cols-[88px_1fr_52px]">
                        <span className={`text-xs font-medium ${isLowStock ? "text-amber-700" : "text-muted"}`}>Available</span>
                        <div
                          aria-label={`${product.name}, ${product.quantity} units available`}
                          className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                          role="img"
                        >
                          <div
                            className={`h-full rounded-full transition-all ${isLowStock ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-gradient-to-r from-emerald-500 to-teal-400"}`}
                            style={{ width: `${availablePercentage}%` }}
                          />
                        </div>
                        <span className={`text-right text-xs font-bold ${isLowStock ? "text-amber-700" : "text-emerald-700"}`}>{product.quantity}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            </>
          ) : <EmptyState>No inventory items to chart yet.</EmptyState>}
          {stockChartItems.length > 0 && (
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-muted">
              <span>Bars use a shared scale</span>
              <span>Maximum: {maxUnits} {maxUnits === 1 ? "unit" : "units"}</span>
            </div>
          )}
        </section>
        <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
          <div className="mb-5">
            <h2 className="font-bold">Items to watch</h2>
            <p className="mt-1 text-sm text-muted">Stock running low</p>
          </div>
          <div className="space-y-3">
            {lowStock.length ? lowStock.map((product) => (
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3" key={product._id}>
                <div>
                  <p className="text-sm font-semibold">{product.name}</p>
                  <p className="mt-1 text-xs text-muted">{product.itemCode}</p>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">{product.quantity} left</span>
              </div>
            )) : <EmptyState>Everything is well stocked.</EmptyState>}
          </div>
        </section>
      </div>
    </section>
  );
}
