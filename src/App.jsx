// App.jsx
import { useState } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend, LabelList } from 'recharts';

import { useBudget } from "./context/BudgetContext";
import Header from "./components/Header";
import VersionDrawer from "./components/VersionDrawer";

const THEMES = {
  dark: { bgMain: "#07090F", bgCard: "#0E1420", bgExpanded: "#0D1117", border: "#1E293B", textMain: "#F8FAFC", textMuted: "#94A3B8", textHeader: "#475569", overlay: "rgba(0,0,0,0.7)" },
  light: { bgMain: "#F8FAFC", bgCard: "#FFFFFF", bgExpanded: "#F1F5F9", border: "#CBD5E1", textMain: "#0F172A", textMuted: "#475569", textHeader: "#64748B", overlay: "rgba(255,255,255,0.7)" },
  midnight: { bgMain: "#020617", bgCard: "#0F172A", bgExpanded: "#1E293B", border: "#334155", textMain: "#F8FAFC", textMuted: "#CBD5E1", textHeader: "#94A3B8", overlay: "rgba(0,0,0,0.8)" },
  monochrome: { bgMain: "#18181B", bgCard: "#27272A", bgExpanded: "#27272A", border: "#3F3F46", textMain: "#FAFAFA", textMuted: "#A1A1AA", textHeader: "#71717A", overlay: "rgba(0,0,0,0.8)" }
};

export default function App() {
  // Grab what we need from the "Brain"
  const { 
    incomeData, expenseData, historyLogs, themeKey, 
    isEditing, viewMode, setViewMode, TOTAL_SPEND, SURPLUS,
    handleLogToAnalytics, handleClearHistory, updateExpenseState, updateIncomeState
  } = useBudget();

  // Local UI States (Things that don't need to be saved)
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [drillDown, setDrillDown] = useState(null);
  const [newTx, setNewTx] = useState({ date: new Date().toISOString().split('T')[0], desc: "", amount: "" });

  const theme = THEMES[themeKey];

  // --- LOCAL MUTATORS (These update the Context state) ---
  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!newTx.desc || !newTx.amount) return;

    const numericAmount = Number(newTx.amount) || 0;
    const updatedData = [...expenseData];
    const catIndex = updatedData.findIndex(c => c.id === drillDown.catId);
    const item = updatedData[catIndex].items[drillDown.itemIndex];

    const transaction = { id: Date.now(), date: newTx.date, desc: newTx.desc, amount: numericAmount };
    item.transactions = [...(item.transactions || []), transaction];
    item.amount = item.transactions.reduce((sum, tx) => sum + tx.amount, 0);
    updatedData[catIndex].total = updatedData[catIndex].items.reduce((sum, i) => sum + i.amount, 0);

    updateExpenseState(updatedData);
    setDrillDown({ ...drillDown, item });
    setNewTx({ date: new Date().toISOString().split('T')[0], desc: "", amount: "" });
  };

  const handleDeleteTransaction = (txId) => {
    const updatedData = [...expenseData];
    const catIndex = updatedData.findIndex(c => c.id === drillDown.catId);
    const item = updatedData[catIndex].items[drillDown.itemIndex];

    item.transactions = item.transactions.filter(tx => tx.id !== txId);
    item.amount = item.transactions.reduce((sum, tx) => sum + tx.amount, 0);
    updatedData[catIndex].total = updatedData[catIndex].items.reduce((sum, i) => sum + i.amount, 0);

    updateExpenseState(updatedData);
    setDrillDown({ ...drillDown, item });
  };

  const handleItemAmountChange = (catId, itemIndex, newValue) => {
    const numericValue = Number(newValue.replace(/[^0-9.-]+/g,"")) || 0;
    const updatedData = [...expenseData];
    const catIndex = updatedData.findIndex(c => c.id === catId);
    updatedData[catIndex].items[itemIndex].amount = numericValue;
    updatedData[catIndex].total = updatedData[catIndex].items.reduce((sum, item) => sum + item.amount, 0);
    updateExpenseState(updatedData);
  };

  const handleItemLabelChange = (catId, itemIndex, newLabel) => {
    const updatedData = [...expenseData];
    const catIndex = updatedData.findIndex(c => c.id === catId);
    updatedData[catIndex].items[itemIndex].label = newLabel;
    updateExpenseState(updatedData);
  };

  const handleCategoryLabelChange = (catId, newLabel) => {
    const updatedData = [...expenseData];
    const catIndex = updatedData.findIndex(c => c.id === catId);
    updatedData[catIndex].label = newLabel;
    updateExpenseState(updatedData);
  };

  const handleAddItem = (catId) => {
    const updatedData = [...expenseData];
    const catIndex = updatedData.findIndex(c => c.id === catId);
    updatedData[catIndex].items.push({ label: "New Expense", amount: 0, transactions: [] });
    updateExpenseState(updatedData);
  };

  const handleAddCategory = () => {
    const newCat = { id: `cat-${Date.now()}`, label: "New Category", color: "#A855F7", icon: "❖", total: 0, items: [{ label: "New Item", amount: 0, transactions: [] }] };
    updateExpenseState([...expenseData, newCat]);
    setSelected(newCat.id); 
  };

  const handleIncomeAmountChange = (index, newValue) => {
    const numericValue = Number(newValue.replace(/[^0-9.-]+/g,"")) || 0;
    const updatedIncome = { ...incomeData };
    updatedIncome.sources[index].amount = numericValue;
    updatedIncome.total = updatedIncome.sources.reduce((sum, src) => sum + src.amount, 0);
    updateIncomeState(updatedIncome);
  };

  const handleIncomeLabelChange = (index, newLabel) => {
    const updatedIncome = { ...incomeData };
    updatedIncome.sources[index].label = newLabel;
    updateIncomeState(updatedIncome);
  };

  // --- CHART MATH ---
  const categoryChartData = expenseData.filter(cat => cat.total > 0).map(cat => {
    const pct = incomeData.total > 0 ? (cat.total / incomeData.total) : 0;
    return { name: cat.label, value: cat.total, color: cat.color, percentStr: pct > 0.04 ? `${Math.round(pct * 100)}%` : "" };
  });

  const trendData = historyLogs.map((log) => {
    const pastSpend = log.expenses.reduce((s, c) => s + c.total, 0);
    return { name: log.label, surplus: log.income.total - pastSpend, spend: pastSpend };
  });
  trendData.push({ name: "Live Data", surplus: SURPLUS, spend: TOTAL_SPEND });

  let runningBalance = incomeData.total;
  const waterfallData = [{ name: "Income", transparent: 0, value: incomeData.total, fill: "#34D399", percentStr: "100%" }];
  
  expenseData.forEach(cat => {
    runningBalance -= cat.total;
    const pct = incomeData.total > 0 ? (cat.total / incomeData.total) : 0;
    waterfallData.push({ name: cat.label, transparent: Math.max(0, runningBalance), value: cat.total, fill: cat.color, percentStr: pct > 0.04 ? `${Math.round(pct * 100)}%` : "" });
  });

  const surplusPct = incomeData.total > 0 ? (runningBalance / incomeData.total) : 0;
  waterfallData.push({ name: "Surplus", transparent: 0, value: runningBalance, fill: runningBalance >= 0 ? "#10B981" : "#F87171", percentStr: Math.abs(surplusPct) > 0.04 ? `${Math.round(surplusPct * 100)}%` : "" });

  const RADIAN = Math.PI / 180;
  const renderCustomizedPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    if (percent < 0.04) return null; 
    return (<text x={x} y={y} fill="#ffffff" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>{`${(percent * 100).toFixed(0)}%`}</text>);
  };

  const inputStyle = { background: theme.bgCard, border: `1px solid ${theme.border}`, color: theme.textMain, padding: "4px 8px", borderRadius: "4px", fontFamily: "'DM Mono', monospace", fontSize: 11, outline: "none" };
  const btnStyle = { border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, transition: "all 0.2s" };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: theme.bgExpanded, border: `1px solid ${theme.border}`, padding: "8px 12px", borderRadius: 6, color: theme.textMain, fontSize: 12 }}>
          <p style={{ margin: "0 0 4px 0", fontWeight: 600, color: theme.textHeader }}>{label}</p>
          {payload.map((entry, index) => (
            entry.dataKey !== "transparent" && (<p key={index} style={{ margin: 0, color: entry.fill }}>{entry.name}: ${entry.value.toLocaleString()}</p>)
          ))}
        </div>
      );
    }
    return null;
  };

return (
    <div style={{ background: theme.bgMain, minHeight: "100vh", width: "100%", transition: "background 0.3s" }}>
      <div style={{ fontFamily: "'DM Mono', 'Fira Code', monospace", color: theme.textMain, padding: "32px 24px", maxWidth: "100%", margin: "0 auto", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=DM+Sans:wght@400;600;700&display=swap');
        * { box-sizing: border-box; }
        .bar-row { cursor: pointer; transition: opacity 0.2s; }
        .bar-row:hover { opacity: 0.85; }
        .dimmed { opacity: 0.35; transition: opacity 0.2s; }
        .slide-in { animation: slideIn 0.25s ease; }
        @keyframes slideIn { from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)} }
        .tx-list::-webkit-scrollbar { width: 6px; }
        .tx-list::-webkit-scrollbar-track { background: transparent; }
        .tx-list::-webkit-scrollbar-thumb { background: ${theme.border}; border-radius: 4px; }
      `}</style>

      {/* RENDER THE NEW COMPONENTS */}
      <VersionDrawer theme={theme} isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <Header theme={theme} onOpenMenu={() => setIsMenuOpen(true)} />

      {/* DRILL DOWN MODAL */}
      {drillDown && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div onClick={() => setDrillDown(null)} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", background: theme.overlay, backdropFilter: "blur(2px)" }} />
          <div className="slide-in" style={{ position: "relative", width: "90%", maxWidth: 600, background: theme.bgCard, borderRadius: 8, border: `1px solid ${theme.border}`, boxShadow: "0 10px 30px rgba(0,0,0,0.5)", overflow: "hidden" }}>
            
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${theme.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", background: theme.bgExpanded }}>
              <div>
                <div style={{ fontSize: 11, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Transaction History</div>
                <div style={{ fontSize: 20, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, color: theme.textMain }}>{drillDown.item.label}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Total Tracked</div>
                <div style={{ fontSize: 20, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, color: "#F87171" }}>${drillDown.item.amount.toLocaleString()}</div>
              </div>
            </div>

            <div className="tx-list" style={{ padding: "0", maxHeight: "40vh", overflowY: "auto", background: theme.bgMain }}>
              {(!drillDown.item.transactions || drillDown.item.transactions.length === 0) ? (
                <div style={{ padding: 32, textAlign: "center", color: theme.textMuted, fontSize: 13 }}>No transactions logged yet. Add one below!</div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead style={{ background: theme.bgExpanded, position: "sticky", top: 0 }}>
                    <tr>
                      <th style={{ padding: "10px 24px", textAlign: "left", color: theme.textHeader, fontWeight: 500 }}>Date</th>
                      <th style={{ padding: "10px 24px", textAlign: "left", color: theme.textHeader, fontWeight: 500 }}>Description</th>
                      <th style={{ padding: "10px 24px", textAlign: "right", color: theme.textHeader, fontWeight: 500 }}>Amount</th>
                      <th style={{ padding: "10px 24px", textAlign: "center", color: theme.textHeader, fontWeight: 500, width: 40 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {drillDown.item.transactions.map((tx, idx) => (
                      <tr key={tx.id} style={{ borderBottom: `1px solid ${theme.border}` }}>
                        <td style={{ padding: "12px 24px", color: theme.textMuted }}>{tx.date}</td>
                        <td style={{ padding: "12px 24px", color: theme.textMain }}>{tx.desc}</td>
                        <td style={{ padding: "12px 24px", textAlign: "right", color: theme.textMain, fontFamily: "'DM Mono', monospace" }}>${tx.amount.toLocaleString()}</td>
                        <td style={{ padding: "12px 24px", textAlign: "center" }}>
                          <button onClick={() => handleDeleteTransaction(tx.id)} style={{ background: "transparent", border: "none", color: "#F87171", cursor: "pointer", fontSize: 14 }}>✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div style={{ padding: "20px 24px", background: theme.bgExpanded, borderTop: `1px solid ${theme.border}` }}>
              <form onSubmit={handleAddTransaction} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <input type="date" value={newTx.date} onChange={(e) => setNewTx({...newTx, date: e.target.value})} style={{ ...inputStyle, flex: 1 }} required />
                <input type="text" placeholder="Description (e.g. Target, Uber)" value={newTx.desc} onChange={(e) => setNewTx({...newTx, desc: e.target.value})} style={{ ...inputStyle, flex: 3 }} required />
                <div style={{ display: "flex", alignItems: "center", background: theme.bgCard, border: `1px solid ${theme.border}`, borderRadius: 4, padding: "0 8px" }}>
                  <span style={{ color: theme.textMuted, fontSize: 12 }}>$</span>
                  <input type="number" step="0.01" placeholder="0.00" value={newTx.amount} onChange={(e) => setNewTx({...newTx, amount: e.target.value})} style={{ ...inputStyle, border: "none", width: 80, paddingLeft: 4, background: "transparent" }} required />
                </div>
                <button type="submit" style={{ ...btnStyle, background: "#34D399", color: "#052e16", padding: "6px 16px" }}>Add</button>
              </form>
            </div>
            <button onClick={() => setDrillDown(null)} style={{ position: "absolute", top: 16, right: 16, background: "transparent", border: "none", color: theme.textMuted, cursor: "pointer", fontSize: 20 }}>✕</button>
          </div>
        </div>
      )}

      {/* VIEW TOGGLE */}
      {!isEditing && (
        <div style={{ display: "flex", gap: 8, marginBottom: 32, borderBottom: `1px solid ${theme.border}`, paddingBottom: 16 }}>
          <button onClick={() => setViewMode("ledger")} style={{ ...btnStyle, background: viewMode === "ledger" ? theme.bgCard : "transparent", color: viewMode === "ledger" ? theme.textMain : theme.textMuted }}>Ledger View</button>
          <button onClick={() => setViewMode("analytics")} style={{ ...btnStyle, background: viewMode === "analytics" ? theme.bgCard : "transparent", color: viewMode === "analytics" ? theme.textMain : theme.textMuted }}>Visual Analytics</button>
        </div>
      )}

      {/* CONDITIONAL RENDERING: LEDGER vs ANALYTICS */}
      {viewMode === "ledger" || isEditing ? (
        <>
          <div style={{ marginBottom: 44 }}>
            <div style={{ fontSize: 9.5, letterSpacing: "0.15em", color: theme.textHeader, marginBottom: 10, textTransform: "uppercase" }}>Money In</div>
            <div style={{ display: "flex", height: 44, borderRadius: 6, overflow: "hidden", gap: 2 }}>
              {incomeData.sources.map((src, i) => (
                <div key={i} style={{ flex: src.amount || 1, background: src.color, display: "flex", alignItems: "center", justifyContent: "center", transition: "flex 0.5s ease-in-out" }}>
                  {isEditing ? (
                    <input type="number" value={src.amount} onChange={(e) => handleIncomeAmountChange(i, e.target.value)} style={{ ...inputStyle, width: "80px", background: "rgba(0,0,0,0.15)", color: "#052e16", border: "none", fontWeight: "bold", textAlign: "center" }} />
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 500, color: "#052e16" }}>
                      ${src.amount.toLocaleString()} 
                      {incomeData.total > 0 && (src.amount / incomeData.total) > 0.04 && ` (${Math.round((src.amount / incomeData.total) * 100)}%)`}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 2, marginTop: 8 }}>
              {incomeData.sources.map((src, i) => (
                <div key={i} style={{ flex: src.amount || 1, fontSize: 10, color: theme.textMuted, textAlign: "center" }}>
                  {isEditing ? (<input value={src.label} onChange={(e) => handleIncomeLabelChange(i, e.target.value)} style={{ ...inputStyle, width: "90%", padding: "2px", textAlign: "center" }} />) : (src.label)}
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 9.5, letterSpacing: "0.15em", color: theme.textHeader, marginBottom: 16, textTransform: "uppercase" }}>Money Out</div>
            {expenseData.map((cat) => {
              const pct = incomeData.total > 0 ? cat.total / incomeData.total : 0;
              const isSelected = selected === cat.id;

              return (
                <div key={cat.id} style={{ marginBottom: 3 }}>
                  <div className={`bar-row ${selected && !isSelected ? "dimmed" : ""}`} onClick={() => setSelected(isSelected ? null : cat.id)} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 156, flexShrink: 0, display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ color: cat.color, fontSize: 13, width: 14, textAlign: "center" }}>{cat.icon}</span>
                      {isEditing ? (
                        <input value={cat.label} onChange={(e) => handleCategoryLabelChange(cat.id, e.target.value)} onClick={(e) => e.stopPropagation()} style={{ ...inputStyle, width: "120px" }} />
                      ) : (<div style={{ fontSize: 11, color: theme.textMuted }}>{cat.label}</div>)}
                    </div>

                    <div style={{ flex: 1, height: 30, background: theme.bgCard, borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ width: `${Math.max(pct * 100, 0)}%`, height: "100%", background: cat.color + "aa", borderRadius: 4, transition: "width 0.5s ease-in-out", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: "8px" }}>
                        {pct > 0.04 && <span style={{ fontSize: 10, color: "#ffffff", fontWeight: 600 }}>{Math.round(pct * 100)}%</span>}
                      </div>
                    </div>

                    <div style={{ width: 64, textAlign: "right" }}>
                      <div style={{ fontSize: 13, color: theme.textMain }}>${cat.total.toLocaleString()}</div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="slide-in" style={{ marginLeft: 164, marginTop: 4, background: theme.bgExpanded, borderLeft: `2px solid ${cat.color}66`, padding: "10px 14px" }}>
                      {cat.items.map((item, i) => (
                        <div 
                          key={i} 
                          onClick={() => !isEditing && setDrillDown({ catId: cat.id, itemIndex: i, item })}
                          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, padding: !isEditing ? "6px 8px" : 0, borderRadius: 4, cursor: !isEditing ? "pointer" : "default", background: !isEditing ? "rgba(255,255,255,0.02)" : "transparent" }}
                          className={!isEditing ? "bar-row" : ""}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            {isEditing ? (
                              <input value={item.label} onChange={(e) => handleItemLabelChange(cat.id, i, e.target.value)} style={{ ...inputStyle, width: "180px", border: "none", background: "transparent" }} />
                            ) : (<><span style={{ fontSize: 10.5, color: theme.textMuted }}>{item.label}</span><span style={{ fontSize: 10, color: theme.textHeader }}>↳</span></>)}
                          </div>
                          
                          {isEditing ? (
                            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              <span style={{ color: theme.textHeader, fontSize: 11 }}>$</span>
                              <input type="number" value={item.amount} onChange={(e) => handleItemAmountChange(cat.id, i, e.target.value)} style={{ ...inputStyle, width: "80px", textAlign: "right" }} />
                            </div>
                          ) : (
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                               <span style={{ fontSize: 11, color: theme.textMuted }}>${item.amount.toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      ))}
                      {isEditing && (<button onClick={() => handleAddItem(cat.id)} style={{ background: "transparent", border: "none", color: cat.color, fontSize: 10, cursor: "pointer", padding: "8px 0 0", fontFamily: "'DM Mono', monospace" }}>+ Add Item</button>)}
                    </div>
                  )}
                </div>
              );
            })}
            {isEditing && (<div style={{ marginLeft: 164, marginTop: 12 }}><button onClick={handleAddCategory} style={{ ...inputStyle, background: "transparent", border: `1px dashed ${theme.textHeader}`, color: theme.textMuted, cursor: "pointer", width: "100%" }}>+ Add New Category</button></div>)}
          </div>
        </>
      ) : (
        /* ANALYTICS VIEW SECTION */
        <div className="slide-in">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
            <div style={{ background: theme.bgCard, padding: 24, borderRadius: 8, border: `1px solid ${theme.border}` }}>
              <div style={{ fontSize: 12, color: theme.textHeader, marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.1em" }}>Expense Breakdown</div>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryChartData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="value" labelLine={false} label={renderCustomizedPieLabel}>
                      {categoryChartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ background: theme.bgCard, padding: 24, borderRadius: 8, border: `1px solid ${theme.border}` }}>
              <div style={{ fontSize: 12, color: theme.textHeader, marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.1em" }}>Spending vs Budget</div>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fill: theme.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: theme.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: theme.bgExpanded }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {categoryChartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                      <LabelList dataKey="percentStr" position="inside" fill="#ffffff" fontSize={10} fontWeight={600} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
            <div style={{ background: theme.bgCard, padding: 24, borderRadius: 8, border: `1px solid ${theme.border}` }}>
              <div style={{ fontSize: 12, color: theme.textHeader, marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.1em" }}>Cash Flow Waterfall</div>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={waterfallData} margin={{ top: 20, right: 0, left: -10, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fill: theme.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: theme.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: theme.bgExpanded }} />
                    <Bar dataKey="transparent" stackId="a" fill="rgba(0,0,0,0)" opacity={0} stroke="none" />
                    <Bar dataKey="value" stackId="a" radius={2}>
                      {waterfallData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.fill} />))}
                      <LabelList dataKey="percentStr" position="inside" fill="#ffffff" fontSize={10} fontWeight={600} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ background: theme.bgCard, padding: 24, borderRadius: 8, border: `1px solid ${theme.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: theme.textHeader, textTransform: "uppercase", letterSpacing: "0.1em" }}>Trend History</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {historyLogs.length > 0 && (
                    <button onClick={handleClearHistory} style={{ ...btnStyle, background: "transparent", color: "#F87171", padding: "4px 8px", fontSize: 10 }}>Clear</button>
                  )}
                  <button onClick={handleLogToAnalytics} style={{ ...btnStyle, background: theme.bgExpanded, color: theme.textMain, border: `1px solid ${theme.border}`, padding: "4px 8px", fontSize: 10 }}>+ Log Current Data</button>
                </div>
              </div>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.border} vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: theme.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: theme.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 10, color: theme.textMuted }} />
                    <Line type="monotone" name="Total Spend" dataKey="spend" stroke="#F87171" strokeWidth={3} dot={{ r: 4, fill: theme.bgCard, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" name="Surplus" dataKey="surplus" stroke="#34D399" strokeWidth={3} dot={{ r: 4, fill: theme.bgCard, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULL PICTURE ALLOCATION GRAPH */}
      <div style={{ height: 1, background: theme.border, margin: "32px 0 20px" }} />
      {viewMode === "ledger" && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 9.5, color: theme.textHeader, letterSpacing: "0.12em", marginBottom: 8, textTransform: "uppercase" }}>Expenses vs Income</div>
          <div style={{ display: "flex", height: 16, borderRadius: 3, overflow: "hidden", gap: 1 }}>
            {expenseData.map(cat => {
              const catPct = incomeData.total > 0 ? (cat.total / incomeData.total) : 0;
              return (
                <div key={cat.id} style={{ flex: cat.total, background: cat.color + "99", transition: "flex 0.5s ease-in-out", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }} title={`${cat.label}: $${cat.total}`}>
                  {catPct > 0.04 && <span style={{ fontSize: 9, color: "#ffffff", fontWeight: 600 }}>{Math.round(catPct * 100)}%</span>}
                </div>
              );
            })}
            {SURPLUS > 0 && (
              <div style={{ flex: SURPLUS, background: "#0d2d1e", border: "1px dashed #34D39944", borderRadius: 2, transition: "flex 0.5s ease-in-out", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }} title={`Surplus: $${SURPLUS}`}>
                {(SURPLUS / incomeData.total) > 0.04 && <span style={{ fontSize: 9, color: "#ffffff", fontWeight: 600 }}>{Math.round((SURPLUS / incomeData.total) * 100)}%</span>}
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 12, flexWrap: "wrap" }}>
            {expenseData.map(cat => (
              <div key={cat.id} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: 1, background: cat.color + "99" }} />
                <span style={{ fontSize: 9.5, color: theme.textMuted }}>{cat.label}</span>
              </div>
            ))}
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 8, height: 8, borderRadius: 1, background: "#0d2d1e", border: "1px dashed #34D399" }} />
              <span style={{ fontSize: 9.5, color: "#34D399" }}>Surplus Breakdown</span>
            </div>
          </div>
        </div>
      )}

      {/* TOTALS FOOTER */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 9.5, color: theme.textHeader }}>Total Out</div>
          <div style={{ fontSize: 26, color: "#F87171" }}>−${TOTAL_SPEND.toLocaleString()}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 9.5, color: theme.textHeader }}>{SURPLUS > 0 ? "Surplus" : "Deficit"}</div>
          <div style={{ fontSize: 26, color: SURPLUS > 0 ? "#34D399" : "#F87171" }}>${SURPLUS.toLocaleString()}</div>
        </div>
      </div>
    </div>
  </div>  
  );
} 