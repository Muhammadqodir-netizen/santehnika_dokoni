import { useState, useEffect } from "react";
import { reportsAPI } from "../api";

const PERIODS = [
  { value: "daily", label: "Bugun" },
  { value: "weekly", label: "Bu hafta" },
  { value: "monthly", label: "Bu oy" },
  { value: "yearly", label: "Bu yil" },
];

export default function Reports() {
  const [period, setPeriod] = useState("daily");
  const [sales, setSales] = useState(null);
  const [projects, setProjects] = useState(null);

  useEffect(() => {
    reportsAPI.sales(period).then(r => setSales(r.data));
    reportsAPI.projects(period).then(r => setProjects(r.data));
  }, [period]);

  return (
    <div>
      <div style={styles.header}>
        <h2 style={{ margin: 0 }}>📈 Hisobotlar</h2>
        <div style={styles.tabs}>
          {PERIODS.map(p => (
            <button key={p.value} style={{ ...styles.tab, ...(period === p.value ? styles.tabActive : {}) }} onClick={() => setPeriod(p.value)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.grid}>
        <div style={{ ...styles.card, borderTop: "4px solid #2563eb" }}>
          <div style={styles.cardLabel}>Do'kon Sotuvi</div>
          <div style={styles.cardValue}>{sales ? Number(sales.total).toLocaleString() + " so'm" : "..."}</div>
          <div style={styles.cardSub}>{sales?.count || 0} ta tranzaksiya</div>
        </div>
        <div style={{ ...styles.card, borderTop: "4px solid #16a34a" }}>
          <div style={styles.cardLabel}>Qurilish Loyihalari</div>
          <div style={{ ...styles.cardValue, color: "#16a34a" }}>{projects ? Number(projects.total).toLocaleString() + " so'm" : "..."}</div>
          <div style={styles.cardSub}>{projects?.count || 0} ta tranzaksiya</div>
        </div>
        <div style={{ ...styles.card, borderTop: "4px solid #7c3aed" }}>
          <div style={styles.cardLabel}>Umumiy aylanma</div>
          <div style={{ ...styles.cardValue, color: "#7c3aed" }}>
            {sales && projects ? (Number(sales.total) + Number(projects.total)).toLocaleString() + " so'm" : "..."}
          </div>
          <div style={styles.cardSub}>{(sales?.count || 0) + (projects?.count || 0)} ta jami</div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  tabs: { display: "flex", gap: 4, background: "#f1f5f9", padding: 4, borderRadius: 8 },
  tab: { padding: "6px 16px", border: "none", borderRadius: 6, cursor: "pointer", background: "transparent", fontSize: 14 },
  tabActive: { background: "#fff", fontWeight: 600, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 },
  card: { background: "#fff", padding: 24, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  cardLabel: { color: "#666", fontSize: 14, marginBottom: 8 },
  cardValue: { fontSize: 28, fontWeight: 700, color: "#2563eb", marginBottom: 4 },
  cardSub: { color: "#999", fontSize: 13 },
};
