// src/services/api.js
// Централизованный HTTP-клиент для работы с Spring Boot REST API

import axios from "axios";

// Базовый URL backend (Spring Boot)
const BASE_URL = "http://localhost:8080/api";

// Создаём экземпляр axios с настройками по умолчанию
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 секунд таймаут
});

// ===== Интерцепторы =====

// Логирование запросов (в dev режиме)
api.interceptors.request.use((config) => {
  console.debug(`[API] ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

// Единая обработка ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.errors ||
      "Произошла ошибка сервера";
    console.error("[API Error]", message);
    return Promise.reject(error);
  }
);

// ===== Tasks API =====

export const taskApi = {
  /** Получить все задачи с фильтрами */
  getAll: (params = {}) => api.get("/tasks", { params }),

  /** Получить задачу по ID */
  getById: (id) => api.get(`/tasks/${id}`),

  /** Создать задачу */
  create: (data) => api.post("/tasks", data),

  /** Обновить задачу */
  update: (id, data) => api.put(`/tasks/${id}`, data),

  /** Удалить задачу */
  delete: (id) => api.delete(`/tasks/${id}`),

  /** Переключить выполнение */
  toggle: (id) => api.patch(`/tasks/${id}/toggle`),

  /** Задачи для календаря в диапазоне дат */
  getCalendar: (start, end) =>
    api.get("/tasks/calendar", { params: { start, end } }),

  /** Статистика для Dashboard */
  getStats: () => api.get("/tasks/stats"),
};

// ===== Categories API =====

export const categoryApi = {
  /** Получить все категории */
  getAll: () => api.get("/tasks/categories"),

  /** Создать категорию */
  create: (data) => api.post("/categories", data),

  /** Обновить категорию */
  update: (id, data) => api.put(`/categories/${id}`, data),

  /** Удалить категорию */
  delete: (id) => api.delete(`/categories/${id}`),
};

export default api;
