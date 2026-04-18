import { useState, useEffect } from "react";
import { productsAPI } from "../api";
import toast from "react-hot-toast";

const UNITS = ["pcs", "metr", "kg", "litr", "dona", "juft", "to'plam"];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", category: "", size: "", brand: "", unit: "pcs" });
  const [editId, setEditId] = useState(null);

  const load = async (q = "") => {
    const res = q ? await productsAPI.search(q) : await productsAPI.list();
    setProducts(res.data);
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    clearTimeout(window._st);
    window._st = setTimeout(() => load(e.target.value), 300);
  };

  const openCreate = () => { setForm({ name: "", category: "", size: "", brand: "", unit: "pcs" }); setEditId(null); setModal(true); };
  const openEdit = (p) => { setForm({ name: p.name, category: p.category || "", size: p.size || "", brand: p.brand || "", unit: p.unit }); setEditId(p.id); setModal(true); };

  const save = async () => {
    if (!form.name) return toast.error("Nom kiriting");
    try {
      if (editId) await productsAPI.update(editId, form);
      else await productsAPI.create(form);
      toast.success("Saqlandi");
      setModal(false);
      load(search);
    } catch (e) {
      toast.error(e.response?.data?.detail || "Xatolik");
    }
  };

  const del = async (id) => {
    if (!window.confirm("O'chirilsinmi?")) return;
    await productsAPI.delete(id);
    load(search);
  };

  return (
    <div>
      <div style={styles.header}>
        <h2 style={{ margin: 0 }}>📦 Mahsulotlar</h2>
        <button style={styles.addBtn} onClick={openCreate}>+ Yangi mahsulot</button>
      </div>
      <input style={styles.search} placeholder="Qidirish..." value={search} onChange={handleSearch} />
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead><tr style={styles.thead}><th>Nom</th><th>Kategoriya</th><th>O'lcham</th><th>Brend</th><th>Birlik</th><th>Oxirgi narx</th><th></th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={styles.trow}>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>{p.category || "-"}</td>
                <td>{p.size || "-"}</td>
                <td>{p.brand || "-"}</td>
                <td>{p.unit}</td>
                <td>{p.last_price ? Number(p.last_price).toLocaleString() + " so'm" : "-"}</td>
                <td>
                  <button style={styles.editBtn} onClick={() => openEdit(p)}>✏️</button>
                  <button style={styles.delBtn} onClick={() => del(p.id)}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3>{editId ? "Tahrirlash" : "Yangi mahsulot"}</h3>
            {[["name", "Nom *"], ["category", "Kategoriya"], ["size", "O'lcham"], ["brand", "Brend"]].map(([k, l]) => (
              <div key={k}>
                <label style={styles.label}>{l}</label>
                <input style={styles.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
              </div>
            ))}
            <label style={styles.label}>Birlik</label>
            <select style={styles.input} value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
              {UNITS.map(u => <option key={u}>{u}</option>)}
            </select>
            <div style={styles.actions}>
              <button style={styles.cancelBtn} onClick={() => setModal(false)}>Bekor</button>
              <button style={styles.saveBtn} onClick={save}>Saqlash</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  addBtn: { background: "#2563eb", color: "#fff", border: "none", padding: "9px 18px", borderRadius: 8, cursor: "pointer" },
  search: { width: "100%", padding: "9px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginBottom: 16, boxSizing: "border-box" },
  tableWrap: { background: "#fff", borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f8fafc" },
  trow: { borderBottom: "1px solid #f0f0f0" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { background: "#fff", padding: 28, borderRadius: 12, width: 400 },
  label: { display: "block", fontSize: 13, color: "#555", marginBottom: 4 },
  input: { width: "100%", padding: "9px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginBottom: 12, boxSizing: "border-box" },
  actions: { display: "flex", gap: 8 },
  cancelBtn: { flex: 1, padding: 10, border: "1px solid #ddd", borderRadius: 8, cursor: "pointer", background: "#fff" },
  saveBtn: { flex: 1, padding: 10, background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" },
  editBtn: { background: "none", border: "none", cursor: "pointer", marginRight: 4 },
  delBtn: { background: "none", border: "none", cursor: "pointer" },
};
