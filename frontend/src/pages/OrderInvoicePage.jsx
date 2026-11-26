import { useState } from "react";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" });

export default function OrderInvoicePage({ order, onBack, onUpdateInvoice, onUpdatePaymentStatus }) {
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [savingInvoice, setSavingInvoice] = useState(false);
  const [invoiceError, setInvoiceError] = useState("");
  const [updatingPayment, setUpdatingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState("");

  if (!order) return null;

  const saveInvoiceNumber = async (event) => {
    event.preventDefault();
    setSavingInvoice(true);
    setInvoiceError("");
    try {
      await onUpdateInvoice(order._id, invoiceNumber);
    } catch (error) {
      setInvoiceError(error.message);
    } finally {
      setSavingInvoice(false);
    }
  };

  const downloadPdf = async () => {
    setDownloadingPdf(true);
    setPdfError("");
    try {
      const { downloadInvoicePdf } = await import("../utils/pdfReports.js");
      await downloadInvoicePdf(order);
    } catch (error) {
      setPdfError(error.message || "Unable to download the invoice PDF.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const togglePaymentStatus = async () => {
    setUpdatingPayment(true);
    setPaymentError("");
    try {
      await onUpdatePaymentStatus(order._id, order.paymentStatus === "paid" ? "unpaid" : "paid");
    } catch (error) {
      setPaymentError(error.message);
    } finally {
      setUpdatingPayment(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-slate-50"
          onClick={onBack}
          type="button"
        >
          ← Back to {order.shopName} orders
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
            disabled={updatingPayment}
            onClick={togglePaymentStatus}
            type="button"
          >
            {updatingPayment
              ? "Updating..."
              : order.paymentStatus === "paid"
                ? "Mark as unpaid"
                : "Mark as paid"}
          </button>
          <button
            className="rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            disabled={downloadingPdf}
            onClick={downloadPdf}
            type="button"
          >
            {downloadingPdf ? "Preparing PDF..." : "Download invoice PDF"}
          </button>
        </div>
      </div>
      {pdfError && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{pdfError}</p>}
      {paymentError && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{paymentError}</p>}
      <article className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="bg-[#172033] px-6 py-7 text-white sm:px-10 sm:py-9">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-200">Tashmi and Kavisha</p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Accessories</h2>
              <p className="mt-1 text-sm text-slate-300">Sales invoice</p>
            </div>
            <div className="min-w-40 text-left sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">Invoice number</p>
              {order.invoiceNumber ? (
                <p className="mt-1 text-xl font-bold">{order.invoiceNumber}</p>
              ) : (
                <form className="mt-2 flex gap-2 sm:justify-end" onSubmit={saveInvoiceNumber}>
                  <input
                    className="min-w-0 rounded-lg border border-white/20 bg-white px-2.5 py-2 text-sm text-ink"
                    maxLength="60"
                    onChange={(event) => setInvoiceNumber(event.target.value)}
                    placeholder="Enter invoice no."
                    required
                    value={invoiceNumber}
                  />
                  <button className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-ink disabled:opacity-60" disabled={savingInvoice} type="submit">
                    {savingInvoice ? "Saving" : "Save"}
                  </button>
                </form>
              )}
              {invoiceError && <p className="mt-2 text-xs text-rose-200" role="alert">{invoiceError}</p>}
              <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {order.paymentStatus || "unpaid"}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-8 px-5 py-7 sm:px-10 sm:py-9">
          <div className="grid gap-5 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 sm:p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Billed to</p>
              <p className="mt-2 text-base font-bold text-ink">{order.shopName}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Invoice date</p>
              <p className="mt-2 text-sm font-semibold text-ink">
                {new Date(order.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wide text-muted">
                  <th className="pb-3 pr-4 font-semibold">Item name</th>
                  <th className="px-3 pb-3 font-semibold">Item code</th>
                  <th className="px-3 pb-3 text-right font-semibold">Unit price</th>
                  <th className="px-3 pb-3 text-right font-semibold">Qty</th>
                  <th className="pb-3 pl-3 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr className="border-b border-slate-100 last:border-0" key={`${order._id}-${item.itemCode}-${index}`}>
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-ink">{item.name}</p>
                    </td>
                    <td className="px-3 py-4 text-muted">{item.itemCode}</td>
                    <td className="px-3 py-4 text-right text-muted">{currency.format(item.unitPrice)}</td>
                    <td className="px-3 py-4 text-right text-muted">{item.quantity}</td>
                    <td className="py-4 pl-3 text-right font-semibold text-ink">{currency.format(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-5">
            <div className="w-full max-w-xs space-y-3">
              <div className="flex items-center justify-between text-sm text-muted">
                <span>Items</span>
                <span>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="font-bold text-ink">Total</span>
                <span className="text-xl font-bold text-brand">{currency.format(order.total)}</span>
              </div>
            </div>
          </div>
          <p className="border-t border-dashed border-slate-200 pt-5 text-center text-sm text-muted">
            Thank you for your order.
          </p>
        </div>
      </article>
    </section>
  );
}
