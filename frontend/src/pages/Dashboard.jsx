import { useEffect, useState } from "react";
import { reportsAPI, inventoryAPI } from "../api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [lowStock, setLowStock] = useState([]);

  useEffect(() => {
    reportsAPI.dashboard().then(r => setData(r.data));
    inventoryAPI.lowStock().then(r => setLowStock(r.data));
  }, []);

  if (!data) return <div>Yuklanmoqda...</div>;

  const cards = [
    { label: "Bugungi sotuv", value: fmt(data.today_sales), color: "#2563eb" },
    { label: "Loyiha ta'minoti", value: fmt(data.today_project_supplies), color: "#16a34a" },
    { label: "Umumiy qarz", value: fmt(data.outstanding_debts), color: "#dc2626" },
    { label: "Kam qolgan mahsulot", value: data.low_stock_count, color: "#d97706" },
  ];

  return (
    <div>
      <h2 style={{ margin: "0 0 20px" }}>Dashboard</h2>
      <div style={styles.grid}>
        {cards.map(c => (
          <div key={c.label} style={{ ...styles.card, borderTop: `4px solid ${c.color}` }}>
            <div style={styles.cardLabel}>{c.label}</div>
            <div style={{ ...styles.cardValue, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {lowStock.length > 0 && (
        <div style={styles.alert}>
          <h3>⚠️ Kam qolgan mahsulotlar</h3>
          <table style={styles.table}>
            <thead><tr><th>Mahsulot</th><th>Miqdor</th><th>Min chegara</th></tr></thead>
            <tbody>
              {lowStock.map(inv => (
                <tr key={inv.id}>
                  <td>{inv.product.name} {inv.product.size || ""}</td>
                  <td style={{ color: "#dc2626", fontWeight: 600 }}>{inv.quantity} {inv.product.unit}</td>
                  <td>{inv.min_threshold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const fmt = (n) => new Intl.NumberFormat("uz-UZ").format(n) + " so'm";

const styles = {
  grid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 },
  card: { background: "#fff", padding: 20, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  cardLabel: { color: "#666", fontSize: 13, marginBottom: 8 },
  cardValue: { fontSize: 24, fontWeight: 700 },
  alert: { background: "#fff", padding: 20, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  table: { width: "100%", borderCollapse: "collapse" },
};
