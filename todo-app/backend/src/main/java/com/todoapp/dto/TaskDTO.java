package com.todoapp.dto;

import com.todoapp.model.Task;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO (Data Transfer Object) для задачи.
 * Используется для входящих запросов (Create/Update).
 * Отделяет API-контракт от внутренней модели данных.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskDTO {

    /**
     * Заголовок — обязательный.
     * Валидация срабатывает при @Valid в контроллере.
     */
    @NotBlank(message = "Заголовок не может быть пустым")
    @Size(max = 255, message = "Заголовок не должен превышать 255 символов")
    private String title;

    @Size(max = 2000, message = "Описание не должно превышать 2000 символов")
    private String description;

    private Task.Priority priority = Task.Priority.MEDIUM;

    /**
     * Дедлайн должен быть в будущем.
     * Аннотация @Future автоматически проверяет это условие.
     */
    @Future(message = "Дедлайн должен быть в будущем")
    private LocalDateTime deadline;

    /** ID категории (опционально) */
    private Long categoryId;
}
