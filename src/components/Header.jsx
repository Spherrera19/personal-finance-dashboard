// src/components/Header.jsx
import { useBudget } from "../context/BudgetContext";

export default function Header({ theme, onOpenMenu }) {
  const { 
    incomeData, themeKey, setThemeKey, isEditing, 
    handleEditStart, handleCancel, handleSave 
  } = useBudget();

  const inputStyle = { background: theme.bgCard, border: `1px solid ${theme.border}`, color: theme.textMain, padding: "4px 8px", borderRadius: "4px", fontFamily: "'DM Mono', monospace", fontSize: 11, outline: "none" };
  const btnStyle = { border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, transition: "all 0.2s" };

  return (
    <div style={{ marginBottom: 36, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <button onClick={onOpenMenu} style={{ background: "transparent", border: `1px solid ${theme.border}`, color: theme.textMain, borderRadius: 4, padding: "6px 10px", cursor: "pointer", fontSize: 18 }}>☰</button>
        <div>
         <div style={{ fontSize: 10, letterSpacing: "0.18em", color: theme.textHeader, marginBottom: 8, textTransform: "uppercase" }}>Personal Finance Dashboard</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
            <div style={{ fontSize: 42, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, letterSpacing: "-2px", color: theme.textMain, lineHeight: 1 }}>
              ${incomeData.total.toLocaleString()}
            </div>
            <div style={{ fontSize: 13, color: theme.textMuted }}>net / month</div>
          </div>
        </div>
      </div>
      
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <select value={themeKey} onChange={(e) => setThemeKey(e.target.value)} style={{ ...inputStyle, padding: "6px", cursor: "pointer", textTransform: "capitalize" }}>
          {["dark", "light", "midnight", "monochrome"].map(k => <option key={k} value={k}>{k} Theme</option>)}
        </select>

        {isEditing ? (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={handleCancel} style={{ ...btnStyle, background: "transparent", color: "#F87171", border: "1px solid #F87171" }}>Cancel</button>
            <button onClick={handleSave} style={{ ...btnStyle, background: "#34D399", color: "#052e16" }}>Save Draft</button>
          </div>
        ) : (
          <button onClick={handleEditStart} style={{ ...btnStyle, background: theme.bgCard, color: theme.textMain, border: `1px solid ${theme.border}` }}>Edit Budget</button>
        )}
      </div>
    </div>
  );
}