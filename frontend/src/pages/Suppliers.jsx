import { useState, useEffect } from "react";
import { suppliersAPI, debtsAPI } from "../api";
import toast from "react-hot-toast";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", contact: "", address: "", note: "" });
  const [editId, setEditId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [debts, setDebts] = useState([]);
  const [payModal, setPayModal] = useState(null);
  const [payAmount, setPayAmount] = useState("");

  const load = () => suppliersAPI.list().then(r => setSuppliers(r.data));
  useEffect(() => { load(); }, []);

  const openSupplier = async (s) => {
    setSelected(s);
    const res = await debtsAPI.list({ supplier_id: s.id });
    setDebts(res.data);
  };

  const save = async () => {
    if (!form.name) return toast.error("Nom kiriting");
    try {
      if (editId) await suppliersAPI.update(editId, form);
      else await suppliersAPI.create(form);
      toast.success("Saqlandi");
      setModal(false);
      load();
    } catch { toast.error("Xatolik"); }
  };

  const pay = async () => {
    if (!payAmount || Number(payAmount) <= 0) return toast.error("Summa kiriting");
    try {
      await debtsAPI.pay({ debt_id: payModal.id, amount: Number(payAmount), note: "" });
      toast.success("To'lov amalga oshirildi");
      setPayModal(null);
      setPayAmount("");
      openSupplier(selected);
    } catch (e) { toast.error(e.response?.data?.detail || "Xatolik"); }
  };

  if (selected) return (
    <div>
      <button style={styles.backBtn} onClick={() => setSelected(null)}>← Orqaga</button>
      <h2>{selected.name}</h2>
      <p style={{ color: "#666" }}>{selected.contact} {selected.address}</p>
      <h3>Qarzlar</h3>
      {debts.length === 0 ? <p>Qarz yo'q</p> : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead><tr style={styles.thead}><th>Sana</th><th>Jami</th><th>To'langan</th><th>Qoldiq</th><th>Izoh</th><th></th></tr></thead>
            <tbody>
              {debts.map(d => {
                const rem = Number(d.total_amount) - Number(d.paid_amount);
                return (
                  <tr key={d.id} style={styles.trow}>
                    <td>{new Date(d.created_at).toLocaleDateString("uz-UZ")}</td>
                    <td>{Number(d.total_amount).toLocaleString()}</td>
                    <td style={{ color: "#16a34a" }}>{Number(d.paid_amount).toLocaleString()}</td>
                    <td style={{ color: rem > 0 ? "#dc2626" : "#16a34a", fontWeight: 700 }}>{rem.toLocaleString()}</td>
                    <td>{d.note || "-"}</td>
                    <td>{rem > 0 && <button style={styles.payBtn} onClick={() => { setPayModal(d); setPayAmount(""); }}>To'lash</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {payModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3>To'lov</h3>
            <p>Qoldiq: <strong>{(Number(payModal.total_amount) - Number(payModal.paid_amount)).toLocaleString()} so'm</strong></p>
            <label style={styles.label}>To'lov summasi</label>
            <input style={styles.input} type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)} autoFocus />
            <div style={styles.actions}>
              <button style={styles.cancelBtn} onClick={() => setPayModal(null)}>Bekor</button>
              <button style={styles.saveBtn} onClick={pay}>To'lash</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div style={styles.header}>
        <h2 style={{ margin: 0 }}>🏭 Ta'minotchilar</h2>
        <button style={styles.addBtn} onClick={() => { setForm({ name: "", contact: "", address: "", note: "" }); setEditId(null); setModal(true); }}>+ Yangi</button>
      </div>
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead><tr style={styles.thead}><th>Nom</th><th>Telefon</th><th>Manzil</th><th>Izoh</th><th></th></tr></thead>
          <tbody>
            {suppliers.map(s => (
              <tr key={s.id} style={{ ...styles.trow, cursor: "pointer" }} onClick={() => openSupplier(s)}>
                <td style={{ fontWeight: 600 }}>{s.name}</td>
                <td>{s.contact || "-"}</td>
                <td>{s.address || "-"}</td>
                <td>{s.note || "-"}</td>
                <td><button style={styles.editBtn} onClick={e => { e.stopPropagation(); setForm({ name: s.name, contact: s.contact || "", address: s.address || "", note: s.note || "" }); setEditId(s.id); setModal(true); }}>✏️</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3>{editId ? "Tahrirlash" : "Yangi ta'minotchi"}</h3>
            {[["name", "Nom *"], ["contact", "Telefon"], ["address", "Manzil"], ["note", "Izoh"]].map(([k, l]) => (
              <div key={k}>
                <label style={styles.label}>{l}</label>
                <input style={styles.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
              </div>
            ))}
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
  backBtn: { background: "none", border: "1px solid #ddd", padding: "6px 14px", borderRadius: 8, cursor: "pointer", marginBottom: 16 },
  tableWrap: { background: "#fff", borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f8fafc" },
  trow: { borderBottom: "1px solid #f0f0f0" },
  payBtn: { background: "#16a34a", color: "#fff", border: "none", padding: "4px 12px", borderRadius: 6, cursor: "pointer", fontSize: 13 },
  editBtn: { background: "none", border: "none", cursor: "pointer" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { background: "#fff", padding: 28, borderRadius: 12, width: 400 },
  label: { display: "block", fontSize: 13, color: "#555", marginBottom: 4 },
  input: { width: "100%", padding: "9px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginBottom: 12, boxSizing: "border-box" },
  actions: { display: "flex", gap: 8 },
  cancelBtn: { flex: 1, padding: 10, border: "1px solid #ddd", borderRadius: 8, cursor: "pointer", background: "#fff" },
  saveBtn: { flex: 1, padding: 10, background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" },
};
