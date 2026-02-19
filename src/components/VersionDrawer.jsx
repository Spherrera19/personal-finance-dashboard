// src/components/VersionDrawer.jsx
import { useBudget } from "../context/BudgetContext";

export default function VersionDrawer({ theme, isOpen, onClose }) {
  const { versions, handleRestoreVersion } = useBudget();
  
  if (!isOpen) return null;

  const btnStyle = { border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, transition: "all 0.2s" };

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: theme.overlay, zIndex: 40 }} />
      <div className="slide-in" style={{ position: "fixed", top: 0, left: 0, width: "300px", height: "100%", background: theme.bgCard, zIndex: 50, padding: "32px 24px", borderRight: `1px solid ${theme.border}`, overflowY: "auto", boxShadow: "4px 0 15px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontFamily: "'DM Sans', sans-serif" }}>Version Drafts</h2>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: theme.textMuted, cursor: "pointer", fontSize: 20 }}>✕</button>
        </div>
        {versions.length === 0 ? (
          <p style={{ fontSize: 12, color: theme.textMuted }}>No saved versions yet.</p>
        ) : (
          versions.map((v) => (
            <div key={v.id} style={{ padding: "12px", border: `1px solid ${theme.border}`, borderRadius: 6, marginBottom: 12, background: theme.bgMain }}>
              <div style={{ fontSize: 11, color: theme.textHeader, marginBottom: 8 }}>{v.timestamp}</div>
              <div style={{ fontSize: 13, fontFamily: "'DM Sans', sans-serif", color: "#34D399", marginBottom: 12 }}>Surplus: ${(v.income.total - v.expenses.reduce((s, c) => s + c.total, 0)).toLocaleString()}</div>
              <button onClick={() => { handleRestoreVersion(v); onClose(); }} style={{ ...btnStyle, background: theme.bgCard, border: `1px solid ${theme.textMuted}`, color: theme.textMain, width: "100%", fontSize: 11, padding: "6px" }}>Restore</button>
            </div>
          ))
        )}
      </div>
    </>
  );
}