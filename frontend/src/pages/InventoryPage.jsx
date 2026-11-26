import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import ProductImage from "../components/ProductImage.jsx";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" });

function ProductImageField({ imageUrl }) {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    setImageFile(null);
  }, [imageUrl]);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  return (
    <div>
      <label className="block text-sm font-semibold" htmlFor="product-image">Item image</label>
      <div className="mt-2 flex items-center gap-3">
        <ProductImage alt="Selected item" className="h-16 w-16 shrink-0 rounded-xl" src={previewUrl || imageUrl} />
        <input
          accept="image/jpeg,image/png,image/webp"
          className="min-w-0 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-normal"
          id="product-image"
          name="image"
          onChange={(event) => setImageFile(event.target.files?.[0] || null)}
          type="file"
        />
      </div>
      <p className="mt-1.5 text-xs text-muted">JPEG, PNG or WebP. Maximum 5 MB.</p>
    </div>
  );
}

export default function InventoryPage({ products, editingProduct, onEdit, onSave, onCancelEdit, formResetKey, onExportError }) {
  const [search, setSearch] = useState("");
  const filteredProducts = products.filter((product) =>
    `${product.itemCode} ${product.name}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const totalUnits = products.reduce((sum, product) => sum + product.quantity, 0);
  const totalValue = products.reduce((sum, product) => sum + product.quantity * product.unitPrice, 0);

  const downloadInventory = async () => {
    try {
      const { downloadReport, formatCurrency } = await import("../utils/pdfReports.js");
      await downloadReport({
        title: "Current Inventory & Stock Report",
        filename: "tashmi-kavisha-inventory",
        summary: [
          { label: "Products", value: products.length },
          { label: "Units in stock", value: totalUnits },
          { label: "Stock value", value: formatCurrency(totalValue) }
        ],
        columns: ["Item code", "Item name", "Quantity", "Unit price", "Stock value"],
        rows: products.map((product) => [
          product.itemCode,
          product.name,
          String(product.quantity),
          formatCurrency(product.unitPrice),
          formatCurrency(product.quantity * product.unitPrice)
        ])
      });
    } catch (error) {
      onExportError(error.message);
    }
  };

  return (
    <section className="grid gap-6 xl:grid-cols-[350px_1fr]">
      <section className="h-fit rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <div className="mb-5">
          <h2 className="font-bold">{editingProduct ? "Edit inventory item" : "Add inventory item"}</h2>
          <p className="mt-1 text-sm text-muted">Enter the item details and available quantity.</p>
        </div>
        <form className="space-y-4" key={`${editingProduct?._id || "new"}-${formResetKey}`} onSubmit={onSave}>
          <ProductImageField imageUrl={editingProduct?.imageUrl} key={editingProduct?._id || `new-${formResetKey}`} />
          <label className="block text-sm font-semibold">Item code
            <input className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" defaultValue={editingProduct?.itemCode || ""} maxLength="40" name="itemCode" placeholder="e.g. ITEM-001" required />
          </label>
          <label className="block text-sm font-semibold">Item name
            <input className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" defaultValue={editingProduct?.name || ""} maxLength="120" name="name" placeholder="e.g. Black tea 250g" required />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-semibold">Quantity
              <input className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" defaultValue={editingProduct?.quantity ?? ""} min="0" name="quantity" required step="1" type="number" />
            </label>
            <label className="block text-sm font-semibold">Unit price
              <input className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-normal" defaultValue={editingProduct?.unitPrice ?? ""} min="0" name="unitPrice" required step="0.01" type="number" />
            </label>
          </div>
          <button className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700">
            {editingProduct ? "Save changes" : "Add item"}
          </button>
          {editingProduct && (
            <button className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50" onClick={onCancelEdit} type="button">
              Cancel edit
            </button>
          )}
        </form>
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-bold">Inventory</h2>
            <p className="mt-1 text-sm text-muted">Manage items and current stock</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <input className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:w-64" onChange={(event) => setSearch(event.target.value)} placeholder="Search code or item name" value={search} />
            <button className="rounded-xl border border-brand px-4 py-2.5 text-sm font-bold text-brand transition hover:bg-indigo-50" onClick={downloadInventory} type="button">
              Download stock PDF
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          {filteredProducts.length ? (
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-muted">
                  <th className="pb-3 pr-4 font-semibold">Image</th>
                  <th className="pb-3 pr-4 font-semibold">Item</th>
                  <th className="pb-3 pr-4 font-semibold">Item code</th>
                  <th className="pb-3 pr-4 font-semibold">In stock</th>
                  <th className="pb-3 pr-4 text-right font-semibold">Unit price</th>
                  <th className="pb-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr className="border-b border-slate-50 last:border-0" key={product._id}>
                    <td className="py-3 pr-4">
                      <ProductImage alt={product.name} className="h-11 w-11 rounded-lg" src={product.imageUrl} />
                    </td>
                    <td className="py-4 pr-4 font-semibold">{product.name}</td>
                    <td className="py-4 pr-4 text-muted">{product.itemCode}</td>
                    <td className="py-4 pr-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.quantity <= 5 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                        {product.quantity} units
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-right">{currency.format(product.unitPrice)}</td>
                    <td className="py-4 text-right">
                      <button className="font-semibold text-brand hover:underline" onClick={() => onEdit(product)}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState>{search ? "No items match that search." : "No inventory items yet. Add your first item."}</EmptyState>}
        </div>
      </section>
    </section>
  );
}
