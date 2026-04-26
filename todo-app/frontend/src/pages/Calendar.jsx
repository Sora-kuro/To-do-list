// src/pages/Calendar.jsx
import { useState, useEffect } from "react";
import { taskApi } from "../services/api";


export default function Calendar() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [tasks, setTasks] = useState([]);
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [loading, setLoading] = useState(false);

  // Загружаем задачи при смене месяца
  useEffect(() => {
    loadMonthTasks();
  }, [viewDate]);

  async function loadMonthTasks() {
    setLoading(true);
    const year  = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const start = new Date(year, month, 1).toISOString();
    const end   = new Date(year, month + 1, 0, 23, 59, 59).toISOString();

    try {
      const res = await taskApi.getCalendar(start, end);
      setTasks(res.data);
    } catch {
      // Если backend недоступен — показываем пустой календарь
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }

  // Предыдущий/следующий месяц
  function prevMonth() {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
    setSelectedDay(1);
  }
  function nextMonth() {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
    setSelectedDay(1);
  }

  // Генерируем дни месяца
  const year  = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay(); // 0=Sun
  // Приводим к пн=0
  const startOffset = (firstWeekday + 6) % 7;

  // Задачи по дням для точек-индикаторов
  const tasksByDay = {};
  tasks.forEach((t) => {
    if (t.deadline) {
      const d = new Date(t.deadline).getDate();
      if (!tasksByDay[d]) tasksByDay[d] = [];
      tasksByDay[d].push(t);
    }
  });

  // Задачи выбранного дня
  const selectedTasks = tasksByDay[selectedDay] ?? [];

  const monthName = viewDate.toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
  const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const priorityClass = { HIGH: "priority-high", MEDIUM: "priority-medium", LOW: "priority-low" };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto animate-slide-up">

      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-violet-100">Календарь</h1>
        <p className="text-violet-400 text-sm mt-0.5">Дедлайны задач</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ===== Мини-календарь ===== */}
        <div className="glass-card p-5">

          {/* Навигация по месяцам */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={prevMonth}
              className="p-2 rounded-xl text-violet-400 hover:text-violet-100 
                         hover:bg-violet-700/60 transition-all"
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <span className="text-violet-100 font-medium capitalize text-sm">{monthName}</span>
            <button
              onClick={nextMonth}
              className="p-2 rounded-xl text-violet-400 hover:text-violet-100 
                         hover:bg-violet-700/60 transition-all"
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          </div>

          {/* Дни недели */}
          <div className="grid grid-cols-7 mb-2">
            {weekdays.map((w) => (
              <div key={w} className="text-center text-violet-500 text-xs font-medium py-1">
                {w}
              </div>
            ))}
          </div>

          {/* Сетка дней */}
          <div className="grid grid-cols-7 gap-1">
            {/* Пустые ячейки до первого числа */}
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {/* Дни месяца */}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const isToday  = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              const isSelected = day === selectedDay;
              const hasTasks = !!tasksByDay[day]?.length;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`
                    relative aspect-square flex flex-col items-center justify-center rounded-xl
                    text-sm font-medium transition-all duration-150
                    ${isSelected
                      ? "bg-violet-500 text-white shadow-glow-sm"
                      : isToday
                      ? "bg-violet-800 text-violet-200 ring-1 ring-violet-500"
                      : "text-violet-300 hover:bg-violet-800/60"
                    }
                  `}
                >
                  {day}
                  {/* Точка — есть задачи */}
                  {hasTasks && (
                    <span className={`absolute bottom-1 w-1 h-1 rounded-full ${
                      isSelected ? "bg-white" : "bg-violet-400"
                    }`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Легенда */}
          <div className="flex items-center gap-3 mt-4 pt-3 border-t border-violet-700/40">
            <span className="flex items-center gap-1.5 text-xs text-violet-400">
              <span className="w-2 h-2 rounded-full bg-violet-400 inline-block" />
              Есть задачи
            </span>
            <span className="flex items-center gap-1.5 text-xs text-violet-400">
              <span className="w-4 h-4 rounded-lg bg-violet-500 inline-block" />
              Выбран
            </span>
          </div>
        </div>

        {/* ===== Задачи выбранного дня ===== */}
        <div className="glass-card p-5">
          <h2 className="text-violet-200 font-medium mb-4 text-sm">
            {new Date(year, month, selectedDay).toLocaleDateString("ru-RU", {
              weekday: "long", day: "numeric", month: "long"
            })}
          </h2>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : selectedTasks.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-3xl mb-2">📅</p>
              <p className="text-violet-400 text-sm">Нет задач с дедлайном в этот день</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {selectedTasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-3 rounded-xl border transition-all
                    ${task.completed
                      ? "bg-violet-900/30 border-violet-700/30 opacity-60"
                      : "bg-violet-900/60 border-violet-600/50 hover:border-violet-500"
                    }`}
                >
                  <div className="flex items-start gap-2">
                    {/* Статус выполнения */}
                    <div className={`mt-0.5 w-4 h-4 rounded-md border-2 flex items-center 
                                     justify-center flex-shrink-0
                                     ${task.completed
                                       ? "bg-violet-500 border-violet-500"
                                       : "border-violet-500"
                                     }`}>
                      {task.completed && (
                        <svg width="9" height="9" fill="none" viewBox="0 0 12 12">
                          <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${
                        task.completed ? "line-through text-violet-500" : "text-violet-100"
                      }`}>
                        {task.title}
                      </p>

                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className={priorityClass[task.priority]}>
                          {{ HIGH: "Высокий", MEDIUM: "Средний", LOW: "Низкий" }[task.priority]}
                        </span>
                        {task.category && (
                          <span className="text-xs text-violet-400 bg-violet-800/60 px-1.5 py-0.5 rounded-full">
                            {task.category.icon} {task.category.name}
                          </span>
                        )}
                        {task.deadline && (
                          <span className="text-xs text-violet-500">
                            {new Date(task.deadline).toLocaleTimeString("ru-RU", {
                              hour: "2-digit", minute: "2-digit"
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===== Список всех задач месяца ===== */}
      {tasks.length > 0 && (
        <div className="glass-card p-5 mt-6">
          <h2 className="text-violet-200 font-medium mb-4 text-sm">
            Все дедлайны в {monthName} ({tasks.length})
          </h2>
          <div className="flex flex-col gap-2">
            {tasks.map((task) => (
              <div key={task.id}
                   className="flex items-center gap-3 py-2 border-b border-violet-700/30 last:border-0">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  task.completed ? "bg-violet-600" :
                  task.priority === "HIGH" ? "bg-red-400" :
                  task.priority === "MEDIUM" ? "bg-amber-400" : "bg-teal-400"
                }`} />
                <span className={`text-sm flex-1 truncate ${
                  task.completed ? "line-through text-violet-500" : "text-violet-200"
                }`}>
                  {task.title}
                </span>
                <span className="text-violet-500 text-xs flex-shrink-0">
                  {new Date(task.deadline).toLocaleDateString("ru-RU", {
                    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
