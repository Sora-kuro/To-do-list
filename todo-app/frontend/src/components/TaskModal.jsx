import { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./datepicker-custom.css"; // Файл для твоих стилей

export default function TaskModal({ task, onSave, onClose }) {
  const isEdit = !!task;

  const [form, setForm] = useState({
    title:       task?.title       ?? "",
    description: task?.description ?? "",
    priority:    task?.priority    ?? "MEDIUM",
    deadline:    task?.deadline ? toInputDatetime(task.deadline) : "",
    categoryId:  task?.category?.id ? String(task.category.id) : "",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      title:       task?.title       ?? "",
      description: task?.description ?? "",
      priority:    task?.priority    ?? "MEDIUM",
      deadline:    task?.deadline ? toInputDatetime(task.deadline) : "",
      categoryId:  task?.category?.id ? String(task.category.id) : "",
    });
  }, [task]);

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit() {
    if (!form.title.trim()) {
      setErrors({ title: "Заголовок обязателен" });
      return;
    }
    setSaving(true);
    try {
          let finalDeadline = null;

          if (form.deadline) {
            // Разделяем строку из инпута на Дату и Время
            // form.deadline выглядит как "2026-04-27T12:33"
            const [datePart, timePart] = form.deadline.split("T");

            let targetTime = timePart;

            // Если время 00:00 (пользователь не менял), ставим 18:00
            if (timePart === "00:00") {
              targetTime = "18:00:00";
            } else {
              // Добавляем секунды к пользовательскому времени для корректного формата
              targetTime = `${timePart}:00`;
            }

            // Собираем ISO строку вручную, чтобы избежать искажения часовыми поясами
            // Это отправит время именно так, как оно написано в инпуте
            finalDeadline = `${datePart}T${targetTime}`;
          }

          await onSave({
            ...form,
            title: form.title.trim(),
            categoryId: form.categoryId ? Number(form.categoryId) : null,
            deadline: finalDeadline,
          });
        } catch (e) {
      console.error("Save error:", e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
         onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="glass-card w-full max-w-lg p-6 bg-[#1a1625] border border-violet-500/20 rounded-xl">
        <h2 className="text-lg font-semibold text-violet-100 mb-5">
          {isEdit ? "Редактировать задачу" : "Новая задача"}
        </h2>

        <div className="flex flex-col gap-4">
          <input
            type="text"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="Название задачи..."
            className={`input-field w-full ${errors.title ? 'border-red-500' : ''}`}
          />

          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Описание..."
            className="input-field w-full h-24 resize-none"
          />

          <div className="grid grid-cols-2 gap-3">
            <select value={form.priority} onChange={(e) => set("priority", e.target.value)} className="input-field">
              <option value="HIGH">🔴 Высокий</option>
              <option value="MEDIUM">🟡 Средний</option>
              <option value="LOW">🟢 Низкий</option>
            </select>

            <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="input-field">
              <option value="">Без категории</option>
              <option value="1">💼 Работа</option>
              <option value="2">🎓 Учеба</option>
              <option value="3">🏠 Личное</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-violet-400 ml-1">Дедлайн</label>
            <DatePicker
              selected={form.deadline ? new Date(form.deadline) : null}
              onChange={(date) => {
                // Наша логика: если время не трогали (00:00), ставим 18:00
                if (date && date.getHours() === 0 && date.getMinutes() === 0) {
                  date.setHours(18, 0, 0);
                }
                // Сохраняем в формат, который понимает твой стейт
                const offset = date.getTimezoneOffset() * 60000;
                const localISOTime = new Date(date.getTime() - offset).toISOString().slice(0, 16);
                set("deadline", localISOTime);
              }}
              showTimeSelect
              timeFormat="HH:mm"
              timeIntervals={15}
              dateFormat="dd.MM.yyyy HH:mm"
              className="input-field w-full" // Твой фиолетовый стиль применится и сюда
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-violet-300 hover:text-white transition-colors">Отмена</button>
          <button onClick={handleSubmit} disabled={saving} className="btn-primary">
            {saving ? "..." : isEdit ? "Сохранить" : "Создать"}
          </button>
        </div>
      </div>
    </div>
  );
}

function toInputDatetime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const offset = d.getTimezoneOffset() * 60000;
  return (new Date(d.getTime() - offset)).toISOString().slice(0, 16);
}