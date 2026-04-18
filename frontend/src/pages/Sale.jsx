import { useState, useEffect } from "react";
import { projectsAPI, suppliersAPI, transactionsAPI } from "../api";
import ProductSearch from "../components/ProductSearch";
import PriceModal from "../components/PriceModal";
import toast from "react-hot-toast";

export default function Sale() {
  const [type, setType] = useState(null); // "shop_sale" | "construction_project"
  const [items, setItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [projects, setProjects] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    projectsAPI.list().then(r => setProjects(r.data));
    suppliersAPI.list().then(r => setSuppliers(r.data));
  }, []);

  const handleProductSelect = (product) => setSelectedProduct(product);

  const handlePriceConfirm = ({ price, quantity }) => {
    setItems(prev => [...prev, {
      product_id: selectedProduct.id,
      custom_name: null,
      size: selectedProduct.size,
      quantity,
      unit: selectedProduct.unit,
      price,
      total: price * quantity,
      _name: selectedProduct.name,
    }]);
    setSelectedProduct(null);
  };

  const addManualItem = () => {
    setItems(prev => [...prev, { product_id: null, custom_name: "Yangi mahsulot", size: "", quantity: 1, unit: "pcs", price: 0, total: 0, _manual: true }]);
  };

  const updateItem = (idx, field, val) => {
    setItems(prev => prev.map((item, i) => {
      if (i !== idx) return item;
      const updated = { ...item, [field]: val };
      updated.total = Number(updated.quantity) * Number(updated.price);
      return updated;
    }));
  };

  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx));

  const total = items.reduce((s, i) => s + Number(i.total), 0);

  const submit = async () => {
    if (!items.length) return toast.error("Mahsulot qo'shing");
    if (type === "construction_project" && !projectId) return toast.error("Loyiha tanlang");
    setLoading(true);
    try {
      const res = await transactionsAPI.create({
        type,
        project_id: projectId ? Number(projectId) : null,
        supplier_id: supplierId ? Number(supplierId) : null,
        note,
        items: items.map(({ product_id, custom_name, size, quantity, unit, price }) => ({ product_id, custom_name, size, quantity, unit, price })),
      });
      toast.success("Tranzaksiya saqlandi!");
      const token = localStorage.getItem("token");
      const pdfRes = await fetch(`http://127.0.0.1:8000/api/pdf/transaction/${res.data.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await pdfRes.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      setItems([]);
      setNote("");
      setProjectId("");
      setSupplierId("");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Xatolik");
    } finally {
      setLoading(false);
    }
  };

  if (!type) return (
    <div style={styles.typeSelect}>
      <h2>Tranzaksiya turini tanlang</h2>
      <div style={styles.typeGrid}>
        <button style={styles.typeBtn} onClick={() => setType("shop_sale")}>🛒 Do'kon Sotuvi</button>
        <button style={{ ...styles.typeBtn, background: "#16a34a" }} onClick={() => setType("construction_project")}>🏗️ Qurilish Loyihasi</button>
      </div>
    </div>
  );

  return (
    <div>
      <div style={styles.header}>
        <h2 style={{ margin: 0 }}>{type === "shop_sale" ? "🛒 Do'kon Sotuvi" : "🏗️ Qurilish Loyihasi"}</h2>
        <button style={styles.backBtn} onClick={() => { setType(null); setItems([]); }}>← Orqaga</button>
      </div>

      {type === "construction_project" && (
        <div style={styles.row}>
          <select style={styles.select} value={projectId} onChange={e => setProjectId(e.target.value)}>
            <option value="">Loyiha tanlang *</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name} — {p.owner}</option>)}
          </select>
          <select style={styles.select} value={supplierId} onChange={e => setSupplierId(e.target.value)}>
            <option value="">Ta'minotchi (ixtiyoriy)</option>
            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      )}

      <div style={styles.searchBox}>
        <ProductSearch onSelect={handleProductSelect} />
        <button style={styles.manualBtn} onClick={addManualItem}>+ Qo'lda qo'shish</button>
      </div>

      {selectedProduct && (
        <PriceModal product={selectedProduct} onConfirm={handlePriceConfirm} onClose={() => setSelectedProduct(null)} />
      )}

      {items.length > 0 && (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th>#</th><th>Mahsulot</th><th>O'lcham</th><th>Miqdor</th><th>Birlik</th><th>Narx</th><th>Jami</th><th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx} style={styles.trow}>
                  <td>{idx + 1}</td>
                  <td>
                    {item._manual
                      ? <input style={styles.cellInput} value={item.custom_name} onChange={e => updateItem(idx, "custom_name", e.target.value)} />
                      : item._name || item.custom_name}
                  </td>
                  <td><input style={styles.cellInput} value={item.size || ""} onChange={e => updateItem(idx, "size", e.target.value)} /></td>
                  <td><input style={{ ...styles.cellInput, width: 70 }} type="number" value={item.quantity} onChange={e => updateItem(idx, "quantity", e.target.value)} min="0" /></td>
                  <td><input style={{ ...styles.cellInput, width: 60 }} value={item.unit} onChange={e => updateItem(idx, "unit", e.target.value)} /></td>
                  <td><input style={{ ...styles.cellInput, width: 100 }} type="number" value={item.price} onChange={e => updateItem(idx, "price", e.target.value)} min="0" /></td>
                  <td style={{ fontWeight: 600 }}>{Number(item.total).toLocaleString()}</td>
                  <td><button style={styles.removeBtn} onClick={() => removeItem(idx)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={styles.totalRow}>
            <span>Jami:</span>
            <span style={styles.totalAmount}>{total.toLocaleString()} so'm</span>
          </div>
          <textarea style={styles.note} placeholder="Izoh (ixtiyoriy)" value={note} onChange={e => setNote(e.target.value)} rows={2} />
          <button style={styles.submitBtn} onClick={submit} disabled={loading}>
            {loading ? "Saqlanmoqda..." : "✅ Saqlash va Chek Chiqarish"}
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  typeSelect: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh" },
  typeGrid: { display: "flex", gap: 24, marginTop: 24 },
  typeBtn: { padding: "24px 48px", fontSize: 20, background: "#2563eb", color: "#fff", border: "none", borderRadius: 12, cursor: "pointer" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  backBtn: { background: "none", border: "1px solid #ddd", padding: "6px 14px", borderRadius: 8, cursor: "pointer" },
  row: { display: "flex", gap: 12, marginBottom: 16 },
  select: { flex: 1, padding: "9px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14 },
  searchBox: { display: "flex", gap: 12, marginBottom: 16 },
  manualBtn: { padding: "10px 16px", background: "#f59e0b", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", whiteSpace: "nowrap" },
  tableWrap: { background: "#fff", borderRadius: 10, padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  table: { width: "100%", borderCollapse: "collapse", marginBottom: 12 },
  thead: { background: "#f8fafc" },
  trow: { borderBottom: "1px solid #f0f0f0" },
  cellInput: { border: "1px solid #e5e7eb", borderRadius: 6, padding: "4px 8px", fontSize: 13, width: "100%" },
  removeBtn: { background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 6, padding: "4px 8px", cursor: "pointer" },
  totalRow: { display: "flex", justifyContent: "flex-end", gap: 16, alignItems: "center", padding: "12px 0", borderTop: "2px solid #e5e7eb" },
  totalAmount: { fontSize: 22, fontWeight: 700, color: "#2563eb" },
  note: { width: "100%", border: "1px solid #ddd", borderRadius: 8, padding: "8px 12px", fontSize: 14, boxSizing: "border-box", marginBottom: 12 },
  submitBtn: { width: "100%", padding: "14px", background: "#16a34a", color: "#fff", border: "none", borderRadius: 10, fontSize: 16, fontWeight: 700, cursor: "pointer" },
};
