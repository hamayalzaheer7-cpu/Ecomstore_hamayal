import { money } from "../utils/orders";

const short = (n) =>
  n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : String(Math.round(n));

function SalesChart({ data }) {
  const max = Math.max(...data.map((d) => d.value), 0);

  if (!max) return <p className="chart-empty">No sales in this period yet.</p>;

  // Round the axis up to a readable number
  const step = 10 ** Math.floor(Math.log10(max));
  const top = Math.ceil(max / step) * step;
  const every = Math.ceil(data.length / 10);

  return (
    <div className="chart" role="img" aria-label="Sales over time">
      <div className="chart-axis">
        <span>{short(top)}</span>
        <span>{short(top / 2)}</span>
        <span>0</span>
      </div>
      <div className="chart-bars">
        {data.map((d, index) => (
          <div className="chart-col" key={index} title={`${d.label}: ${money(d.value)} (${d.count} orders)`}>
            <div className="chart-track">
              <div className="chart-bar" style={{ height: `${(d.value / top) * 100}%` }} />
            </div>
            <small>{index % every === 0 ? d.label : "\u00a0"}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SalesChart;
