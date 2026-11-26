import ProductImage from "../components/ProductImage.jsx";
import ShopOrderHistory from "../components/ShopOrderHistory.jsx";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" });

export default function OrdersPage({
  products,
  shops,
  orders,
  shopId,
  invoiceNumber,
  orderLines,
  savingOrder,
  onShopChange,
  onInvoiceNumberChange,
  onAddLine,
  onUpdateLine,
  onRemoveLine,
  onSubmit,
  total,
  onDownloadHistory,
  onSelectShop
}) {
  return (
    <section className="grid gap-6 xl:grid-cols-[390px_1fr]">
      <section className="h-fit rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <div className="mb-5">
          <h2 className="font-bold">Create shop order</h2>
          <p className="mt-1 text-sm text-muted">Choose a shop and the items it ordered.</p>
        </div>
        <form className="space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm font-semibold">Invoice number
            <input
              autoComplete="off"
              className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal"
              maxLength="60"
              onChange={(event) => onInvoiceNumberChange(event.target.value)}
              placeholder="Enter invoice number"
              required
              value={invoiceNumber}
            />
          </label>
          <label className="block text-sm font-semibold">Shop
            <select className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal" onChange={(event) => onShopChange(event.target.value)} required value={shopId}>
              <option value="">Select a shop</option>
              {shops.map((shop) => <option key={shop._id} value={shop._id}>{shop.name}</option>)}
            </select>
          </label>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold">Order items</label>
              <button className="text-sm font-bold text-brand hover:underline" onClick={onAddLine} type="button">+ Add item</button>
            </div>
            <div className="space-y-3">
              {orderLines.map((line, index) => {
                const selectedElsewhere = new Set(
                  orderLines
                    .filter((_, lineIndex) => lineIndex !== index)
                    .map((orderLine) => orderLine.productId)
                    .filter(Boolean)
                );
                const product = products.find((entry) => entry._id === line.productId);

                return (
                  <div className="grid grid-cols-[1fr_86px_36px] gap-2" key={index}>
                    <select
                      aria-label="Select item code"
                      className="min-w-0 rounded-xl border border-slate-200 bg-white px-2.5 py-3 text-xs"
                      onChange={(event) => {
                        onUpdateLine(index, "productId", event.target.value);
                      }}
                      required
                      value={line.productId}
                    >
                      <option value="">Select item</option>
                      {products.map((item) => (
                        <option disabled={item.quantity === 0 || (selectedElsewhere.has(item._id) && item._id !== line.productId)} key={item._id} value={item._id}>
                          {item.itemCode} - {item.name} ({item.quantity} available)
                        </option>
                      ))}
                    </select>
                    <input aria-label="Quantity" className="w-full rounded-xl border border-slate-200 px-2.5 py-3 text-sm" min="1" onChange={(event) => onUpdateLine(index, "quantity", event.target.value)} required step="1" type="number" value={line.quantity} />
                    <button aria-label="Remove item" className="rounded-xl border border-slate-200 text-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600" onClick={() => onRemoveLine(index)} type="button">×</button>
                    {product && (
                      <div className="col-span-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                        <ProductImage alt={product.name} className="h-14 w-14 shrink-0 rounded-lg" src={product.imageUrl} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{product.name}</p>
                          <p className="mt-1 text-xs text-muted">Code: {product.itemCode} · {currency.format(product.unitPrice)} each · {product.quantity} in stock</p>
                        </div>
                        <p className="text-sm font-bold">{currency.format(product.unitPrice * Number(line.quantity || 0))}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm font-semibold text-muted">Order total</span>
            <span className="text-lg font-bold">{total}</span>
          </div>
          <button className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60" disabled={savingOrder} type="submit">
            {savingOrder ? "Saving order..." : "Save order & deduct stock"}
          </button>
        </form>
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <div className="mb-5">
          <h2 className="font-bold">Order history</h2>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">Latest 100 recorded orders</p>
            <button className="rounded-xl border border-brand px-4 py-2.5 text-sm font-bold text-brand transition hover:bg-indigo-50" onClick={onDownloadHistory} type="button">
              Download order history PDF
            </button>
          </div>
        </div>
        <ShopOrderHistory orders={orders} onSelectShop={onSelectShop} />
      </section>
    </section>
  );
}
