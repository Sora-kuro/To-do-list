package com.todoapp.service;

import com.todoapp.dto.DashboardStatsDTO;
import com.todoapp.dto.TaskDTO;
import com.todoapp.dto.TaskResponseDTO;
import com.todoapp.exception.BusinessException;
import com.todoapp.exception.ResourceNotFoundException;
import com.todoapp.model.Category;
import com.todoapp.model.Task;
import com.todoapp.repository.CategoryRepository;
import com.todoapp.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Сервис для управления задачами.
 * Содержит всю бизнес-логику: создание, редактирование, удаление,
 * поиск, фильтрация и подсчёт статистики.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;
    private final CategoryRepository categoryRepository;

    // ===== CRUD операции =====

    /**
     * Создать новую задачу.
     * Дополнительная валидация: дедлайн не в прошлом (даже если @Future в DTO).
     */
    public TaskResponseDTO createTask(TaskDTO dto) {
        log.debug("Создание задачи: {}", dto.getTitle());

        // Дополнительная проверка дедлайна на уровне сервиса
        if (dto.getDeadline() != null && dto.getDeadline().isBefore(LocalDateTime.now())) {
            throw new BusinessException("Нельзя создать задачу с датой дедлайна в прошлом");
        }

        Task task = new Task();
        task.setTitle(dto.getTitle().trim());
        task.setDescription(dto.getDescription());
        task.setPriority(dto.getPriority() != null ? dto.getPriority() : Task.Priority.MEDIUM);
        task.setDeadline(dto.getDeadline());
        task.setCompleted(false);

        // Привязываем категорию если указана
        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Категория с ID " + dto.getCategoryId() + " не найдена"));
            task.setCategory(category);
        }

        Task saved = taskRepository.save(task);
        log.info("Задача создана с ID: {}", saved.getId());
        return toResponseDTO(saved);
    }

    /**
     * Получить задачу по ID.
     */
    @Transactional(readOnly = true)
    public TaskResponseDTO getTaskById(Long id) {
        Task task = findTaskOrThrow(id);
        return toResponseDTO(task);
    }

    /**
     * Получить все задачи с возможной фильтрацией.
     *
     * @param categoryId  фильтр по категории (опционально)
     * @param completed   фильтр по статусу (опционально)
     * @param priority    фильтр по приоритету (опционально)
     * @param keyword     поиск по заголовку/описанию (опционально)
     */
    @Transactional(readOnly = true)
    public List<TaskResponseDTO> getTasks(Long categoryId, Boolean completed,
                                          Task.Priority priority, String keyword) {

        List<Task> tasks;

        // Поиск по ключевому слову — приоритет над другими фильтрами
        if (keyword != null && !keyword.isBlank()) {
            tasks = taskRepository.searchByKeyword(keyword.trim());
        }
        // Фильтр по категории и статусу
        else if (categoryId != null && completed != null) {
            tasks = taskRepository.findByCategoryIdAndCompleted(categoryId, completed);
        }
        // Только категория
        else if (categoryId != null) {
            tasks = taskRepository.findByCategoryId(categoryId);
        }
        // Только статус
        else if (completed != null) {
            tasks = taskRepository.findByCompleted(completed);
        }
        // Только приоритет
        else if (priority != null) {
            tasks = taskRepository.findByPriority(priority);
        }
        // Все задачи
        else {
            tasks = taskRepository.findAll();
        }

        return tasks.stream().map(this::toResponseDTO).collect(Collectors.toList());
    }

    /**
     * Обновить задачу по ID.
     * Поля обновляются только если не null в DTO (partial update).
     */
    public TaskResponseDTO updateTask(Long id, TaskDTO dto) {
        log.debug("Обновление задачи ID: {}", id);

        Task task = findTaskOrThrow(id);

        if (dto.getTitle() != null && !dto.getTitle().isBlank()) {
            task.setTitle(dto.getTitle().trim());
        }
        if (dto.getDescription() != null) {
            task.setDescription(dto.getDescription());
        }
        if (dto.getPriority() != null) {
            task.setPriority(dto.getPriority());
        }
        if (dto.getDeadline() != null) {
            if (dto.getDeadline().isBefore(LocalDateTime.now())) {
                throw new BusinessException("Нельзя установить дедлайн в прошлом");
            }
            task.setDeadline(dto.getDeadline());
        }
        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Категория с ID " + dto.getCategoryId() + " не найдена"));
            task.setCategory(category);
        }

        Task updated = taskRepository.save(task);
        return toResponseDTO(updated);
    }

    /**
     * Переключить статус выполнения задачи.
     * Если была выполнена — снимаем отметку, и наоборот.
     */
    public TaskResponseDTO toggleComplete(Long id) {
        Task task = findTaskOrThrow(id);
        task.setCompleted(!task.isCompleted());
        log.info("Задача ID {} отмечена как: {}", id, task.isCompleted() ? "выполнена" : "активна");
        return toResponseDTO(taskRepository.save(task));
    }

    /**
     * Удалить задачу по ID.
     */
    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new ResourceNotFoundException("Задача с ID " + id + " не найдена");
        }
        taskRepository.deleteById(id);
        log.info("Задача ID {} удалена", id);
    }

    /**
     * Получить задачи с дедлайном в заданном диапазоне (для Календаря).
     */
    @Transactional(readOnly = true)
    public List<TaskResponseDTO> getTasksByDeadlineRange(LocalDateTime start, LocalDateTime end) {
        return taskRepository.findByDeadlineBetween(start, end)
                .stream().map(this::toResponseDTO).collect(Collectors.toList());
    }

    /**
     * Собрать статистику для Dashboard.
     */
    @Transactional(readOnly = true)
    public DashboardStatsDTO getDashboardStats() {
        long total = taskRepository.count();
        long completed = taskRepository.countByCompleted(true);
        long active = taskRepository.countByCompleted(false);
        long overdue = taskRepository.findOverdueTasks(LocalDateTime.now()).size();

        // Статистика по приоритетам
        Map<String, Long> byPriority = new HashMap<>();
        byPriority.put("HIGH", taskRepository.countByPriority(Task.Priority.HIGH));
        byPriority.put("MEDIUM", taskRepository.countByPriority(Task.Priority.MEDIUM));
        byPriority.put("LOW", taskRepository.countByPriority(Task.Priority.LOW));

        // Статистика по категориям
        Map<String, Long> byCategory = new HashMap<>();
        taskRepository.findAll().forEach(task -> {
            String catName = task.getCategory() != null ? task.getCategory().getName() : "Без категории";
            byCategory.merge(catName, 1L, Long::sum);
        });

        double completionPct = total > 0 ? (double) completed / total * 100 : 0.0;

        return new DashboardStatsDTO(total, completed, active, overdue,
                byPriority, byCategory,
                Math.round(completionPct * 10.0) / 10.0);
    }

    // ===== Вспомогательные методы =====

    private Task findTaskOrThrow(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Задача с ID " + id + " не найдена"));
    }

    /**
     * Конвертировать Task → TaskResponseDTO.
     * Используем вложенный DTO чтобы избежать циклических ссылок при сериализации.
     */
    private TaskResponseDTO toResponseDTO(Task task) {
        if (task == null) return null;

        TaskResponseDTO dto = new TaskResponseDTO();

        // Заполняем основные поля задачи
        dto.setId(task.getId());
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setPriority(task.getPriority());
        dto.setDeadline(task.getDeadline());
        dto.setCompleted(task.isCompleted());
        dto.setCreatedAt(task.getCreatedAt());
        dto.setUpdatedAt(task.getUpdatedAt());

        // Безопасно заполняем категорию
        if (task.getCategory() != null) {
            Category cat = task.getCategory();
            TaskResponseDTO.CategoryInfoDTO catInfo = new TaskResponseDTO.CategoryInfoDTO();

            catInfo.setId(cat.getId());
            catInfo.setName(cat.getName()); // Здесь должно быть имя (Работа, Учеба и т.д.)
            catInfo.setColor(cat.getColor());
            catInfo.setIcon(cat.getIcon());

            dto.setCategory(catInfo);
            System.out.println("Отправка категории: " + catInfo.getName());
        }

        return dto;
    }
}
