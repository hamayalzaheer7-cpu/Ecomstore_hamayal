import { useState } from "react";
import { Download, Printer, ShoppingBag, TrendingUp, Package, Receipt, Wallet, Landmark } from "lucide-react";
import SalesChart from "../Components/SalesChart";
import { useAllOrders } from "../hooks/useOrders";
import {
  PERIODS, STATUSES, periodRange, ordersInRange, summarize, productSales, salesSeries,
  downloadCsv, money, formatDate, orderDate, orderId, orderStatus, orderTotal, customerName, itemCount,
} from "../utils/orders";

function AdminReports() {
  const { orders, loading, error } = useAllOrders();
  const [period, setPeriod] = useState("month");
  const [custom, setCustom] = useState({ from: "", to: "" });

  const range = periodRange(period, custom);
  const selected = ordersInRange(orders, range);
  const stats = summarize(selected);
  const lifetime = summarize(orders);
  const products = productSales(selected);
  const series = salesSeries(selected, range);
  const maxUnits = products[0]?.units || 1;

  const label = PERIODS.find(([key]) => key === period)[1];
  const lastDay = range.to && new Date(range.to.getTime() - 1);
  const rangeText =
    range.from || range.to
      ? `${range.from ? formatDate(range.from) : "Start"} – ${lastDay ? formatDate(lastDay) : "Today"}`
      : "All orders to date";

  const exportCsv = () => {
    downloadCsv(`elan-report-${label.toLowerCase().replace(/\s+/g, "-")}.csv`, [
      ["ELAN STUDIO Sales Report", label, rangeText],
      [],
      ["Total orders", stats.orders],
      ["Cancelled orders", stats.cancelled],
      ["Sales (excl. cancelled)", stats.sales],
      ["Delivered sales", stats.delivered],
      ["Units sold", stats.units],
      ["All-time total sales", lifetime.sales],
      [],
      ["Product", "Category", "Units sold", "Orders", "Product revenue"],
      ...products.map((p) => [p.name, p.category, p.units, p.orders, p.revenue]),
      [],
      ["Order ID", "Date", "Customer", "Items", "Status", "Total"],
      ...selected.map((o) => [
        orderId(o), formatDate(orderDate(o)), customerName(o), itemCount(o), orderStatus(o), orderTotal(o),
      ]),
    ]);
  };

  const cards = [
    ["Total Sales", money(stats.sales), "Excluding cancelled orders", TrendingUp],
    ["Orders", stats.orders, `${stats.validOrders} active, ${stats.cancelled} cancelled`, ShoppingBag],
    ["Units Sold", stats.units, `${products.length} different products`, Package],
    ["Average Order", money(stats.average), "Per non-cancelled order", Receipt],
    ["Delivered Sales", money(stats.delivered), "Orders marked Delivered", Wallet],
    ["All-Time Sales", money(lifetime.sales), `${lifetime.validOrders} orders since launch`, Landmark],
  ];

  return (
    <main className="panel-page report-page">
      <header className="page-head">
        <div>
          <p>Analytics</p>
          <h1>Sales Report</h1>
          <span>{label}: {rangeText}</span>
        </div>
        <div className="page-actions no-print">
          <button className="btn btn-ghost" onClick={exportCsv} disabled={loading}>
            <Download size={16} /> Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => window.print()} disabled={loading}>
            <Printer size={16} /> Print / Save PDF
          </button>
        </div>
      </header>

      <div className="segmented no-print">
        {PERIODS.map(([key, text]) => (
          <button key={key} className={period === key ? "active" : ""} onClick={() => setPeriod(key)}>
            {text}
          </button>
        ))}
      </div>

      {period === "custom" && (
        <div className="date-range no-print">
          <label>From <input type="date" value={custom.from} max={custom.to || undefined}
            onChange={(e) => setCustom({ ...custom, from: e.target.value })} /></label>
          <label>To <input type="date" value={custom.to} min={custom.from || undefined}
            onChange={(e) => setCustom({ ...custom, to: e.target.value })} /></label>
        </div>
      )}

      {error && <p className="notice-error">{error}</p>}

      {loading ? (
        <p className="panel empty">Preparing report...</p>
      ) : (
        <>
          <section className="kpi-grid kpi-grid-3">
            {cards.map(([title, value, note, Icon]) => (
              <article className="kpi" key={title}>
                <span className="kpi-icon"><Icon size={20} /></span>
                <p>{title}</p>
                <h2>{value}</h2>
                <small>{note}</small>
              </article>
            ))}
          </section>

          <section className="panel">
            <div className="panel-head"><h2>Sales Trend</h2></div>
            <SalesChart data={series} />
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Product-wise Sales</h2>
              <span>Price × quantity, before coupons and shipping</span>
            </div>
            {products.length === 0 ? (
              <p className="empty">No products sold in this period.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>#</th><th>Product</th><th>Category</th><th>Units Sold</th><th>Orders</th><th>Revenue</th></tr>
                  </thead>
                  <tbody>
                    {products.map((p, index) => (
                      <tr key={p.key}>
                        <td>{index + 1}</td>
                        <td>
                          <div className="cell-product">
                            {p.image && <img src={p.image} alt="" />}
                            <strong>{p.name}</strong>
                          </div>
                        </td>
                        <td>{p.category}</td>
                        <td>
                          <div className="meter"><i style={{ width: `${(p.units / maxUnits) * 100}%` }} /></div>
                          {p.units}
                        </td>
                        <td>{p.orders}</td>
                        <td>{money(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-head"><h2>Order Status</h2></div>
            <div className="status-strip">
              {STATUSES.map((status) => (
                <div key={status}>
                  <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>
                  <strong>{selected.filter((o) => orderStatus(o) === status).length}</strong>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default AdminReports;
