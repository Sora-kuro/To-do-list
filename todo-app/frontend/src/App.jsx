// src/App.jsx
import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";

// Иконки (inline SVG чтобы не добавлять зависимость)
const Icons = {
  Dashboard: () => (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  ),
  Tasks: () => (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
    </svg>
  ),
  Calendar: () => (
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
    </svg>
  ),
  Menu: () => (
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M4 6h16M4 12h16M4 18h16"/>
    </svg>
  ),
};

/**
 * Главный компонент приложения.
 * Содержит layout: боковая навигация + основной контент.
 * React Router управляет переключением страниц без перезагрузки.
 */
export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Router>
      <div className="flex h-screen bg-violet-950 overflow-hidden">

        {/* ===== Боковая навигация ===== */}
        <aside
          className={`flex flex-col ${sidebarOpen ? "w-64" : "w-16"} 
                      bg-violet-900 border-r border-violet-700/50 transition-all duration-300 
                      flex-shrink-0`}
        >
          {/* Логотип */}
          <div className="flex items-center gap-3 px-4 py-5 border-b border-violet-700/50">
            <div className="w-9 h-9 bg-violet-500 rounded-xl flex items-center justify-center 
                            shadow-glow-sm flex-shrink-0">
              <svg width="18" height="18" fill="white" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
            </div>
            {sidebarOpen && (
              <div className="animate-fade-in">
                <p className="font-semibold text-violet-100 text-sm leading-tight">TodoApp</p>
                <p className="text-violet-400 text-xs">Управление задачами</p>
              </div>
            )}
          </div>

          {/* Навигационные ссылки */}
          <nav className="flex flex-col gap-1 p-3 flex-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icons.Dashboard />
              {sidebarOpen && <span className="animate-fade-in">Dashboard</span>}
            </NavLink>

            <NavLink
              to="/tasks"
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icons.Tasks />
              {sidebarOpen && <span className="animate-fade-in">Задачи</span>}
            </NavLink>

            <NavLink
              to="/calendar"
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icons.Calendar />
              {sidebarOpen && <span className="animate-fade-in">Календарь</span>}
            </NavLink>
          </nav>

          {/* Кнопка сворачивания */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="m-3 p-2 rounded-xl text-violet-400 hover:text-violet-200 
                       hover:bg-violet-800/60 transition-all duration-200 self-start"
          >
            <Icons.Menu />
          </button>
        </aside>

        {/* ===== Основной контент ===== */}
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/"         element={<Dashboard />} />
            <Route path="/tasks"    element={<Tasks />} />
            <Route path="/calendar" element={<Calendar />} />
          </Routes>
        </main>

      </div>
    </Router>
  );
}
