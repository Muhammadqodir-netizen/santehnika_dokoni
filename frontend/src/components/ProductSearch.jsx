import { useState, useRef } from "react";
import { productsAPI } from "../api";

export default function ProductSearch({ onSelect }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const timer = useRef(null);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(timer.current);
    if (val.length < 1) { setResults([]); setOpen(false); return; }
    timer.current = setTimeout(async () => {
      const res = await productsAPI.search(val);
      setResults(res.data);
      setOpen(true);
    }, 250);
  };

  const select = (product) => {
    onSelect(product);
    setQuery("");
    setResults([]);
    setOpen(false);
  };

  return (
    <div style={{ position: "relative" }}>
      <input
        style={styles.input}
        placeholder="Mahsulot qidirish (nom, o'lcham, brend)..."
        value={query}
        onChange={handleChange}
        autoFocus
      />
      {open && results.length > 0 && (
        <div style={styles.dropdown}>
          {results.map(p => (
            <div key={p.id} style={styles.item} onClick={() => select(p)}>
              <span style={styles.name}>{p.name}</span>
              {p.size && <span style={styles.tag}>{p.size}</span>}
              {p.brand && <span style={styles.tag}>{p.brand}</span>}
              <span style={styles.unit}>{p.unit}</span>
              {p.last_price && <span style={styles.price}>{Number(p.last_price).toLocaleString()} so'm</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  input: { width: "100%", padding: "10px 14px", border: "2px solid #2563eb", borderRadius: 8, fontSize: 15, boxSizing: "border-box" },
  dropdown: { position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1px solid #ddd", borderRadius: 8, boxShadow: "0 4px 16px rgba(0,0,0,0.12)", zIndex: 100, maxHeight: 300, overflowY: "auto" },
  item: { padding: "10px 14px", cursor: "pointer", display: "flex", gap: 8, alignItems: "center", borderBottom: "1px solid #f0f0f0" },
  name: { fontWeight: 600, flex: 1 },
  tag: { background: "#e0e7ff", color: "#3730a3", padding: "2px 8px", borderRadius: 4, fontSize: 12 },
  unit: { color: "#666", fontSize: 12 },
  price: { color: "#16a34a", fontWeight: 600, fontSize: 13 },
};
