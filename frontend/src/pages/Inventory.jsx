import { useState, useEffect } from "react";
import { inventoryAPI } from "../api";
import toast from "react-hot-toast";

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [addModal, setAddModal] = useState(null);
  const [qty, setQty] = useState("");

  const load = () => inventoryAPI.list().then(r => setInventory(r.data));
  useEffect(() => { load(); }, []);

  const addStock = async () => {
    if (!qty || Number(qty) <= 0) return toast.error("Miqdor kiriting");
    try {
      await inventoryAPI.addStock({ product_id: addModal.product_id, quantity: Number(qty) });
      toast.success("Qo'shildi");
      setAddModal(null);
      setQty("");
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Xatolik");
    }
  };

  return (
    <div>
      <h2>🏪 Ombor</h2>
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead><tr style={styles.thead}><th>Mahsulot</th><th>O'lcham</th><th>Brend</th><th>Miqdor</th><th>Min chegara</th><th>Holat</th><th></th></tr></thead>
          <tbody>
            {inventory.map(inv => {
              const low = Number(inv.quantity) <= Number(inv.min_threshold);
              return (
                <tr key={inv.id} style={{ ...styles.trow, background: low ? "#fff5f5" : undefined }}>
                  <td style={{ fontWeight: 600 }}>{inv.product.name}</td>
                  <td>{inv.product.size || "-"}</td>
                  <td>{inv.product.brand || "-"}</td>
                  <td style={{ fontWeight: 700, color: low ? "#dc2626" : "#16a34a" }}>{inv.quantity} {inv.product.unit}</td>
                  <td>{inv.min_threshold}</td>
                  <td>{low ? <span style={styles.lowBadge}>⚠️ Kam</span> : <span style={styles.okBadge}>✓ Yetarli</span>}</td>
                  <td><button style={styles.addBtn} onClick={() => { setAddModal(inv); setQty(""); }}>+ Qo'shish</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {addModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3>Tovar qabul qilish</h3>
            <p style={{ color: "#666" }}>{addModal.product.name} {addModal.product.size || ""}</p>
            <p>Joriy miqdor: <strong>{addModal.quantity} {addModal.product.unit}</strong></p>
            <label style={styles.label}>Qo'shiladigan miqdor</label>
            <input style={styles.input} type="number" value={qty} onChange={e => setQty(e.target.value)} autoFocus min="0" step="any" />
            <div style={styles.actions}>
              <button style={styles.cancelBtn} onClick={() => setAddModal(null)}>Bekor</button>
              <button style={styles.saveBtn} onClick={addStock}>Qo'shish</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  tableWrap: { background: "#fff", borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f8fafc" },
  trow: { borderBottom: "1px solid #f0f0f0" },
  lowBadge: { background: "#fee2e2", color: "#dc2626", padding: "2px 8px", borderRadius: 4, fontSize: 12 },
  okBadge: { background: "#dcfce7", color: "#16a34a", padding: "2px 8px", borderRadius: 4, fontSize: 12 },
  addBtn: { background: "#2563eb", color: "#fff", border: "none", padding: "5px 12px", borderRadius: 6, cursor: "pointer", fontSize: 13 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { background: "#fff", padding: 28, borderRadius: 12, width: 360 },
  label: { display: "block", fontSize: 13, color: "#555", marginBottom: 4 },
  input: { width: "100%", padding: "9px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 15, marginBottom: 12, boxSizing: "border-box" },
  actions: { display: "flex", gap: 8 },
  cancelBtn: { flex: 1, padding: 10, border: "1px solid #ddd", borderRadius: 8, cursor: "pointer", background: "#fff" },
  saveBtn: { flex: 1, padding: 10, background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" },
};
