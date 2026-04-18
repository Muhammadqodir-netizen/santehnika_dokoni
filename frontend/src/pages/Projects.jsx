import { useState, useEffect } from "react";
import { projectsAPI, transactionsAPI } from "../api";
import toast from "react-hot-toast";

const STATUS_LABELS = { active: "Faol", completed: "Tugallangan", paused: "To'xtatilgan" };

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", owner: "", note: "" });
  const [editId, setEditId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [txns, setTxns] = useState([]);

  const load = () => projectsAPI.list().then(r => setProjects(r.data));
  useEffect(() => { load(); }, []);

  const openProject = async (p) => {
    setSelected(p);
    const res = await transactionsAPI.list("construction_project");
    setTxns(res.data.filter(t => t.project_id === p.id));
  };

  const save = async () => {
    if (!form.name || !form.owner) return toast.error("Nom va egasini kiriting");
    try {
      if (editId) await projectsAPI.update(editId, form);
      else await projectsAPI.create(form);
      toast.success("Saqlandi");
      setModal(false);
      load();
    } catch { toast.error("Xatolik"); }
  };

  if (selected) return (
    <div>
      <button style={styles.backBtn} onClick={() => setSelected(null)}>← Orqaga</button>
      <h2>{selected.name}</h2>
      <p style={{ color: "#666" }}>Egasi: {selected.owner} | Holat: {STATUS_LABELS[selected.status]}</p>
      <h3>Tranzaksiyalar</h3>
      {txns.length === 0 ? <p>Tranzaksiya yo'q</p> : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead><tr style={styles.thead}><th>ID</th><th>Sana</th><th>Jami</th><th>Izoh</th><th></th></tr></thead>
            <tbody>
              {txns.map(t => (
                <tr key={t.id} style={styles.trow}>
                  <td>#{t.id}</td>
                  <td>{new Date(t.created_at).toLocaleDateString("uz-UZ")}</td>
                  <td style={{ fontWeight: 600 }}>{Number(t.total_amount).toLocaleString()} so'm</td>
                  <td>{t.note || "-"}</td>
                  <td><a href={`http://127.0.0.1:8000/api/pdf/transaction/${t.id}`} target="_blank" rel="noreferrer" style={styles.pdfBtn}>PDF</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div style={styles.header}>
        <h2 style={{ margin: 0 }}>🏗️ Loyihalar</h2>
        <button style={styles.addBtn} onClick={() => { setForm({ name: "", owner: "", note: "" }); setEditId(null); setModal(true); }}>+ Yangi loyiha</button>
      </div>
      <div style={styles.grid}>
        {projects.map(p => (
          <div key={p.id} style={styles.card} onClick={() => openProject(p)}>
            <div style={styles.cardTitle}>{p.name}</div>
            <div style={styles.cardOwner}>👤 {p.owner}</div>
            <div style={{ ...styles.badge, background: p.status === "active" ? "#dcfce7" : "#f3f4f6", color: p.status === "active" ? "#16a34a" : "#666" }}>
              {STATUS_LABELS[p.status]}
            </div>
            <button style={styles.editBtn} onClick={e => { e.stopPropagation(); setForm({ name: p.name, owner: p.owner, note: p.note || "" }); setEditId(p.id); setModal(true); }}>✏️</button>
          </div>
        ))}
      </div>

      {modal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3>{editId ? "Tahrirlash" : "Yangi loyiha"}</h3>
            <label style={styles.label}>Loyiha nomi *</label>
            <input style={styles.input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <label style={styles.label}>Egasi *</label>
            <input style={styles.input} value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })} />
            <label style={styles.label}>Izoh</label>
            <input style={styles.input} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
            {editId && (
              <>
                <label style={styles.label}>Holat</label>
                <select style={styles.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Faol</option>
                  <option value="completed">Tugallangan</option>
                  <option value="paused">To'xtatilgan</option>
                </select>
              </>
            )}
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
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  addBtn: { background: "#2563eb", color: "#fff", border: "none", padding: "9px 18px", borderRadius: 8, cursor: "pointer" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 },
  card: { background: "#fff", padding: 20, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", cursor: "pointer", position: "relative" },
  cardTitle: { fontWeight: 700, fontSize: 16, marginBottom: 6 },
  cardOwner: { color: "#666", fontSize: 13, marginBottom: 10 },
  badge: { display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 12 },
  editBtn: { position: "absolute", top: 12, right: 12, background: "none", border: "none", cursor: "pointer" },
  backBtn: { background: "none", border: "1px solid #ddd", padding: "6px 14px", borderRadius: 8, cursor: "pointer", marginBottom: 16 },
  tableWrap: { background: "#fff", borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f8fafc" },
  trow: { borderBottom: "1px solid #f0f0f0" },
  pdfBtn: { background: "#dc2626", color: "#fff", padding: "4px 10px", borderRadius: 6, textDecoration: "none", fontSize: 12 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { background: "#fff", padding: 28, borderRadius: 12, width: 400 },
  label: { display: "block", fontSize: 13, color: "#555", marginBottom: 4 },
  input: { width: "100%", padding: "9px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginBottom: 12, boxSizing: "border-box" },
  actions: { display: "flex", gap: 8 },
  cancelBtn: { flex: 1, padding: 10, border: "1px solid #ddd", borderRadius: 8, cursor: "pointer", background: "#fff" },
  saveBtn: { flex: 1, padding: 10, background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" },
};
