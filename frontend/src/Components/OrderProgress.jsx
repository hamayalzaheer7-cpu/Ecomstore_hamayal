import { Check, ClipboardCheck, Package, Truck, Home } from "lucide-react";
import { STEPS, orderStatus, orderDate, toDate, formatDate, isCancelled } from "../utils/orders";

const INFO = [
  ["Order Placed", ClipboardCheck],
  ["Processing", Package],
  ["Shipped", Truck],
  ["Delivered", Home],
];

function OrderProgress({ order, compact = false }) {
  if (isCancelled(order)) {
    return <div className="order-cancelled">This order has been cancelled.</div>;
  }

  const current = Math.max(0, STEPS.indexOf(orderStatus(order)));

  // Latest time each status was set by the store
  const timeFor = (step, index) => {
    if (index === 0) return orderDate(order);
    const entry = [...(order.statusHistory || [])].reverse().find((h) => h.status === step);
    return entry ? toDate(entry.at) : null;
  };

  return (
    <ol className={`progress ${compact ? "progress-compact" : ""}`}>
      {STEPS.map((step, index) => {
        const [label, Icon] = INFO[index];
        const done = index <= current;
        const time = done ? timeFor(step, index) : null;

        return (
          <li key={step} className={`${done ? "done" : ""} ${index === current ? "current" : ""}`}>
            <span className="progress-dot">
              {index < current ? <Check size={18} /> : <Icon size={18} />}
            </span>
            <strong>{label}</strong>
            {!compact && time && <small>{formatDate(time, true)}</small>}
          </li>
        );
      })}
    </ol>
  );
}

export default OrderProgress;
