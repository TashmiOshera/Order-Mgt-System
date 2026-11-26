import { useCallback, useEffect, useState } from "react";
import DashboardPage from "./pages/DashboardPage.jsx";
import InventoryPage from "./pages/InventoryPage.jsx";
import OrderInvoicePage from "./pages/OrderInvoicePage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import PaymentsPage from "./pages/PaymentsPage.jsx";
import ShopOrdersPage from "./pages/ShopOrdersPage.jsx";
import ShopsPage from "./pages/ShopsPage.jsx";

const pageTitles = {
  dashboard: "Overview",
  inventory: "Inventory",
  orders: "Orders",
  shops: "Shops",
  payments: "Payments"
};
const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" });

async function api(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {})
    }
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request failed.");
  return result;
}

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [selectedShop, setSelectedShop] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [invoiceBackPage, setInvoiceBackPage] = useState("shopOrders");
  const [products, setProducts] = useState([]);
  const [salesByProductId, setSalesByProductId] = useState({});
  const [shops, setShops] = useState([]);
  const [orders, setOrders] = useState([]);
  const [connection, setConnection] = useState("Connecting...");
  const [notice, setNotice] = useState(null);
  const [editingProductId, setEditingProductId] = useState("");
  const [productFormVersion, setProductFormVersion] = useState(0);
  const [shopName, setShopName] = useState("");
  const [shopId, setShopId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [orderLines, setOrderLines] = useState([]);
  const [savingOrder, setSavingOrder] = useState(false);

  const notify = useCallback((message, type = "success") => {
    setNotice({ message, type });
    window.setTimeout(() => setNotice(null), 5000);
  }, []);

  const refresh = useCallback(async () => {
    const [nextProducts, nextShops, nextOrders, salesSummary] = await Promise.all([
      api("/api/products"),
      api("/api/shops"),
      api("/api/orders"),
      api("/api/orders/sales-summary")
    ]);
    setSalesByProductId(Object.fromEntries(salesSummary.map((sale) => [sale._id, sale.quantitySold])));
    setProducts(nextProducts);
    setShops(nextShops);
    setOrders(nextOrders);
  }, []);

  useEffect(() => {
    api("/api/health")
      .then((health) => setConnection(health.database === "connected" ? "Database connected" : "Database disconnected"))
      .catch(() => setConnection("Server unavailable"));
    refresh().catch((error) => notify(error.message, "error"));
  }, [notify, refresh]);

  const resetProductForm = () => {
    setEditingProductId("");
  };

  const submitProduct = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const image = formData.get("image");
    const hasImage = image instanceof File && image.size > 0;
    const payload = hasImage
      ? formData
      : JSON.stringify({
          itemCode: formData.get("itemCode"),
          name: formData.get("name"),
          quantity: Number(formData.get("quantity")),
          unitPrice: Number(formData.get("unitPrice"))
        });
    try {
      await api(editingProductId ? `/api/products/${editingProductId}` : "/api/products", {
        method: editingProductId ? "PUT" : "POST",
        body: payload,
        headers: hasImage ? {} : { "Content-Type": "application/json" }
      });
      notify(editingProductId ? "Inventory item updated." : "Inventory item added.");
      form.reset();
      resetProductForm();
      setProductFormVersion((version) => version + 1);
      await refresh();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  const editProduct = (product) => {
    setEditingProductId(product._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitShop = async (event) => {
    event.preventDefault();
    try {
      await api("/api/shops", { method: "POST", body: JSON.stringify({ name: shopName }) });
      setShopName("");
      notify("Shop added.");
      await refresh();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  const addOrderLine = () => {
    if (!products.length) {
      notify("Add an inventory item before creating an order.", "error");
      return;
    }
    setOrderLines((current) => [...current, { productId: "", quantity: "1" }]);
  };

  const updateOrderLine = (index, field, value) => {
    setOrderLines((current) => current.map((line, lineIndex) =>
      lineIndex === index ? { ...line, [field]: value } : line
    ));
  };

  const submitOrder = async (event) => {
    event.preventDefault();
    setSavingOrder(true);
    try {
      const createdOrder = await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          invoiceNumber,
          shopId,
          items: orderLines.map((line) => ({ productId: line.productId, quantity: Number(line.quantity) }))
        })
      });
      setShopId("");
      setInvoiceNumber("");
      setOrderLines([]);
      notify(`Order ${createdOrder.invoiceNumber} saved and stock deducted.`);
      await refresh();
    } catch (error) {
      notify(error.message, "error");
      await refresh();
    } finally {
      setSavingOrder(false);
    }
  };

  const updateInvoiceNumber = async (orderId, value) => {
    try {
      await api(`/api/orders/${orderId}/invoice-number`, {
        method: "PATCH",
        body: JSON.stringify({ invoiceNumber: value })
      });
      notify("Invoice number added to order history.");
      await refresh();
    } catch (error) {
      notify(error.message, "error");
      throw error;
    }
  };

  const updatePaymentStatus = async (orderId, paymentStatus) => {
    try {
      await api(`/api/orders/${orderId}/payment-status`, {
        method: "PATCH",
        body: JSON.stringify({ paymentStatus })
      });
      notify(`Invoice marked ${paymentStatus}.`);
      await refresh();
    } catch (error) {
      notify(error.message, "error");
      throw error;
    }
  };

  const downloadOrderHistory = () => {
    import("./utils/pdfReports.js")
      .then(({ downloadReport, formatCurrency }) => {
        const itemCount = orders.reduce(
          (sum, order) => sum + order.items.reduce((orderSum, item) => orderSum + item.quantity, 0),
          0
        );
        const orderValue = orders.reduce((sum, order) => sum + order.total, 0);

        return downloadReport({
          title: "Shop Order History Report",
          filename: "tashmi-kavisha-order-history",
          summary: [
            { label: "Orders", value: orders.length },
            { label: "Items ordered", value: itemCount },
            { label: "Order value", value: formatCurrency(orderValue) }
          ],
          columns: ["Invoice number", "Date", "Shop", "Ordered items", "Total"],
          rows: orders.map((order) => [
            order.invoiceNumber || "Missing",
            new Date(order.createdAt).toLocaleDateString(),
            order.shopName,
            order.items.map((item) => `${item.itemCode} - ${item.name} x ${item.quantity}`).join("\n"),
            formatCurrency(order.total)
          ])
        });
      })
      .catch((error) => notify(error.message, "error"));
  };

  const activeProduct = products.find((product) => product._id === editingProductId) || null;
  const selectedShopOrders = selectedShop
    ? orders.filter((order) => String(order.shop?._id || order.shop || order.shopName) === selectedShop.id)
    : [];
  const selectedOrder = orders.find((order) => order._id === selectedOrderId) || null;
  const activePageTitle = activePage === "shopOrders"
    ? `${selectedShop?.name || "Shop"} Orders`
    : activePage === "orderInvoice"
      ? "Order Invoice"
      : pageTitles[activePage];
  const orderTotal = orderLines.reduce((sum, line) => {
    const product = products.find((entry) => entry._id === line.productId);
    const quantity = Number(line.quantity);
    return sum + (product && Number.isSafeInteger(quantity) && quantity > 0 ? product.unitPrice * quantity : 0);
  }, 0);
  const connectionClass = connection === "Database connected"
    ? "bg-emerald-50 text-emerald-700"
    : connection === "Connecting..."
      ? "bg-amber-50 text-amber-700"
      : "bg-rose-50 text-rose-700";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-[#172033] px-5 py-6 text-white lg:min-h-screen">
        <a href="#" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-lg font-bold">O</span>
          <span>
            <span className="block text-xs font-bold tracking-wide">TASHMI AND KAVISHA</span>
            <span className="text-xs text-slate-400">Accessories Management System</span>
          </span>
        </a>
        <nav className="mt-9 flex gap-2 overflow-x-auto lg:flex-col" aria-label="Main navigation">
          {Object.entries(pageTitles).map(([page, title]) => (
            <button
              aria-current={
                activePage === page ||
                (["shopOrders", "orderInvoice"].includes(activePage) && page === "orders") ||
                (activePage === "orderInvoice" && invoiceBackPage === "payments" && page === "payments")
                  ? "page"
                  : undefined
              }
              className="tab-button whitespace-nowrap rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              key={page}
              onClick={() => setActivePage(page)}
            >
              {title}
            </button>
          ))}
        </nav>
        <div className="mt-10 hidden rounded-2xl border border-white/10 bg-white/5 p-4 lg:block">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Inventory tip</p>
          <p className="mt-2 text-sm leading-6 text-slate-200">Orders automatically reduce available stock when they are saved.</p>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted">
              {new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{activePageTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${connectionClass}`}>{connection}</span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-sm font-bold text-brand shadow-card">AD</span>
          </div>
        </header>

        {notice && (
          <div className={`mb-5 rounded-xl px-4 py-3 text-sm font-medium ${notice.type === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`} role="status">
            {notice.message}
          </div>
        )}

        {activePage === "dashboard" && (
          <DashboardPage
            onExportError={(message) => notify(message, "error")}
            products={products}
            orders={orders}
            salesByProductId={salesByProductId}
          />
        )}
        {activePage === "inventory" && (
          <InventoryPage
            editingProduct={activeProduct}
            onCancelEdit={resetProductForm}
            onEdit={editProduct}
            onSave={submitProduct}
            products={products}
            formResetKey={productFormVersion}
            onExportError={(message) => notify(message, "error")}
          />
        )}
        {activePage === "orders" && (
          <OrdersPage
            onAddLine={addOrderLine}
            onRemoveLine={(index) => setOrderLines((current) => current.filter((_, lineIndex) => lineIndex !== index))}
            onShopChange={setShopId}
            onSubmit={submitOrder}
            onUpdateLine={updateOrderLine}
            orderLines={orderLines}
            orders={orders}
            products={products}
            savingOrder={savingOrder}
            invoiceNumber={invoiceNumber}
            onInvoiceNumberChange={setInvoiceNumber}
            shopId={shopId}
            shops={shops}
            total={currency.format(orderTotal)}
            onDownloadHistory={downloadOrderHistory}
            onSelectShop={(shop) => {
              setSelectedShop(shop);
              setActivePage("shopOrders");
            }}
          />
        )}
        {activePage === "shopOrders" && selectedShop && (
          <ShopOrdersPage
            name={selectedShop.name}
            onBack={() => setActivePage("orders")}
            onSelectOrder={(orderId) => {
              setSelectedOrderId(orderId);
              setInvoiceBackPage("shopOrders");
              setActivePage("orderInvoice");
            }}
            orders={selectedShopOrders}
          />
        )}
        {activePage === "orderInvoice" && selectedOrder && (
          <OrderInvoicePage
            onBack={() => setActivePage(invoiceBackPage)}
            onUpdateInvoice={updateInvoiceNumber}
            onUpdatePaymentStatus={updatePaymentStatus}
            order={selectedOrder}
          />
        )}
        {activePage === "payments" && (
          <PaymentsPage
            onSelectOrder={(orderId) => {
              setSelectedOrderId(orderId);
              setInvoiceBackPage("payments");
              setActivePage("orderInvoice");
            }}
            onUpdatePaymentStatus={updatePaymentStatus}
            orders={orders}
          />
        )}
        {activePage === "shops" && (
          <ShopsPage name={shopName} onNameChange={setShopName} onSubmit={submitShop} shops={shops} />
        )}
        <footer className="mt-10 border-t border-slate-200 py-5 text-center text-xs text-muted">Tashmi and Kavisha Accessories Management System</footer>
      </main>
    </div>
  );
}

export default App;
