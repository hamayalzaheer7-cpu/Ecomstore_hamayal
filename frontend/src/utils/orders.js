export const STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];
export const STEPS = ["Pending", "Processing", "Shipped", "Delivered"];

export const money = (value) =>
  `Rs. ${Math.round(Number(value) || 0).toLocaleString("en-PK")}`;

export const toDate = (value) => {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  if (value.seconds) return new Date(value.seconds * 1000);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const orderDate = (order) =>
  toDate(order.createdAt) || toDate(order.orderDate || order.date);

export const formatDate = (date, withTime = false) =>
  date
    ? date.toLocaleString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
        ...(withTime && { hour: "numeric", minute: "2-digit" }),
      })
    : "N/A";

export const orderId = (order) =>
  String(order.orderId || order.firestoreId || order.id || "");
export const orderTotal = (order) =>
  Number(
    order.total ?? order.grandTotal ?? order.totalAmount ?? order.amount ?? 0,
  );
export const orderStatus = (order) => order.status || "Pending";
export const isCancelled = (order) =>
  orderStatus(order).toLowerCase() === "cancelled";
export const orderItems = (order) => order.products || order.items || [];
export const customerName = (order) =>
  order.customer?.name || order.customerName || "Customer";
export const itemCount = (order) =>
  orderItems(order).reduce((sum, item) => sum + Number(item.quantity || 1), 0);

export const byNewest = (a, b) =>
  (orderDate(b)?.getTime() || 0) - (orderDate(a)?.getTime() || 0);

const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date, days) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export const PERIODS = [
  ["week", "This Week"],
  ["lastWeek", "Last Week"],
  ["month", "This Month"],
  ["lastMonth", "Last Month"],
  ["all", "All Time"],
  ["custom", "Custom"],
];

/* Returns { from, to } where `to` is exclusive. Weeks start on Monday. */
export function periodRange(period, custom = {}, now = new Date()) {
  const today = startOfDay(now);
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  const y = today.getFullYear();
  const m = today.getMonth();

  if (period === "week") return { from: monday, to: addDays(monday, 7) };
  if (period === "lastWeek") return { from: addDays(monday, -7), to: monday };
  if (period === "month")
    return { from: new Date(y, m, 1), to: new Date(y, m + 1, 1) };
  if (period === "lastMonth")
    return { from: new Date(y, m - 1, 1), to: new Date(y, m, 1) };
  if (period === "custom") {
    return {
      from: custom.from ? new Date(`${custom.from}T00:00:00`) : null,
      to: custom.to ? addDays(new Date(`${custom.to}T00:00:00`), 1) : null,
    };
  }
  return { from: null, to: null };
}

export function ordersInRange(orders, { from, to }) {
  if (!from && !to) return orders;
  return orders.filter((order) => {
    const date = orderDate(order);
    return date && (!from || date >= from) && (!to || date < to);
  });
}

/* Cancelled orders are counted separately and never included in sales. */
export function summarize(orders) {
  const valid = orders.filter((order) => !isCancelled(order));
  const sales = valid.reduce((sum, order) => sum + orderTotal(order), 0);
  const delivered = valid
    .filter((order) => orderStatus(order) === "Delivered")
    .reduce((sum, order) => sum + orderTotal(order), 0);

  return {
    orders: orders.length,
    validOrders: valid.length,
    cancelled: orders.length - valid.length,
    sales,
    delivered,
    units: valid.reduce((sum, order) => sum + itemCount(order), 0),
    average: valid.length ? sales / valid.length : 0,
  };
}

export function productSales(orders) {
  const map = new Map();

  orders
    .filter((order) => !isCancelled(order))
    .forEach((order) => {
      const seen = new Set();

      orderItems(order).forEach((item) => {
        const key = String(item.id ?? item.name);
        const row = map.get(key) || {
          key,
          name: item.name || "Product",
          category: item.category || "—",
          image: item.image || item.images?.[0] || "",
          units: 0,
          revenue: 0,
          orders: 0,
        };
        const quantity = Number(item.quantity || 1);
        row.units += quantity;
        row.revenue += Number(item.price || 0) * quantity;
        if (!seen.has(key)) row.orders += 1;
        seen.add(key);
        map.set(key, row);
      });
    });

  return [...map.values()].sort(
    (a, b) => b.units - a.units || b.revenue - a.revenue,
  );
}

/* Daily buckets for short ranges, monthly buckets for long ones. */
export function salesSeries(orders, range) {
  const dates = orders.map(orderDate).filter(Boolean);
  const now = new Date();
  const from =
    range.from || (dates.length ? new Date(Math.min(...dates)) : now);
  const to = range.to || addDays(startOfDay(now), 1);
  const monthly = (to - from) / 86400000 > 62;
  const keyOf = (d) =>
    `${d.getFullYear()}-${d.getMonth()}${monthly ? "" : `-${d.getDate()}`}`;

  const buckets = new Map();
  let cursor = monthly
    ? new Date(from.getFullYear(), from.getMonth(), 1)
    : startOfDay(from);

  while (cursor < to) {
    buckets.set(keyOf(cursor), {
      label: cursor.toLocaleDateString(
        "en-PK",
        monthly
          ? { month: "short", year: "2-digit" }
          : { day: "numeric", month: "short" },
      ),
      value: 0,
      count: 0,
    });
    cursor = monthly
      ? new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)
      : addDays(cursor, 1);
  }

  orders
    .filter((order) => !isCancelled(order))
    .forEach((order) => {
      const date = orderDate(order);
      const bucket = date && buckets.get(keyOf(date));
      if (bucket) {
        bucket.value += orderTotal(order);
        bucket.count += 1;
      }
    });

  return [...buckets.values()];
}

export function downloadCsv(filename, rows) {
  const cell = (value) => {
    let text = String(value ?? "");
    if (/^[=+\-@]/.test(text)) text = `'${text}`; // stop spreadsheet formula injection
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = rows.map((row) => row.map(cell).join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
