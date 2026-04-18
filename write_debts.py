content = """\
import { useState, useEffect } from "react";
import { debtsAPI, suppliersAPI, projectsAPI } from "../api";
import toast from "react-hot-toast";

export default function Debts() {
  const [debts, setDebts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modal, setModal] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [form, setForm] = useState({ supplier_id: "", project_id: "", total_amount: "", note: "" });

  const load = () => debtsAPI.list().then(r => setDebts(r.data));

  useEffect(() => {
    load();
    suppliersAPI.list().then(r => setSuppliers(r.data));
    projectsAPI.list().then(r => setProjects(r.data));
  }, []);

  const save = async () => {
    if (!form.supplier_id || !form.total_amount) return toast.error("Tamirotchi va summani kiriting");
    try {
      await debtsAPI.create({
        supplier_id: Number(form.supplier_id),
        project_id: form.project_id ? Number(form.project_id) : null,
        total_amount: Number(form.total_amount),
        note: form.note,
      });
      toast.success("Saqlandi");
      setModal(false);
      setForm({ supplier_id: "", project_id: "", total_amount: "", note: "" });
      load();
    } catch (e) { toast.error(e.response?.data?.detail || "Xatolik"); }
  };

  const pay = async () => {
    if (!payAmount || Number(payAmount) <= 0) return toast.error("Summa kiriting");
    try {
      await debtsAPI.pay({ debt_id: payModal.id, amount: Number(payAmount), note: "" });
      toast.success("Tolov amalga oshirildi");
      setPayModal(null);
      setPayAmount("");
      load();
    } catch (e) { toast.error(e.response?.data?.detail || "Xatolik"); }
  };

  const totalDebt = debts.reduce((s, d) => s + (Number(d.total_amount) - Number(d.paid_amount)), 0);

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h2 style={{ margin: 0 }}>Qarzlar</h2>
          <div style={{ color: "#dc2626", fontWeight: 700, marginTop: 4 }}>
            Umumiy qarz: {totalDebt.toLocaleString()} som
          </div>
        </div>
        <button style={styles.addBtn} onClick={() => setModal(true)}>+ Yangi qarz</button>
      </div>
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th>Tamirotchi</th><th>Loyiha</th><th>Jami</th><th>Tolangan</th><th>Qoldiq</th><th>Sana</th><th>Izoh</th><th></th>
            </tr>
          </thead>
          <tbody>
            {debts.map(d => {
              const rem = Number(d.total_amount) - Number(d.paid_amount);
              return (
                <tr key={d.id} style={{ ...styles.trow, background: rem > 0 ? "#fff5f5" : undefined }}>
                  <td style={{ fontWeight: 600 }}>{d.supplier?.name || "-"}</td>
                  <td>{d.project?.name || "-"}</td>
                  <td>{Number(d.total_amount).toLocaleString()}</td>
                  <td style={{ color: "#16a34a" }}>{Number(d.paid_amount).toLocaleString()}</td>
                  <td style={{ color: rem > 0 ? "#dc2626" : "#16a34a", fontWeight: 700 }}>{rem.toLocaleString()}</td>
                  <td>{new Date(d.created_at).toLocaleDateString("uz-UZ")}</td>
                  <td>{d.note || "-"}</td>
                  <td>{rem > 0 && <button style={styles.payBtn} onClick={() => { setPayModal(d); setPayAmount(""); }}>Tolash</button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {modal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3>Yangi qarz</h3>
            <label style={styles.label}>Tamirotchi *</label>
            <select style={styles.input} value={form.supplier_id} onChange={e => setForm({ ...form, supplier_id: e.target.value })}>
              <option value="">Tanlang</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <label style={styles.label}>Loyiha (ixtiyoriy)</label>
            <select style={styles.input} value={form.project_id} onChange={e => setForm({ ...form, project_id: e.target.value })}>
              <option value="">Tanlang</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <label style={styles.label}>Summa *</label>
            <input style={styles.input} type="number" value={form.total_amount} onChange={e => setForm({ ...form, total_amount: e.target.value })} min="0" />
            <label style={styles.label}>Izoh</label>
            <input style={styles.input} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
            <div style={styles.actions}>
              <button style={styles.cancelBtn} onClick={() => setModal(false)}>Bekor</button>
              <button style={styles.saveBtn} onClick={save}>Saqlash</button>
            </div>
          </div>
        </div>
      )}
      {payModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3>Tolov</h3>
            <p>Qoldiq: <strong>{(Number(payModal.total_amount) - Number(payModal.paid_amount)).toLocaleString()} som</strong></p>
            <label style={styles.label}>Tolov summasi</label>
            <input style={styles.input} type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)} autoFocus />
            <div style={styles.actions}>
              <button style={styles.cancelBtn} onClick={() => setPayModal(null)}>Bekor</button>
              <button style={styles.saveBtn} onClick={pay}>Tolash</button>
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
  tableWrap: { background: "#fff", borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f8fafc" },
  trow: { borderBottom: "1px solid #f0f0f0" },
  payBtn: { background: "#16a34a", color: "#fff", border: "none", padding: "4px 12px", borderRadius: 6, cursor: "pointer", fontSize: 13 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { background: "#fff", padding: 28, borderRadius: 12, width: 400 },
  label: { display: "block", fontSize: 13, color: "#555", marginBottom: 4 },
  input: { width: "100%", padding: "9px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginBottom: 12, boxSizing: "border-box" },
  actions: { display: "flex", gap: 8 },
  cancelBtn: { flex: 1, padding: 10, border: "1px solid #ddd", borderRadius: 8, cursor: "pointer", background: "#fff" },
  saveBtn: { flex: 1, padding: 10, background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" },
};
"""

with open(r'c:\Users\Muhammadqodir\Desktop\santexnika dokoni\plumbing-shop\frontend\src\pages\Debts.jsx', 'w', encoding='utf-8') as f:
    f.write(content)
print('done', len(content))
