// src/context/BudgetContext.jsx
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { INCOME, DISPLAY_CATS } from "../budgetData";

// 1. Create the Context
const BudgetContext = createContext();

// 2. Create a Custom Hook so components can easily access the data
export function useBudget() {
  return useContext(BudgetContext);
}

// 3. Create the Provider Component
export function BudgetProvider({ children }) {
  const [incomeData, setIncomeData] = useState(() => {
    const saved = localStorage.getItem("budget_income");
    return saved ? JSON.parse(saved) : INCOME;
  });

  const [expenseData, setExpenseData] = useState(() => {
    const saved = localStorage.getItem("budget_expenses");
    const parsedData = saved ? JSON.parse(saved) : DISPLAY_CATS;
    return parsedData.map(cat => ({
      ...cat,
      items: cat.items.map(item => ({
        ...item,
        transactions: item.transactions || []
      }))
    }));
  });

  const [versions, setVersions] = useState(() => {
    const saved = localStorage.getItem("budget_versions");
    return saved ? JSON.parse(saved) : [];
  });

  const [historyLogs, setHistoryLogs] = useState(() => {
    const saved = localStorage.getItem("budget_history_logs");
    return saved ? JSON.parse(saved) : [];
  });

  const [themeKey, setThemeKey] = useState(() => {
    const saved = localStorage.getItem("budget_theme");
    return saved ? saved : "dark";
  });

  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState("ledger");
  const backupData = useRef({ income: null, expenses: null });

  // Auto-Save background data
  useEffect(() => { localStorage.setItem("budget_theme", themeKey); }, [themeKey]);
  useEffect(() => { localStorage.setItem("budget_history_logs", JSON.stringify(historyLogs)); }, [historyLogs]);

  // --- ACTIONS & MUTATORS ---
  const handleEditStart = () => {
    backupData.current = { income: JSON.parse(JSON.stringify(incomeData)), expenses: JSON.parse(JSON.stringify(expenseData)) };
    setIsEditing(true);
    setViewMode("ledger");
  };

  const handleCancel = () => {
    setIncomeData(backupData.current.income);
    setExpenseData(backupData.current.expenses);
    setIsEditing(false);
  };

  const handleSave = () => {
    localStorage.setItem("budget_income", JSON.stringify(incomeData));
    localStorage.setItem("budget_expenses", JSON.stringify(expenseData));
    
    const newSnapshot = { 
      id: Date.now(), timestamp: new Date().toLocaleString(), 
      income: JSON.parse(JSON.stringify(incomeData)), expenses: JSON.parse(JSON.stringify(expenseData)) 
    };
    const updatedVersions = [newSnapshot, ...versions].slice(0, 15);
    setVersions(updatedVersions);
    localStorage.setItem("budget_versions", JSON.stringify(updatedVersions));
    setIsEditing(false);
  };

  const handleRestoreVersion = (version) => {
    if(window.confirm(`Are you sure you want to restore the budget from ${version.timestamp}?`)) {
      setIncomeData(version.income);
      setExpenseData(version.expenses);
      localStorage.setItem("budget_income", JSON.stringify(version.income));
      localStorage.setItem("budget_expenses", JSON.stringify(version.expenses));
    }
  };

  const handleLogToAnalytics = () => {
    const defaultLabel = new Date().toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
    const label = window.prompt("Enter a label for this verified record:", defaultLabel);
    if (!label) return;
    const newLog = { id: Date.now(), label, income: JSON.parse(JSON.stringify(incomeData)), expenses: JSON.parse(JSON.stringify(expenseData)) };
    setHistoryLogs([...historyLogs, newLog]);
  };

  const handleClearHistory = () => {
    if(window.confirm("Are you sure you want to erase all historical analytics data? This cannot be undone.")) { setHistoryLogs([]); }
  };

  // Transaction Math wrapper
  const updateExpenseState = (newData) => setExpenseData(newData);
  const updateIncomeState = (newData) => setIncomeData(newData);

  // Dynamic Math values
  const TOTAL_SPEND = expenseData.reduce((s, c) => s + c.total, 0);
  const SURPLUS = incomeData.total - TOTAL_SPEND;

  // The "Package" we provide to the rest of the app
  const value = {
    incomeData, expenseData, versions, historyLogs, themeKey, isEditing, viewMode,
    TOTAL_SPEND, SURPLUS,
    setThemeKey, setIsEditing, setViewMode,
    handleEditStart, handleCancel, handleSave, handleRestoreVersion, 
    handleLogToAnalytics, handleClearHistory,
    updateExpenseState, updateIncomeState
  };

  return (
    <BudgetContext.Provider value={value}>
      {children}
    </BudgetContext.Provider>
  );
}