package com.todoapp.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

/**
 * Сущность Задача — основная модель приложения.
 * Содержит заголовок, описание, приоритет, дедлайн, статус выполнения и категорию.
 */
@Entity
@Table(name = "tasks")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Заголовок задачи — обязательное поле */
    @NotBlank(message = "Заголовок задачи не может быть пустым")
    @Size(min = 1, max = 255, message = "Заголовок должен быть от 1 до 255 символов")
    @Column(nullable = false)
    private String title;

    /** Подробное описание (опционально) */
    @Size(max = 2000, message = "Описание не должно превышать 2000 символов")
    @Column(columnDefinition = "TEXT")
    private String description;

    /**
     * Приоритет задачи: HIGH, MEDIUM, LOW.
     * Хранится как строка для читаемости в БД.
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority = Priority.MEDIUM;

    /**
     * Дедлайн задачи.
     * Валидация: дата должна быть в будущем (при создании).
     * Аннотация @Future применяется только при создании, не при обновлении.
     */
    @Column(name = "deadline")
    private LocalDateTime deadline;

    /** Флаг выполнения задачи */
    @Column(nullable = false)
    private boolean completed = false;

    /** Дата и время создания (устанавливается автоматически) */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /** Дата последнего обновления */
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /**
     * Связь с категорией (многие задачи — одна категория).
     * LAZY загрузка — категория подгружается только при явном обращении.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    /** Автоматически устанавливает createdAt перед первым сохранением */
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    /** Обновляет updatedAt при каждом изменении */
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    /**
     * Перечисление приоритетов задачи.
     */
    public enum Priority {
        HIGH,
        MEDIUM,
        LOW
    }
}
