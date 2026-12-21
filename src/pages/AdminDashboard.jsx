import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Clock,
  TrendingUp,
  Image,
  Tag,
  Truck,
  CheckCircle,
  XCircle,
  CalendarDays,
  ArrowUpRight,
  BarChart3,
  Activity,
} from "lucide-react";
import { Link } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../Config/firebase";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

const COLORS = ["#3d5a4c", "#8da58a", "#c4d4b9", "#d9a86c", "#d98c83"];

const formatMoney = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-PK", {
    maximumFractionDigits: 0,
  })}`;

const getOrderDate = (order) => {
  const value = order.createdAt || order.orderDate || order.date;

  if (!value) return null;

  if (typeof value.toDate === "function") {
    return value.toDate();
  }

  if (value.seconds) {
    return new Date(value.seconds * 1000);
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const getOrderTotal = (order) =>
  Number(
    order.total ?? order.grandTotal ?? order.totalAmount ?? order.amount ?? 0,
  );

const getProducts = (order) => order.products || order.items || [];

const getProductName = (product) =>
  product.name || product.title || "Unnamed Product";

const getProductQuantity = (product) => Number(product.quantity || 1);

const getProductPrice = (product) =>
  Number(product.price ?? product.salePrice ?? product.unitPrice ?? 0);

const isCancelled = (order) =>
  String(order.status || "Pending").toLowerCase() === "cancelled";

const getRangeStart = (range) => {
  const now = new Date();
  const start = new Date(now);

  if (range === "week") {
    const day = start.getDay();
    const difference = day === 0 ? 6 : day - 1;
    start.setDate(start.getDate() - difference);
  } else if (range === "month") {
    start.setDate(1);
  } else {
    start.setMonth(0, 1);
  }

  start.setHours(0, 0, 0, 0);
  return start;
};

// Creates chart labels for the selected reporting period
const createTrendData = (orders, range) => {
  const now = new Date();
  const buckets = [];

  if (range === "week") {
    const start = getRangeStart("week");

    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);

      buckets.push({
        key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        revenue: 0,
        orders: 0,
      });
    }
  } else if (range === "month") {
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    for (let i = 1; i <= days; i++) {
      buckets.push({
        key: `day-${i}`,
        label: String(i),
        revenue: 0,
        orders: 0,
      });
    }
  } else {
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), i, 1);

      buckets.push({
        key: `month-${i}`,
        label: date.toLocaleDateString("en-US", { month: "short" }),
        revenue: 0,
        orders: 0,
      });
    }
  }

  orders.forEach((order) => {
    const date = getOrderDate(order);
    if (!date) return;

    let key;

    if (range === "week") {
      key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    } else if (range === "month") {
      if (
        date.getMonth() !== now.getMonth() ||
        date.getFullYear() !== now.getFullYear()
      ) {
        return;
      }
      key = `day-${date.getDate()}`;
    } else {
      if (date.getFullYear() !== now.getFullYear()) return;
      key = `month-${date.getMonth()}`;
    }

    const bucket = buckets.find((item) => item.key === key);

    if (bucket) {
      bucket.orders += 1;

      if (!isCancelled(order)) {
        bucket.revenue += getOrderTotal(order);
      }
    }
  });

  return buckets;
};

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("week");
  const [fetchError, setFetchError] = useState("");

  // Firebase live data
  useEffect(() => {
    let productsLoaded = false;
    let ordersLoaded = false;

    const checkLoading = () => {
      if (productsLoaded && ordersLoaded) {
        setLoading(false);
      }
    };

    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setProducts(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })),
        );
        productsLoaded = true;
        checkLoading();
      },
      (error) => {
        console.error("Products fetch error:", error);
        setFetchError("Unable to load some dashboard data.");
        productsLoaded = true;
        checkLoading();
      },
    );

    const unsubscribeOrders = onSnapshot(
      collection(db, "orders"),
      (snapshot) => {
        setOrders(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })),
        );
        ordersLoaded = true;
        checkLoading();
      },
      (error) => {
        console.error("Orders fetch error:", error);
        setFetchError("Unable to load some dashboard data.");
        ordersLoaded = true;
        checkLoading();
      },
    );

    return () => {
      unsubscribeProducts();
      unsubscribeOrders();
    };
  }, []);

  // Main statistics
  const stats = useMemo(() => {
    const validOrders = orders.filter((order) => !isCancelled(order));

    const pending = orders.filter(
      (order) => String(order.status || "Pending").toLowerCase() === "pending",
    ).length;

    const delivered = orders.filter(
      (order) => String(order.status || "").toLowerCase() === "delivered",
    ).length;

    const shipped = orders.filter(
      (order) => String(order.status || "").toLowerCase() === "shipped",
    ).length;

    const cancelled = orders.filter(isCancelled).length;

    const revenue = validOrders.reduce(
      (total, order) => total + getOrderTotal(order),
      0,
    );

    return {
      totalOrders: orders.length,
      pending,
      delivered,
      shipped,
      cancelled,
      revenue,
    };
  }, [orders]);

  // Weekly, monthly and yearly report
  const report = useMemo(() => {
    const start = getRangeStart(range);
    const end = new Date();

    const filteredOrders = orders.filter((order) => {
      const date = getOrderDate(order);
      return date && date >= start && date <= end;
    });

    const validOrders = filteredOrders.filter((order) => !isCancelled(order));

    const revenue = validOrders.reduce(
      (total, order) => total + getOrderTotal(order),
      0,
    );

    const productSales = {};

    validOrders.forEach((order) => {
      getProducts(order).forEach((product) => {
        const name = getProductName(product);
        const quantity = getProductQuantity(product);
        const price = getProductPrice(product);

        if (!productSales[name]) {
          productSales[name] = {
            name,
            quantity: 0,
            revenue: 0,
          };
        }

        productSales[name].quantity += quantity;
        productSales[name].revenue += price * quantity;
      });
    });

    const bestProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    return {
      orderCount: filteredOrders.length,
      revenue,
      bestProducts,
    };
  }, [orders, range]);

  // Revenue and orders trend
  const trendData = useMemo(
    () => createTrendData(orders, range),
    [orders, range],
  );

  // Order status chart
  const statusData = useMemo(() => {
    const statuses = [
      { name: "Pending", value: 0 },
      { name: "Processing", value: 0 },
      { name: "Shipped", value: 0 },
      { name: "Delivered", value: 0 },
      { name: "Cancelled", value: 0 },
      { name: "Other", value: 0 },
    ];

    orders.forEach((order) => {
      const status = String(order.status || "Pending").toLowerCase();

      const matched = statuses.find(
        (item) => item.name.toLowerCase() === status,
      );

      if (matched) {
        matched.value += 1;
      } else {
        statuses.find((item) => item.name === "Other").value += 1;
      }
    });

    return statuses.filter((item) => item.value > 0);
  }, [orders]);

  // Recent orders
  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => {
        const dateA = getOrderDate(a)?.getTime() || 0;
        const dateB = getOrderDate(b)?.getTime() || 0;
        return dateB - dateA;
      })
      .slice(0, 5);
  }, [orders]);

  const rangeLabel =
    range === "week"
      ? "This Week"
      : range === "month"
        ? "This Month"
        : "This Year";

  const maxProductSales = Math.max(
    ...report.bestProducts.map((product) => product.quantity),
    1,
  );

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e6ebe5",
    borderRadius: "18px",
    padding: "22px",
    minWidth: 0,
    boxShadow: "0 5px 20px rgba(61,90,76,0.04)",
  };

  const iconStyle = {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    background: "#eaf0e5",
    color: "#3d5a4c",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "16px",
  };

  const chartTitleStyle = {
    color: "#3d5a4c",
    fontSize: "17px",
    fontWeight: "700",
    margin: "0 0 5px",
  };

  const chartSubtitleStyle = {
    color: "#89918a",
    fontSize: "12px",
    margin: 0,
  };

  const tooltipStyle = {
    borderRadius: "12px",
    border: "1px solid #e6ebe5",
    boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
    fontSize: "12px",
  };

  return (
    <main className="admin-dashboard-content">
      {/* Welcome */}
      <section className="admin-welcome">
        <div>
          <p>ÉLAN STUDIO / ADMINISTRATION</p>
          <h1>Store Overview</h1>
          <span>
            Monitor your store performance, sales and customer orders.
          </span>
        </div>

        <div className="admin-welcome-icon">
          <LayoutDashboard size={42} />
        </div>
      </section>

      {fetchError && (
        <p style={{ color: "#b45309", margin: "15px 0" }}>{fetchError}</p>
      )}

      {/* Main Statistics */}
      <section className="admin-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Package />
          </div>
          <p>Total Products</p>
          <h2>{loading ? "..." : products.length}</h2>
          <span>Products in your store</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <ShoppingBag />
          </div>
          <p>Total Orders</p>
          <h2>{loading ? "..." : stats.totalOrders}</h2>
          <span>All received orders</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Clock />
          </div>
          <p>Pending Orders</p>
          <h2>{loading ? "..." : stats.pending}</h2>
          <span>Orders waiting for action</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <TrendingUp />
          </div>
          <p>Total Sales</p>
          <h2>{loading ? "..." : formatMoney(stats.revenue)}</h2>
          <span>Excluding cancelled orders</span>
        </div>
      </section>

      {/* Order Status Overview */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
          margin: "28px 0",
        }}
      >
        <div style={cardStyle}>
          <div style={iconStyle}>
            <CheckCircle size={22} />
          </div>
          <p style={{ color: "#778078", margin: "0 0 8px" }}>
            Delivered Orders
          </p>
          <h2 style={{ margin: 0, color: "#3d5a4c" }}>
            {loading ? "..." : stats.delivered}
          </h2>
        </div>

        <div style={cardStyle}>
          <div style={iconStyle}>
            <Truck size={22} />
          </div>
          <p style={{ color: "#778078", margin: "0 0 8px" }}>Shipped Orders</p>
          <h2 style={{ margin: 0, color: "#3d5a4c" }}>
            {loading ? "..." : stats.shipped}
          </h2>
        </div>

        <div style={cardStyle}>
          <div style={iconStyle}>
            <XCircle size={22} />
          </div>
          <p style={{ color: "#778078", margin: "0 0 8px" }}>
            Cancelled Orders
          </p>
          <h2 style={{ margin: 0, color: "#3d5a4c" }}>
            {loading ? "..." : stats.cancelled}
          </h2>
        </div>
      </section>

      {/* Business Analytics */}
      <section style={{ margin: "38px 0" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginBottom: "22px",
          }}
        >
          <div>
            <p
              style={{
                color: "#81917f",
                letterSpacing: "2px",
                fontSize: "11px",
                margin: "0 0 5px",
              }}
            >
              BUSINESS ANALYTICS
            </p>
            <h2 style={{ color: "#3d5a4c", margin: "5px 0" }}>
              Sales & Performance
            </h2>
            <span style={{ color: "#89918a", fontSize: "13px" }}>
              Visual insights into your store performance.
            </span>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {[
              { value: "week", label: "This Week" },
              { value: "month", label: "This Month" },
              { value: "year", label: "This Year" },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setRange(item.value)}
                style={{
                  border: "1px solid #dce5da",
                  borderRadius: "9px",
                  padding: "10px 14px",
                  cursor: "pointer",
                  background: range === item.value ? "#3d5a4c" : "#ffffff",
                  color: range === item.value ? "#ffffff" : "#3d5a4c",
                  fontWeight: "600",
                  transition: "0.2s",
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Report Summary */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
            marginBottom: "20px",
          }}
        >
          <div style={cardStyle}>
            <div style={iconStyle}>
              <CalendarDays size={22} />
            </div>
            <p style={{ color: "#778078", margin: "0 0 8px" }}>
              {rangeLabel} Orders
            </p>
            <h2 style={{ fontSize: "28px", color: "#3d5a4c", margin: 0 }}>
              {loading ? "..." : report.orderCount}
            </h2>
            <span style={{ color: "#89918a", fontSize: "12px" }}>
              Orders received in this period
            </span>
          </div>

          <div style={cardStyle}>
            <div style={iconStyle}>
              <TrendingUp size={22} />
            </div>
            <p style={{ color: "#778078", margin: "0 0 8px" }}>
              {rangeLabel} Revenue
            </p>
            <h2 style={{ fontSize: "28px", color: "#3d5a4c", margin: 0 }}>
              {loading ? "..." : formatMoney(report.revenue)}
            </h2>
            <span style={{ color: "#89918a", fontSize: "12px" }}>
              Excluding cancelled orders
            </span>
          </div>
        </div>

        {/* Graph 1: Revenue Trend */}
        <div style={{ ...cardStyle, marginBottom: "20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "20px",
            }}
          >
            <div>
              <h3 style={chartTitleStyle}>Sales Revenue Trend</h3>
              <p style={chartSubtitleStyle}>
                Revenue performance · {rangeLabel}
              </p>
            </div>
            <div style={{ ...iconStyle, margin: 0 }}>
              <TrendingUp size={21} />
            </div>
          </div>

          <div style={{ width: "100%", height: 280 }}>
            {loading ? (
              <p>Loading chart...</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData}
                  margin={{ top: 10, right: 10, left: 5, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="revenueGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#6f8f6a"
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="95%"
                        stopColor="#6f8f6a"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="4 5"
                    vertical={false}
                    stroke="#edf0eb"
                  />

                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#89918a", fontSize: 11 }}
                    dy={10}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#89918a", fontSize: 11 }}
                    tickFormatter={(value) =>
                      value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value
                    }
                    width={45}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [formatMoney(value), "Revenue"]}
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3d5a4c"
                    strokeWidth={3}
                    fill="url(#revenueGradient)"
                    activeDot={{
                      r: 6,
                      stroke: "#ffffff",
                      strokeWidth: 3,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Graph 2 and Graph 4 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
            marginBottom: "20px",
          }}
        >
          {/* Graph 2: Order Status Donut */}
          <div style={cardStyle}>
            <div style={{ marginBottom: "15px" }}>
              <h3 style={chartTitleStyle}>Order Status Distribution</h3>
              <p style={chartSubtitleStyle}>Overview of all customer orders</p>
            </div>

            {loading ? (
              <p>Loading chart...</p>
            ) : orders.length === 0 ? (
              <div style={{ textAlign: "center", padding: "45px 10px" }}>
                <ShoppingBag size={35} color="#81917f" />
                <p style={{ color: "#89918a" }}>No orders available yet.</p>
              </div>
            ) : (
              <>
                <div
                  style={{ width: "100%", height: 235, position: "relative" }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={92}
                        paddingAngle={4}
                        cornerRadius={5}
                      >
                        {statusData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                            stroke="none"
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value, name) => [value, name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      textAlign: "center",
                      pointerEvents: "none",
                    }}
                  >
                    <strong
                      style={{
                        fontSize: "28px",
                        color: "#3d5a4c",
                        display: "block",
                      }}
                    >
                      {orders.length}
                    </strong>
                    <span style={{ color: "#89918a", fontSize: "11px" }}>
                      Total Orders
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: "12px",
                    marginTop: "8px",
                  }}
                >
                  {statusData.map((item, index) => (
                    <div
                      key={item.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "11px",
                        color: "#66736a",
                      }}
                    >
                      <span
                        style={{
                          width: "9px",
                          height: "9px",
                          borderRadius: "50%",
                          background: COLORS[index % COLORS.length],
                        }}
                      />
                      {item.name} ({item.value})
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Graph 4: Orders Activity */}
          <div style={cardStyle}>
            <div style={{ marginBottom: "15px" }}>
              <h3 style={chartTitleStyle}>Orders Activity</h3>
              <p style={chartSubtitleStyle}>Number of orders · {rangeLabel}</p>
            </div>

            <div style={{ width: "100%", height: 275 }}>
              {loading ? (
                <p>Loading chart...</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={trendData}
                    margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 5"
                      vertical={false}
                      stroke="#edf0eb"
                    />

                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#89918a", fontSize: 10 }}
                      interval={range === "month" ? 4 : 0}
                    />

                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#89918a", fontSize: 11 }}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value) => [value, "Orders"]}
                    />

                    <Bar
                      dataKey="orders"
                      fill="#8da58a"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Graph 3: Top Selling Products */}
        <div style={cardStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "20px",
            }}
          >
            <div>
              <h3 style={chartTitleStyle}>Top Selling Products</h3>
              <p style={chartSubtitleStyle}>
                Best-performing products · {rangeLabel}
              </p>
            </div>
            <div style={{ ...iconStyle, margin: 0 }}>
              <BarChart3 size={22} />
            </div>
          </div>

          {loading ? (
            <p>Loading product sales...</p>
          ) : report.bestProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "30px 10px" }}>
              <Package size={35} color="#81917f" />
              <h3 style={{ color: "#3d5a4c" }}>No Product Sales Yet</h3>
              <p style={{ color: "#89918a" }}>
                Product sales will appear here after orders are placed.
              </p>
            </div>
          ) : (
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={report.bestProducts}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="4 5"
                    horizontal={false}
                    stroke="#edf0eb"
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#89918a", fontSize: 11 }}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#52685a", fontSize: 11 }}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value, name, props) => {
                      if (name === "quantity") {
                        return [`${value} units`, "Units Sold"];
                      }
                      return [formatMoney(props.payload.revenue), "Revenue"];
                    }}
                  />

                  <Bar
                    dataKey="quantity"
                    fill="#6f8f6a"
                    radius={[0, 7, 7, 0]}
                    maxBarSize={25}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <p style={{ color: "#89918a", fontSize: "11px", marginTop: "12px" }}>
            Sales are calculated from product quantities and prices stored in
            your orders. Cancelled orders are excluded.
          </p>
        </div>
      </section>

      {/* Product-wise Sales Summary */}
      <section style={{ ...cardStyle, marginBottom: "35px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "15px",
          }}
        >
          <div>
            <p
              style={{
                color: "#81917f",
                fontSize: "11px",
                letterSpacing: "2px",
              }}
            >
              PRODUCT PERFORMANCE
            </p>
            <h2 style={{ color: "#3d5a4c", margin: "5px 0" }}>
              Product Sales Summary
            </h2>
          </div>
          <Activity color="#6f8f6a" size={26} />
        </div>

        {loading ? (
          <p>Loading product sales...</p>
        ) : report.bestProducts.length === 0 ? (
          <p style={{ color: "#89918a", padding: "20px 0" }}>
            No product sales available for this period.
          </p>
        ) : (
          report.bestProducts.map((product, index) => (
            <div
              key={product.name}
              style={{
                padding: "15px 0",
                borderBottom: "1px solid #edf0eb",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                  flexWrap: "wrap",
                  marginBottom: "9px",
                }}
              >
                <div>
                  <strong style={{ color: "#3d5a4c" }}>
                    {index + 1}. {product.name}
                  </strong>
                  <p
                    style={{
                      color: "#89918a",
                      fontSize: "12px",
                      margin: "5px 0 0",
                    }}
                  >
                    {product.quantity} units sold
                  </p>
                </div>

                <strong style={{ color: "#3d5a4c" }}>
                  {formatMoney(product.revenue)}
                </strong>
              </div>

              <div
                style={{
                  height: "7px",
                  background: "#edf1e9",
                  borderRadius: "20px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${(product.quantity / maxProductSales) * 100}%`,
                    background: "#6f8f6a",
                    borderRadius: "20px",
                  }}
                />
              </div>
            </div>
          ))
        )}
      </section>

      {/* Quick Actions */}
      <section className="admin-quick-section">
        <div className="admin-section-heading">
          <div>
            <p>STORE MANAGEMENT</p>
            <h2>Quick Actions</h2>
          </div>
        </div>

        <div className="admin-quick-grid">
          <Link to="/admin/products" className="admin-quick-card">
            <Package size={25} />
            <h3>Manage Products</h3>
            <p>Add new products, edit details or remove products.</p>
            <span>Open Products →</span>
          </Link>

          <Link to="/admin/homepage" className="admin-quick-card">
            <Image size={25} />
            <h3>Edit Homepage</h3>
            <p>Update homepage text, banners, images and sections.</p>
            <span>Open Homepage Editor →</span>
          </Link>

          <Link to="/admin/orders" className="admin-quick-card">
            <ShoppingBag size={25} />
            <h3>Manage Orders</h3>
            <p>View customer orders and update delivery status.</p>
            <span>Open Orders →</span>
          </Link>

          <Link to="/admin/discounts" className="admin-quick-card">
            <Tag size={25} />
            <h3>Discounts</h3>
            <p>Create discount codes and promotional offers.</p>
            <span>Open Discounts →</span>
          </Link>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="admin-recent-section">
        <div className="admin-section-heading">
          <div>
            <p>RECENT ACTIVITY</p>
            <h2>Recent Orders</h2>
          </div>

          <Link to="/admin/orders" className="admin-store-link">
            View All Orders →
          </Link>
        </div>

        {loading ? (
          <div className="admin-empty-state">
            <p>Loading orders...</p>
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="admin-empty-state">
            <ShoppingBag size={30} />
            <h3>No orders yet</h3>
            <p>Customer orders will appear here.</p>
          </div>
        ) : (
          <div className="admin-recent-table">
            <div className="admin-table-row admin-table-header">
              <span>Order ID</span>
              <span>Customer</span>
              <span>Total</span>
              <span>Status</span>
            </div>

            {recentOrders.map((order, index) => (
              <div className="admin-table-row" key={order.id || index}>
                <span>#{order.orderId || order.id || "N/A"}</span>

                <span>
                  {order.customer?.name || order.customerName || "Customer"}
                </span>

                <span>{formatMoney(getOrderTotal(order))}</span>

                <span className="admin-order-status">
                  {order.status || "Pending"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer Link */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: "20px",
        }}
      >
        <Link
          to="/admin/orders"
          style={{
            color: "#3d5a4c",
            textDecoration: "none",
            fontWeight: "600",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          Open Order Management <ArrowUpRight size={17} />
        </Link>
      </div>
    </main>
  );
}

export default AdminDashboard;
