# Personal Finance Dashboard

A dynamic, client-side React web application designed to track cash flow, categorize expenses, and visualize financial trends without requiring a backend database. 

## 🚀 Features

* **Visual Analytics Engine:** Built with Recharts to provide dynamic Doughnut (Allocation), Bar (Budget vs Spend), Line (Historical Trends), and Waterfall (Cash Flow) charts.
* **Persistent State Management:** Utilizes React Context API alongside browser Local Storage to ensure user data and custom themes persist across sessions.
* **Version Control System:** Includes a custom "Draft & Restore" feature, allowing users to safely test budget changes, save snapshots, and restore previous financial states via a sliding drawer.
* **Transaction Drill-Downs:** Users can click into top-level budget categories to view, add, or delete specific line-item transactions. Math recalculates automatically recursively up the tree.
* **Dynamic Theming:** CSS-in-JS architecture supporting 4 distinct color themes (Dark, Light, Midnight, Monochrome) that apply instantly without page reloads.

## 🛠️ Tech Stack

* **Framework:** React 18 + Vite
* **State Management:** React Context API + Hooks (`useState`, `useEffect`, `useRef`)
* **Data Visualization:** Recharts (SVG-based charting)
* **Styling:** CSS-in-JS (Inline dynamic styling) + Flexbox/Grid

## ⚙️ Local Installation
