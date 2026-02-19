// src/components/Analytics.jsx
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend, LabelList } from 'recharts';
import { useBudget } from "../context/BudgetContext";

export default function Analytics({ theme }) {
  const { 
    incomeData, expenseData, historyLogs, SURPLUS, TOTAL_SPEND, 
    handleLogToAnalytics, handleClearHistory 
  } = useBudget();

  // Chart Data Math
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
  );
}