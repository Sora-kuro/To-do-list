package com.todoapp.config;

import com.todoapp.model.Category;
import com.todoapp.model.Task;
import com.todoapp.repository.CategoryRepository;
import com.todoapp.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * Инициализатор тестовых данных.
 * Запускается при старте приложения и заполняет H2 базу примерами.
 * В продакшене этот класс можно отключить или удалить.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final TaskRepository taskRepository;

    @Override
    public void run(String... args) throws Exception {
        if (categoryRepository.count() > 0) {
            log.info("Данные уже существуют, пропускаем инициализацию");
            return;
        }

        log.info("Инициализация тестовых данных...");

        // Создаём категории
        Category work = createCategory("Работа", "#7F77DD", "💼");
        Category personal = createCategory("Личное", "#5DCAA5", "🏠");
        Category study = createCategory("Учёба", "#F0997B", "📚");

        // Создаём задачи
        createTask("Подготовить отчёт Q4", "Финансовый отчёт за четвёртый квартал",
                Task.Priority.HIGH, LocalDateTime.now().plusDays(3), work);

        createTask("Ревью pull request коллеги", "Проверить PR #142 в репозитории backend",
                Task.Priority.MEDIUM, LocalDateTime.now().plusDays(1), work);

        createTask("Записаться к врачу", null,
                Task.Priority.HIGH, LocalDateTime.now().plusDays(7), personal);

        createTask("Купить продукты", "Молоко, хлеб, яйца, овощи",
                Task.Priority.LOW, LocalDateTime.now().plusDays(1), personal);

        createTask("Прочитать главу 5 Spring in Action", null,
                Task.Priority.MEDIUM, LocalDateTime.now().plusDays(5), study);

        createTask("Сдать домашнее задание по алгоритмам", "Задачи 3.1 - 3.8",
                Task.Priority.HIGH, LocalDateTime.now().plusDays(2), study);

        // Одна выполненная задача
        Task done = createTask("Настроить CI/CD pipeline", "GitHub Actions workflow",
                Task.Priority.MEDIUM, LocalDateTime.now().plusDays(30), work);
        done.setCompleted(true);
        taskRepository.save(done);

        log.info("Тестовые данные успешно созданы: {} категорий, {} задач",
                categoryRepository.count(), taskRepository.count());
    }

    private Category createCategory(String name, String color, String icon) {
        Category category = new Category();
        category.setName(name);
        category.setColor(color);
        category.setIcon(icon);
        return categoryRepository.save(category);
    }

    private Task createTask(String title, String description, Task.Priority priority,
                             LocalDateTime deadline, Category category) {
        Task task = new Task();
        task.setTitle(title);
        task.setDescription(description);
        task.setPriority(priority);
        task.setDeadline(deadline);
        task.setCategory(category);
        task.setCompleted(false);
        return taskRepository.save(task);
    }
}
