import { useState } from "react";

export default function PriceModal({ product, onConfirm, onClose }) {
  const [useOld, setUseOld] = useState(true);
  const [newPrice, setNewPrice] = useState("");
  const [qty, setQty] = useState("1");

  const confirm = () => {
    const price = useOld ? Number(product.last_price) : Number(newPrice);
    if (!price || price <= 0) return alert("Narx kiriting");
    if (!qty || Number(qty) <= 0) return alert("Miqdor kiriting");
    onConfirm({ price, quantity: Number(qty) });
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h3 style={{ margin: "0 0 4px" }}>{product.name}</h3>
        <p style={{ color: "#666", margin: "0 0 16px", fontSize: 13 }}>{product.size} {product.brand}</p>

        <label style={styles.label}>Miqdor ({product.unit})</label>
        <input style={styles.input} type="number" value={qty} onChange={e => setQty(e.target.value)} autoFocus min="0.001" step="any" />

        {product.last_price && (
          <div style={styles.priceChoice}>
            <button style={{ ...styles.choiceBtn, ...(useOld ? styles.choiceActive : {}) }} onClick={() => setUseOld(true)}>
              Oldingi narx: {Number(product.last_price).toLocaleString()} so'm
            </button>
            <button style={{ ...styles.choiceBtn, ...(!useOld ? styles.choiceActive : {}) }} onClick={() => setUseOld(false)}>
              Yangi narx kiriting
            </button>
          </div>
        )}

        {(!product.last_price || !useOld) && (
          <>
            <label style={styles.label}>Narx (so'm)</label>
            <input style={styles.input} type="number" value={newPrice} onChange={e => setNewPrice(e.target.value)} placeholder="Narxni kiriting" min="0" />
          </>
        )}

        <div style={styles.actions}>
          <button style={styles.cancelBtn} onClick={onClose}>Bekor</button>
          <button style={styles.confirmBtn} onClick={confirm}>Qo'shish</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { background: "#fff", padding: 28, borderRadius: 12, width: 380, boxShadow: "0 8px 32px rgba(0,0,0,0.2)" },
  label: { display: "block", fontSize: 13, color: "#555", marginBottom: 4 },
  input: { width: "100%", padding: "9px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 15, marginBottom: 12, boxSizing: "border-box" },
  priceChoice: { display: "flex", gap: 8, marginBottom: 12 },
  choiceBtn: { flex: 1, padding: "8px", border: "2px solid #ddd", borderRadius: 8, cursor: "pointer", background: "#fff", fontSize: 13 },
  choiceActive: { borderColor: "#2563eb", background: "#eff6ff", color: "#2563eb", fontWeight: 600 },
  actions: { display: "flex", gap: 8, marginTop: 8 },
  cancelBtn: { flex: 1, padding: "10px", border: "1px solid #ddd", borderRadius: 8, cursor: "pointer", background: "#fff" },
  confirmBtn: { flex: 1, padding: "10px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 },
};
