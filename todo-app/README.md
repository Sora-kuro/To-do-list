# TodoApp — Full-Stack приложение

> Modern Dark Violet UI · Spring Boot · React · Tailwind CSS

## Стек технологий

| Слой       | Технология                     |
|------------|-------------------------------|
| Backend    | Java 17 + Spring Boot 3.2     |
| Frontend   | React 18 + Vite + Tailwind CSS |
| База данных | H2 (dev) / PostgreSQL (prod)  |
| API        | REST + JSON                    |
| Стиль      | Glassmorphism, Dark Violet     |

---

## Быстрый старт

### 1. Запуск Backend (Spring Boot)

```bash
cd backend
./mvnw spring-boot:run
```

Сервер стартует на **http://localhost:8080**

- H2 консоль: http://localhost:8080/h2-console
  - JDBC URL: `jdbc:h2:mem:tododb`
  - User: `sa`, Password: (пусто)

### 2. Запуск Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Приложение откроется на **http://localhost:3000**

---

## Структура проекта

```
todo-app/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/todoapp/
│       ├── TodoApplication.java          # Точка входа
│       ├── model/
│       │   ├── Task.java                 # Сущность задачи
│       │   └── Category.java             # Сущность категории
│       ├── repository/
│       │   ├── TaskRepository.java       # JPA репозиторий задач
│       │   └── CategoryRepository.java   # JPA репозиторий категорий
│       ├── service/
│       │   ├── TaskService.java          # Бизнес-логика задач
│       │   └── CategoryService.java      # Бизнес-логика категорий
│       ├── controller/
│       │   ├── TaskController.java       # REST API /api/tasks
│       │   └── CategoryController.java   # REST API /api/categories
│       ├── dto/
│       │   ├── TaskDTO.java              # Входные данные задачи
│       │   ├── TaskResponseDTO.java      # Ответ с задачей
│       │   ├── CategoryDTO.java          # Данные категории
│       │   └── DashboardStatsDTO.java    # Статистика
│       ├── exception/
│       │   ├── GlobalExceptionHandler.java
│       │   ├── ResourceNotFoundException.java
│       │   └── BusinessException.java
│       └── config/
│           ├── WebConfig.java            # CORS настройки
│           └── DataInitializer.java      # Тестовые данные
│
└── frontend/
    ├── src/
    │   ├── main.jsx                      # Точка входа React
    │   ├── App.jsx                       # Router + Layout
    │   ├── index.css                     # Глобальные стили Dark Violet
    │   ├── pages/
    │   │   ├── Dashboard.jsx             # Страница статистики
    │   │   ├── Tasks.jsx                 # Список задач с фильтрами
    │   │   └── Calendar.jsx              # Календарь дедлайнов
    │   ├── components/
    │   │   └── TaskModal.jsx             # Модалка создания/редактирования
    │   └── services/
    │       └── api.js                    # Axios HTTP клиент
    ├── tailwind.config.js                # Dark Violet палитра
    ├── vite.config.js                    # Vite + dev proxy
    └── index.html
```

---

## REST API

### Задачи (`/api/tasks`)

| Метод  | URL                      | Описание                        |
|--------|--------------------------|---------------------------------|
| GET    | /api/tasks               | Список задач (с фильтрами)      |
| POST   | /api/tasks               | Создать задачу                  |
| GET    | /api/tasks/{id}          | Получить задачу по ID           |
| PUT    | /api/tasks/{id}          | Обновить задачу                 |
| DELETE | /api/tasks/{id}          | Удалить задачу                  |
| PATCH  | /api/tasks/{id}/toggle   | Переключить выполнение          |
| GET    | /api/tasks/calendar      | Задачи в диапазоне дат          |
| GET    | /api/tasks/stats         | Статистика для Dashboard        |

**Параметры фильтрации (GET /api/tasks):**
- `keyword` — поиск по тексту
- `categoryId` — ID категории
- `priority` — HIGH | MEDIUM | LOW
- `completed` — true | false

### Категории (`/api/categories`)

| Метод  | URL                    | Описание            |
|--------|------------------------|---------------------|
| GET    | /api/categories        | Все категории       |
| POST   | /api/categories        | Создать категорию   |
| PUT    | /api/categories/{id}   | Обновить категорию  |
| DELETE | /api/categories/{id}   | Удалить категорию   |

---

## Пример запроса (создание задачи)

Запрос: `POST /api/tasks`
```json
{
  "title": "Написать отчет",
  "description": "Квартальный финансовый отчет",
  "priority": "HIGH",
  "deadline": "2025-12-31T18:00:00",
  "categoryId": 1
}

---

## Переход на PostgreSQL (продакшен)

1. Раскомментируйте блок PostgreSQL в `application.properties`
2. Создайте базу данных: `CREATE DATABASE tododb;`
3. Укажите ваши username/password

---

## Дизайн

Приложение использует тему **Modern Dark Violet**:

- Основной фон: `#0a0816` (почти чёрный с фиолетовым)
- Акцентный: `#7F77DD` (яркий фиолетовый)
- Карточки: glassmorphism с `backdrop-filter: blur(12px)`
- Анимации: `fade-in`, `slide-up`
- Закруглённые углы: `rounded-xl`
