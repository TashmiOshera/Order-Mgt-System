import { useState } from "react";
import EmptyState from "../components/EmptyState.jsx";

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" });

export default function PaymentsPage({ orders, onSelectOrder, onUpdatePaymentStatus }) {
  const [activeStatus, setActiveStatus] = useState("unpaid");
  const [updatingOrderId, setUpdatingOrderId] = useState("");
  const [error, setError] = useState("");
  const unpaidOrders = orders.filter((order) => (order.paymentStatus || "unpaid") === "unpaid");
  const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
  const visibleOrders = activeStatus === "unpaid" ? unpaidOrders : paidOrders;
  const unpaidTotal = unpaidOrders.reduce((sum, order) => sum + order.total, 0);
  const paidTotal = paidOrders.reduce((sum, order) => sum + order.total, 0);

  const updateStatus = async (event, order) => {
    event.stopPropagation();
    setUpdatingOrderId(order._id);
    setError("");
    try {
      await onUpdatePaymentStatus(order._id, activeStatus === "unpaid" ? "paid" : "unpaid");
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setUpdatingOrderId("");
    }
  };

  return (
    <section className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <article className="rounded-2xl bg-white p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Unpaid invoices</p>
          <p className="mt-2 text-2xl font-bold text-amber-700">{unpaidOrders.length}</p>
          <p className="mt-1 text-lg font-bold text-amber-700">{currency.format(unpaidTotal)}</p>
          <p className="mt-1 text-sm text-muted">Total outstanding</p>
        </article>
        <article className="rounded-2xl bg-white p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Paid invoices</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">{paidOrders.length}</p>
          <p className="mt-1 text-lg font-bold text-emerald-700">{currency.format(paidTotal)}</p>
          <p className="mt-1 text-sm text-muted">Total paid</p>
        </article>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-bold">Invoice payments</h2>
            <p className="mt-1 text-sm text-muted">Track each shop invoice and update its payment status.</p>
          </div>
          <div aria-label="Payment status filter" className="flex rounded-xl bg-slate-100 p-1" role="group">
            {[
              { status: "unpaid", label: `Unpaid (${unpaidOrders.length})` },
              { status: "paid", label: `Paid (${paidOrders.length})` }
            ].map(({ status, label }) => (
              <button
                aria-pressed={activeStatus === status}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${activeStatus === status ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
                key={status}
                onClick={() => setActiveStatus(status)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{error}</p>}

        {!visibleOrders.length ? (
          <div className="mt-5">
            <EmptyState>{activeStatus === "unpaid" ? "There are no unpaid invoices." : "There are no paid invoices yet."}</EmptyState>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-muted">
                  <th className="pb-3 pr-4 font-semibold">Invoice number</th>
                  <th className="pb-3 pr-4 font-semibold">Date</th>
                  <th className="pb-3 pr-4 font-semibold">Shop name</th>
                  <th className="pb-3 pr-4 text-right font-semibold">Value</th>
                  <th className="pb-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleOrders.map((order) => (
                  <tr className="border-b border-slate-100 last:border-0" key={order._id}>
                    <td className="py-4 pr-4">
                      <button
                        className="font-bold text-brand hover:underline"
                        onClick={() => onSelectOrder(order._id)}
                        type="button"
                      >
                        {order.invoiceNumber || "Missing invoice number"}
                      </button>
                    </td>
                    <td className="py-4 pr-4 text-muted">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">{order.shopName}</td>
                    <td className="py-4 pr-4 text-right font-bold text-ink">{currency.format(order.total)}</td>
                    <td className="py-4 text-right">
                      <button
                        className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold transition disabled:cursor-wait disabled:opacity-60 ${activeStatus === "unpaid" ? "bg-emerald-600 text-white hover:bg-emerald-700" : "border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"}`}
                        disabled={updatingOrderId === order._id}
                        onClick={(event) => updateStatus(event, order)}
                        type="button"
                      >
                        {updatingOrderId === order._id
                          ? "Updating..."
                          : activeStatus === "unpaid"
                            ? "Mark as paid"
                            : "Mark as unpaid"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
