import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/", label: "📊 Dashboard" },
  { to: "/sale", label: "🛒 Sotuv" },
  { to: "/products", label: "📦 Mahsulotlar" },
  { to: "/inventory", label: "🏪 Ombor" },
  { to: "/projects", label: "🏗️ Loyihalar" },
  { to: "/suppliers", label: "🏭 Ta'minotchilar" },
  { to: "/debts", label: "💳 Qarzlar" },
  { to: "/reports", label: "📈 Hisobotlar" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div style={styles.wrapper}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>🔧 Santexnika</div>
        <nav>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.to === "/"} style={({ isActive }) => ({ ...styles.navLink, ...(isActive ? styles.active : {}) })}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div style={styles.userBox}>
          <div style={styles.userName}>{user?.full_name}</div>
          <div style={styles.userRole}>{user?.is_admin ? "Admin" : "Foydalanuvchi"}</div>
          <button style={styles.logoutBtn} onClick={handleLogout}>Chiqish</button>
        </div>
      </aside>
      <main style={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}

const styles = {
  wrapper: { display: "flex", minHeight: "100vh", fontFamily: "system-ui, sans-serif" },
  sidebar: { width: 220, background: "#1a1a2e", color: "#fff", display: "flex", flexDirection: "column", padding: "20px 0" },
  logo: { fontSize: 20, fontWeight: 700, padding: "0 20px 20px", borderBottom: "1px solid #333" },
  navLink: { display: "block", padding: "10px 20px", color: "#aaa", textDecoration: "none", fontSize: 14 },
  active: { color: "#fff", background: "#2563eb", borderRadius: 6, margin: "0 8px" },
  main: { flex: 1, background: "#f5f7fa", padding: 24, overflowY: "auto" },
  userBox: { marginTop: "auto", padding: "20px", borderTop: "1px solid #333" },
  userName: { fontWeight: 600, fontSize: 14 },
  userRole: { color: "#aaa", fontSize: 12, marginBottom: 8 },
  logoutBtn: { background: "#dc2626", color: "#fff", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer", fontSize: 13 },
};
