// src/pages/Dashboard.jsx
import { useState, useEffect } from "react";
import { taskApi } from "../services/api";

/**
 * Страница Dashboard — главная панель с общей статистикой.
 * Реализована логика "Чистых активных" задач.
 */
export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      // Загружаем статистику и ВСЕ задачи, чтобы точно рассчитать просроченные
      const [statsRes, tasksRes] = await Promise.all([
        taskApi.getStats(),
        taskApi.getAll(),
      ]);
      setStats(statsRes.data);
      // Для списка "Ближайшие" берем только невыполненные
      setRecentTasks(tasksRes.data.filter(t => !t.completed).slice(0, 5));
    } catch (err) {
      setError("Не удалось загрузить данные. Убедитесь, что backend запущен.");
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} onRetry={loadData} />;

  // --- ЛОГИКА РАСЧЕТА "ЧИСТЫХ АКТИВНЫХ" ---
  const now = new Date();
  const total = stats?.totalTasks ?? 0;
  const completed = stats?.completedTasks ?? 0;
  const overdue = stats?.overdueTasks ?? 0;

  // Актуальные = Всего - Выполненные - Просроченные
  const pureActive = total - completed - overdue;

  // Процент выполнения
  const pct = total > 0 ? (completed / total) * 100 : 0;

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto animate-slide-up">

      {/* Заголовок */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-violet-100">Dashboard</h1>
        <p className="text-violet-400 mt-1 text-sm">
          Обзор ваших задач и прогресса
        </p>
      </div>

      {/* ===== Stat Cards ===== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Всего задач"
          value={total}
          icon="📋"
          color="violet"
        />
        <StatCard
          label="Актуальные"
          value={pureActive < 0 ? 0 : pureActive}
          icon="⚡"
          color="blue"
        />
        <StatCard
          label="Выполнено"
          value={completed}
          icon="✅"
          color="teal"
        />
        <StatCard
          label="Просрочено"
          value={overdue}
          icon="⚠️"
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        {/* ===== Прогресс выполнения ===== */}
        <div className="glass-card p-6">
          <h2 className="text-violet-200 font-medium mb-4">Прогресс выполнения</h2>
          <div className="flex items-end gap-4 mb-4">
            <span className="text-4xl font-semibold text-violet-100">
              {pct.toFixed(0)}%
            </span>
            <span className="text-violet-400 text-sm mb-1">задач завершено</span>
          </div>
          {/* Прогресс-бар */}
          <div className="h-3 bg-violet-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-violet-300 rounded-full transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-violet-500 mt-2">
            <span>{completed} выполнено</span>
            <span>из {total} задач</span>
          </div>
        </div>

        {/* ===== По приоритетам ===== */}
        <div className="glass-card p-6">
          <h2 className="text-violet-200 font-medium mb-4">По приоритетам</h2>
          <div className="flex flex-col gap-3">
            {[
              { key: "HIGH",   label: "Высокий", color: "bg-red-500",    textColor: "text-red-300"  },
              { key: "MEDIUM", label: "Средний", color: "bg-amber-500",  textColor: "text-amber-300"},
              { key: "LOW",    label: "Низкий",  color: "bg-teal-500",   textColor: "text-teal-300" },
            ].map(({ key, label, color, textColor }) => {
              const count = stats?.tasksByPriority?.[key] ?? 0;
              const barPct = total > 0 ? (count / total * 100) : 0;
              return (
                <div key={key} className="flex items-center gap-3">
                  <span className={`text-xs font-medium w-16 ${textColor}`}>{label}</span>
                  <div className="flex-1 h-2 bg-violet-900 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${color} rounded-full transition-all duration-500`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <span className="text-violet-400 text-xs w-5 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===== По категориям ===== */}
      {stats?.tasksByCategory && Object.keys(stats.tasksByCategory).length > 0 && (
        <div className="glass-card p-6 mb-8">
          <h2 className="text-violet-200 font-medium mb-4">По категориям</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {Object.entries(stats.tasksByCategory).map(([name, count]) => (
              <div key={name} className="bg-violet-900/60 rounded-xl p-3 border border-violet-700/50">
                <p className="text-violet-300 text-sm font-medium truncate">{name}</p>
                <p className="text-violet-100 text-xl font-semibold mt-1">{count}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== Актуальные задачи (Ближайшие) ===== */}
      <div className="glass-card p-6">
        <h2 className="text-violet-200 font-medium mb-4">Ближайшие к выполнению</h2>
        {recentTasks.length === 0 ? (
          <p className="text-violet-500 text-sm text-center py-4">Нет активных задач 🎉</p>
        ) : (
          <div className="flex flex-col gap-2">
            {recentTasks.map((task) => {
              const isTaskOverdue = task.deadline && new Date(task.deadline) < now;
              return (
                <div key={task.id}
                     className={`flex items-center gap-3 p-3 bg-violet-900/50 rounded-xl
                                border ${isTaskOverdue ? 'border-red-500/40' : 'border-violet-700/40'}
                                hover:border-violet-500/60 transition-all`}>
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    task.priority === "HIGH" ? "bg-red-400" :
                    task.priority === "MEDIUM" ? "bg-amber-400" : "bg-teal-400"
                  }`} />
                  <span className="text-violet-200 text-sm flex-1 truncate">{task.title}</span>
                  {task.deadline && (
                    <span className={`text-xs flex-shrink-0 ${isTaskOverdue ? 'text-red-400 font-bold' : 'text-violet-500'}`}>
                      {isTaskOverdue ? 'Просрочено' : new Date(task.deadline).toLocaleDateString("ru-RU", { day: "numeric", month: "short" })}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ===== Дочерние компоненты =====

function StatCard({ label, value, icon, color }) {
  const colorMap = {
    violet: "text-violet-100 border-violet-600/50 bg-violet-900/20",
    blue:   "text-blue-300 border-blue-700/50 bg-blue-900/20",
    teal:   "text-teal-300 border-teal-700/50 bg-teal-900/20",
    red:    "text-red-300 border-red-700/50 bg-red-900/20",
  };
  return (
    <div className={`stat-card p-4 rounded-2xl border flex flex-col items-center gap-1 transition-transform hover:scale-105 ${colorMap[color]}`}>
      <span className="text-2xl mb-1">{icon}</span>
      <span className="text-3xl font-bold">{value}</span>
      <span className="text-xs uppercase tracking-wider opacity-70">{label}</span>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-full min-h-[400px]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-violet-400 text-sm">Загрузка аналитики...</p>
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex items-center justify-center h-full min-h-[400px]">
      <div className="glass-card p-8 max-w-md text-center">
        <p className="text-2xl mb-3">⚠️</p>
        <p className="text-violet-200 mb-1 font-medium">Ошибка загрузки</p>
        <p className="text-violet-400 text-sm mb-4">{message}</p>
        <button onClick={onRetry} className="btn-primary text-sm px-6">
          Повторить запрос
        </button>
      </div>
    </div>
  );
}