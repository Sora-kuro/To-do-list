// src/pages/Tasks.jsx
import { useState, useEffect } from "react";
import { taskApi, categoryApi } from "../services/api";
import TaskModal from "../components/TaskModal";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Состояние для блокировки повторных нажатий во время обработки
  const [processingIds, setProcessingIds] = useState(new Set());

  const [activeTab, setActiveTab] = useState("active");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterPriority, setFilterPriority] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [tasksRes, catsRes] = await Promise.all([
        taskApi.getAll(),
        categoryApi.getAll(),
      ]);
      setTasks(tasksRes.data);
      setCategories(catsRes.data);
    } catch {
      setError("Не удалось загрузить задачи");
    } finally {
      setLoading(false);
    }
  }

  // Оптимизированное обновление списка без полного сброса стейта
  async function refreshTasks() {
    try {
      const res = await taskApi.getAll();
      setTasks(res.data);
    } catch (err) { console.error(err); }
  }

  async function handleToggle(id) {
    // Если эта задача уже обрабатывается, игнорируем клик (защита от глюков)
    if (processingIds.has(id)) return;

    try {
      // Блокируем задачу для кликов
      setProcessingIds(prev => new Set(prev).add(id));

      // 1. Мгновенно меняем статус в UI (Optimistic Update)
      setTasks(prev => prev.map(t =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ));

      // 2. Анимация исчезновения
      const el = document.querySelector(`[data-task-id="${id}"]`);
      if (el) {
        el.style.transition = "all 0.4s ease";
        el.style.opacity = "0";
        el.style.transform = "translateX(20px)";
      }

      // 3. Отправляем на сервер и ждем ответа
      await taskApi.toggle(id);

      // 4. После ответа обновляем данные и разблокируем
      setTimeout(async () => {
        await refreshTasks();
        setProcessingIds(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, 400);

    } catch {
      alert("Ошибка обновления");
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      // Возвращаем как было при ошибке
      refreshTasks();
    }
  }

  async function handleDelete(id) {
    if (!confirm("Удалить задачу?")) return;
    try {
      await taskApi.delete(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch {
      alert("Ошибка удаления");
    }
  }

  const handleSave = async (taskData) => {
    try {
      if (editingTask) await taskApi.update(editingTask.id, taskData);
      else await taskApi.create(taskData);
      setModalOpen(false);
      await refreshTasks();
    } catch { alert("Ошибка сохранения"); }
  };

  const openEdit = (task) => {
    setEditingTask({ ...task, categoryId: task.category?.id ? String(task.category.id) : "" });
    setModalOpen(true);
  };

  const now = new Date();
  const filteredBase = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory ? String(t.category?.id) === filterCategory : true;
    const matchPri = filterPriority ? t.priority === filterPriority : true;
    return matchSearch && matchCat && matchPri;
  });

  const overdueTasks = filteredBase.filter(t => !t.completed && t.deadline && new Date(t.deadline) < now);
  const doneTasks = filteredBase.filter(t => t.completed);
  const activeTasks = filteredBase.filter(t => !t.completed && (!t.deadline || new Date(t.deadline) >= now));

  const displayTasks = activeTab === "overdue" ? overdueTasks : activeTab === "done" ? doneTasks : activeTasks;

  const priorityLabel = { HIGH: "Высокий", MEDIUM: "Средний", LOW: "Низкий" };
  const priorityClass = { HIGH: "priority-high", MEDIUM: "priority-medium", LOW: "priority-low" };

  if (loading) return <div className="p-20 text-center text-violet-400">Загрузка...</div>;

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-violet-100">Задачи</h1>
        <button onClick={() => { setEditingTask(null); setModalOpen(true); }} className="btn-primary">
          + Добавить задачу
        </button>
      </div>

      {/* Фильтры */}
      <div className="glass-card p-4 mb-6 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Поиск задач..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field flex-1 min-w-48 text-sm py-2"
        />
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="input-field w-auto text-sm py-2">
          <option value="">Все категории</option>
          <option value="1">💼 Работа</option>
          <option value="2">🎓 Учеба</option>
          <option value="3">🏠 Личное</option>
        </select>
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="input-field w-auto text-sm py-2">
          <option value="">Все приоритеты</option>
          <option value="HIGH">Высокий</option>
          <option value="MEDIUM">Средний</option>
          <option value="LOW">Низкий</option>
        </select>
      </div>

      {/* Вкладки */}
      <div className="flex gap-2 mb-6 bg-violet-900/20 p-1 rounded-xl border border-violet-700/30">
        <button onClick={() => setActiveTab("active")} className={`flex-1 py-2 rounded-lg text-sm transition-all ${activeTab === "active" ? "bg-violet-600 text-white" : "text-violet-400"}`}>
          Активные ({activeTasks.length})
        </button>
        <button onClick={() => setActiveTab("overdue")} className={`flex-1 py-2 rounded-lg text-sm transition-all ${activeTab === "overdue" ? "bg-red-600 text-white" : "text-violet-400"}`}>
          Просрочено ({overdueTasks.length})
        </button>
        <button onClick={() => setActiveTab("done")} className={`flex-1 py-2 rounded-lg text-sm transition-all ${activeTab === "done" ? "bg-emerald-600 text-white" : "text-violet-400"}`}>
          Завершено ({doneTasks.length})
        </button>
      </div>

      {/* Список задач */}
      <div className="flex flex-col gap-3">
        {displayTasks.length === 0 ? (
          <p className="text-center text-violet-500 py-10">Тут пока пусто</p>
        ) : (
          displayTasks.map((task) => (
            <div
              key={task.id}
              data-task-id={task.id}
              className={`task-card flex items-center gap-4 transition-all duration-300 ${task.completed ? "opacity-70" : ""}`}
            >
              <button
                onClick={() => handleToggle(task.id)}
                disabled={processingIds.has(task.id)}
                className={`w-6 h-6 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 ${
                  task.completed ? "bg-violet-600 border-violet-600" : "border-violet-500 hover:border-violet-300"
                } ${processingIds.has(task.id) ? "cursor-wait opacity-50" : ""}`}
              >
                {task.completed && <span className="text-white text-xs font-bold">✓</span>}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`text-sm font-medium ${task.completed ? "line-through text-violet-500" : "text-violet-100"}`}>
                    {task.title}
                  </p>
                  <span className={priorityClass[task.priority]}>{priorityLabel[task.priority]}</span>
                </div>
                <div className="flex gap-3 mt-1">
                  <span className="text-[10px] bg-violet-800/50 px-2 rounded-full text-violet-300 border border-violet-700/30">
                    {task.category?.name || 'Категория'}
                  </span>
                  {task.deadline && (
                    <span className={`text-[10px] ${activeTab === 'overdue' ? 'text-red-400' : 'text-violet-500'}`}>
                      📅 {new Date(task.deadline).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-1">
                <button onClick={() => openEdit(task)} className="text-violet-400 p-1 hover:text-white">✎</button>
                <button onClick={() => handleDelete(task.id)} className="text-violet-500 p-1 hover:text-red-400">🗑</button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && <TaskModal task={editingTask} categories={categories} onSave={handleSave} onClose={() => setModalOpen(false)} />}
    </div>
  );
}