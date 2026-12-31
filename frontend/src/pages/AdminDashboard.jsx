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
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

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

import "./AdminDashboard.css";

const API_URL = "http://localhost:5000/api";

const COLORS = [
  "#3d5a4c",
  "#8da58a",
  "#c4d4b9",
  "#d9a86c",
  "#d98c83",
  "#9a9da8",
];

const formatMoney = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-PK", {
    maximumFractionDigits: 0,
  })}`;

const getOrderDate = (order) => {
  const value = order.createdAt || order.orderDate || order.date;

  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  if (value.seconds) return new Date(value.seconds * 1000);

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

  // LOAD PRODUCTS AND ORDERS FROM MONGODB
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setFetchError("");

        const [productsResponse, ordersResponse] = await Promise.all([
          fetch(`${API_URL}/products`),
          fetch(`${API_URL}/orders`),
        ]);

        if (!productsResponse.ok || !ordersResponse.ok) {
          throw new Error("Unable to load dashboard data from MongoDB.");
        }

        const [productsData, ordersData] = await Promise.all([
          productsResponse.json(),
          ordersResponse.json(),
        ]);

        setProducts(Array.isArray(productsData) ? productsData : []);
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
        setFetchError("Unable to load some dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // STORE STATISTICS
  const stats = useMemo(() => {
    const validOrders = orders.filter((order) => !isCancelled(order));

    return {
      totalOrders: orders.length,

      pending: orders.filter(
        (order) =>
          String(order.status || "Pending").toLowerCase() === "pending",
      ).length,

      delivered: orders.filter(
        (order) => String(order.status || "").toLowerCase() === "delivered",
      ).length,

      shipped: orders.filter(
        (order) => String(order.status || "").toLowerCase() === "shipped",
      ).length,

      cancelled: orders.filter(isCancelled).length,

      revenue: validOrders.reduce(
        (total, order) => total + getOrderTotal(order),
        0,
      ),
    };
  }, [orders]);

  // PERIOD REPORT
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

  // SALES TREND
  const trendData = useMemo(
    () => createTrendData(orders, range),
    [orders, range],
  );

  // ORDER STATUS DISTRIBUTION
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

  // RECENT ORDERS
  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort((a, b) => {
          const dateA = getOrderDate(a)?.getTime() || 0;
          const dateB = getOrderDate(b)?.getTime() || 0;
          return dateB - dateA;
        })
        .slice(0, 5),
    [orders],
  );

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

  const tooltipStyle = {
    borderRadius: "12px",
    border: "1px solid #e6ebe5",
    boxShadow: "0 8px 24px rgba(40, 65, 48, 0.1)",
    fontSize: "12px",
  };

  const statCards = [
    {
      title: "Total Products",
      value: products.length,
      note: "Products in your store",
      icon: <Package />,
      className: "products",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      note: "All received orders",
      icon: <ShoppingBag />,
      className: "orders",
    },
    {
      title: "Pending Orders",
      value: stats.pending,
      note: "Waiting for action",
      icon: <Clock />,
      className: "pending",
    },
    {
      title: "Total Sales",
      value: formatMoney(stats.revenue),
      note: "Excluding cancelled orders",
      icon: <TrendingUp />,
      className: "revenue",
    },
  ];

  const quickActions = [
    {
      to: "/admin/products",
      icon: <Package size={23} />,
      title: "Manage Products",
      description: "Add products, update details and manage inventory.",
      link: "Open Products",
    },
    {
      to: "/admin/homepage",
      icon: <Image size={23} />,
      title: "Edit Homepage",
      description: "Update homepage banners, images and content.",
      link: "Open Homepage Editor",
    },
    {
      to: "/admin/orders",
      icon: <ShoppingBag size={23} />,
      title: "Manage Orders",
      description: "View customer orders and update delivery status.",
      link: "Open Orders",
    },
    {
      to: "/admin/discounts",
      icon: <Tag size={23} />,
      title: "Discounts",
      description: "Create discount codes and promotional offers.",
      link: "Open Discounts",
    },
  ];

  return (
    <main className="admin-dashboard-content">
      <section className="admin-welcome">
        <div className="admin-welcome-copy">
          <span className="admin-eyebrow">ÉLAN STUDIO / ADMINISTRATION</span>

          <h1>Store Overview</h1>

          <p>Welcome back. Here’s what’s happening with your store today.</p>

          <div className="admin-welcome-meta">
            <span>
              <span className="admin-live-dot" /> Live store data
            </span>

            <span>
              <RefreshCw size={13} /> Automatically updated
            </span>
          </div>
        </div>

        <div className="admin-welcome-art">
          <div className="admin-welcome-art-circle">
            <LayoutDashboard size={42} strokeWidth={1.4} />
          </div>

          <span>
            STORE
            <br />
            MANAGEMENT
          </span>
        </div>
      </section>

      {fetchError && <div className="admin-dashboard-error">{fetchError}</div>}

      {/* STORE STATISTICS */}
      <section className="admin-dashboard-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-eyebrow">AT A GLANCE</span>
            <h2>Store Statistics</h2>
          </div>

          <span className="admin-data-label">
            <span className="admin-live-dot" /> Live overview
          </span>
        </div>

        <div className="admin-stats">
          {statCards.map((card) => (
            <article
              className={`admin-stat-card ${card.className}`}
              key={card.title}
            >
              <div className="admin-stat-top">
                <div className="admin-stat-icon">{card.icon}</div>

                <span className="admin-stat-decoration">
                  <ArrowUpRight size={17} />
                </span>
              </div>

              <p>{card.title}</p>
              <h2>{loading ? "..." : card.value}</h2>
              <span className="admin-stat-note">{card.note}</span>
            </article>
          ))}
        </div>
      </section>

      {/* ORDER STATUS OVERVIEW */}
      <section className="admin-dashboard-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-eyebrow">ORDER MANAGEMENT</span>
            <h2>Order Status Overview</h2>
          </div>

          <Link to="/admin/orders" className="admin-text-link">
            Manage orders <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="admin-order-summary-grid">
          <article className="admin-order-summary-card delivered">
            <div className="admin-order-summary-icon">
              <CheckCircle size={21} />
            </div>

            <div>
              <span>Delivered Orders</span>
              <strong>{loading ? "..." : stats.delivered}</strong>
            </div>
          </article>

          <article className="admin-order-summary-card shipped">
            <div className="admin-order-summary-icon">
              <Truck size={21} />
            </div>

            <div>
              <span>Shipped Orders</span>
              <strong>{loading ? "..." : stats.shipped}</strong>
            </div>
          </article>

          <article className="admin-order-summary-card cancelled">
            <div className="admin-order-summary-icon">
              <XCircle size={21} />
            </div>

            <div>
              <span>Cancelled Orders</span>
              <strong>{loading ? "..." : stats.cancelled}</strong>
            </div>
          </article>
        </div>
      </section>

      {/* SALES ANALYTICS */}
      <section className="admin-dashboard-section admin-analytics-section">
        <div className="admin-section-heading admin-analytics-heading">
          <div>
            <span className="admin-eyebrow">BUSINESS ANALYTICS</span>
            <h2>Sales & Performance</h2>
            <p>Visual insights into your store performance.</p>
          </div>

          <div className="admin-range-switch">
            {[
              { value: "week", label: "This Week" },
              { value: "month", label: "This Month" },
              { value: "year", label: "This Year" },
            ].map((item) => (
              <button
                type="button"
                key={item.value}
                className={range === item.value ? "active" : ""}
                onClick={() => setRange(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-report-summary">
          <article className="admin-report-card">
            <div className="admin-report-icon">
              <CalendarDays size={21} />
            </div>

            <div>
              <span>{rangeLabel} Orders</span>
              <strong>{loading ? "..." : report.orderCount}</strong>
              <small>Orders received in this period</small>
            </div>
          </article>

          <article className="admin-report-card">
            <div className="admin-report-icon">
              <TrendingUp size={21} />
            </div>

            <div>
              <span>{rangeLabel} Revenue</span>
              <strong>{loading ? "..." : formatMoney(report.revenue)}</strong>
              <small>Excluding cancelled orders</small>
            </div>
          </article>
        </div>

        {/* REVENUE CHART */}
        <article className="admin-chart-card admin-revenue-chart">
          <div className="admin-chart-heading">
            <div>
              <h3>Sales Revenue Trend</h3>
              <p>Revenue performance · {rangeLabel}</p>
            </div>

            <div className="admin-chart-icon">
              <TrendingUp size={21} />
            </div>
          </div>

          <div className="admin-chart-area">
            {loading ? (
              <div className="admin-chart-loading">Loading chart...</div>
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
                    activeDot={{ r: 6, stroke: "#fff", strokeWidth: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <div className="admin-chart-grid">
          {/* ORDER STATUS CHART */}
          <article className="admin-chart-card">
            <div className="admin-chart-heading">
              <div>
                <h3>Order Status Distribution</h3>
                <p>Overview of all customer orders</p>
              </div>

              <div className="admin-chart-icon">
                <ShoppingBag size={20} />
              </div>
            </div>

            {loading ? (
              <div className="admin-chart-loading">Loading chart...</div>
            ) : orders.length === 0 ? (
              <div className="admin-chart-empty">
                <ShoppingBag size={32} />
                <p>No orders available yet.</p>
              </div>
            ) : (
              <>
                <div className="admin-donut-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={91}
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

                  <div className="admin-donut-center">
                    <strong>{orders.length}</strong>
                    <span>Total Orders</span>
                  </div>
                </div>

                <div className="admin-chart-legend">
                  {statusData.map((item, index) => (
                    <span key={item.name}>
                      <i
                        style={{
                          background: COLORS[index % COLORS.length],
                        }}
                      />
                      {item.name} ({item.value})
                    </span>
                  ))}
                </div>
              </>
            )}
          </article>

          {/* ORDERS ACTIVITY CHART */}
          <article className="admin-chart-card">
            <div className="admin-chart-heading">
              <div>
                <h3>Orders Activity</h3>
                <p>Number of orders · {rangeLabel}</p>
              </div>

              <div className="admin-chart-icon">
                <Activity size={20} />
              </div>
            </div>

            <div className="admin-chart-area admin-activity-chart">
              {loading ? (
                <div className="admin-chart-loading">Loading chart...</div>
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
          </article>
        </div>

        {/* TOP SELLING PRODUCTS */}
        <article className="admin-chart-card admin-top-products">
          <div className="admin-chart-heading">
            <div>
              <h3>Top Selling Products</h3>
              <p>Best-performing products · {rangeLabel}</p>
            </div>

            <div className="admin-chart-icon">
              <BarChart3 size={21} />
            </div>
          </div>

          {loading ? (
            <div className="admin-chart-loading">Loading product sales...</div>
          ) : report.bestProducts.length === 0 ? (
            <div className="admin-chart-empty">
              <Package size={34} />
              <h3>No Product Sales Yet</h3>
              <p>Product sales will appear here after orders are placed.</p>
            </div>
          ) : (
            <div className="admin-chart-area admin-products-chart">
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

          <p className="admin-chart-footnote">
            Sales are calculated from product quantities and prices stored in
            your orders. Cancelled orders are excluded.
          </p>
        </article>
      </section>

      {/* PRODUCT SALES SUMMARY */}
      <section className="admin-chart-card admin-product-summary">
        <div className="admin-section-heading">
          <div>
            <span className="admin-eyebrow">PRODUCT PERFORMANCE</span>
            <h2>Product Sales Summary</h2>
          </div>

          <Activity color="#6f8f6a" size={25} />
        </div>

        {loading ? (
          <p className="admin-muted-text">Loading product sales...</p>
        ) : report.bestProducts.length === 0 ? (
          <p className="admin-muted-text">
            No product sales available for this period.
          </p>
        ) : (
          report.bestProducts.map((product, index) => (
            <div className="admin-product-performance-row" key={product.name}>
              <div className="admin-product-performance-info">
                <div>
                  <strong>
                    {index + 1}. {product.name}
                  </strong>

                  <span>{product.quantity} units sold</span>
                </div>

                <strong>{formatMoney(product.revenue)}</strong>
              </div>

              <div className="admin-product-progress">
                <span
                  style={{
                    width: `${(product.quantity / maxProductSales) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))
        )}
      </section>

      {/* QUICK ACTIONS */}
      <section className="admin-dashboard-section admin-quick-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-eyebrow">STORE MANAGEMENT</span>
            <h2>Quick Actions</h2>
          </div>
        </div>

        <div className="admin-quick-grid">
          {quickActions.map((action) => (
            <Link
              to={action.to}
              className="admin-quick-card"
              key={action.title}
            >
              <div className="admin-quick-icon">{action.icon}</div>

              <h3>{action.title}</h3>
              <p>{action.description}</p>

              <span>
                {action.link} <ArrowUpRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* RECENT ORDERS */}
      <section className="admin-dashboard-section admin-recent-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-eyebrow">RECENT ACTIVITY</span>
            <h2>Recent Orders</h2>
          </div>

          <Link to="/admin/orders" className="admin-text-link">
            View all orders <ArrowUpRight size={16} />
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
          <div className="admin-recent-table-wrap">
            <div className="admin-recent-table">
              <div className="admin-table-row admin-table-header">
                <span>Order ID</span>
                <span>Customer</span>
                <span>Total</span>
                <span>Status</span>
              </div>

              {recentOrders.map((order, index) => {
                const status = String(order.status || "Pending").toLowerCase();

                return (
                  <div
                    className="admin-table-row"
                    key={order._id || order.id || order.orderId || index}
                  >
                    <span className="admin-order-id">
                      #{order.orderId || order.id || order._id || "N/A"}
                    </span>

                    <span>
                      {order.customer?.name || order.customerName || "Customer"}
                    </span>

                    <span className="admin-order-total">
                      {formatMoney(getOrderTotal(order))}
                    </span>

                    <span>
                      <span
                        className={`admin-order-status status-${status.replace(/\s+/g, "-")}`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <div className="admin-dashboard-footer-link">
        <Link to="/admin/orders">
          Open Order Management <ArrowUpRight size={17} />
        </Link>
      </div>
    </main>
  );
}

export default AdminDashboard;
