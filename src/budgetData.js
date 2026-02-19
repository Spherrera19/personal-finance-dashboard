// src/budgetData.js

export const INCOME = {
  total: 6200,
  sources: [
    { label: "Primary Salary", amount: 5500, color: "#34D399" },
    { label: "Side Income", amount: 700, color: "#059669" }
  ]
};

export const DISPLAY_CATS = [
  {
    id: "housing",
    label: "Housing & Utilities",
    color: "#60A5FA", 
    icon: "⌂",
    total: 2150,
    items: [
      { label: "Rent / Mortgage", amount: 1900, transactions: [] },
      { label: "Electricity & Gas", amount: 150, transactions: [] },
      { label: "Internet", amount: 100, transactions: [] }
    ]
  },
  {
    id: "transportation",
    label: "Transportation",
    color: "#FBBF24", 
    icon: "◵",
    total: 550,
    items: [
      { label: "Auto Loan", amount: 350, transactions: [] },
      { label: "Fuel", amount: 120, transactions: [] },
      { label: "Insurance", amount: 80, transactions: [] }
    ]
  },
  {
    id: "food",
    label: "Food & Dining",
    color: "#F87171", 
    icon: "○",
    total: 800,
    items: [
      { label: "Groceries", amount: 550, transactions: [] },
      { label: "Restaurants & Bars", amount: 250, transactions: [] }
    ]
  },
  {
    id: "lifestyle",
    label: "Lifestyle & Shopping",
    color: "#A855F7", 
    icon: "❖",
    total: 300,
    items: [
      { label: "Subscriptions", amount: 50, transactions: [] },
      { label: "Personal Care", amount: 100, transactions: [] },
      { label: "Entertainment", amount: 150, transactions: [] }
    ]
  },
  {
    id: "debt",
    label: "Debt Obligations",
    color: "#94A3B8", 
    icon: "⨯",
    total: 400,
    items: [
      { label: "Student Loan", amount: 250, transactions: [] },
      { label: "Credit Card Minimum", amount: 150, transactions: [] }
    ]
  }
];