package com.todoapp.repository;

import com.todoapp.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Репозиторий для работы с задачами.
 * Расширяет JpaRepository — все CRUD операции доступны по умолчанию.
 * Дополнительные методы определяются через Spring Data naming convention или @Query.
 */
@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    /** Найти все задачи по категории */
    List<Task> findByCategoryId(Long categoryId);

    /** Найти задачи по статусу выполнения */
    List<Task> findByCompleted(boolean completed);

    /** Найти задачи по приоритету */
    List<Task> findByPriority(Task.Priority priority);

    /** Найти задачи по категории и статусу */
    List<Task> findByCategoryIdAndCompleted(Long categoryId, boolean completed);

    /**
     * Поиск по ключевому слову в заголовке или описании.
     * JPQL запрос с LIKE и нечувствительностью к регистру.
     */
    @Query("SELECT t FROM Task t WHERE " +
           "LOWER(t.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(t.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Task> searchByKeyword(@Param("keyword") String keyword);

    /**
     * Найти задачи с дедлайном в заданном диапазоне дат.
     * Используется для отображения на странице Календарь.
     */
    @Query("SELECT t FROM Task t WHERE t.deadline BETWEEN :start AND :end ORDER BY t.deadline ASC")
    List<Task> findByDeadlineBetween(@Param("start") LocalDateTime start,
                                     @Param("end") LocalDateTime end);

    /** Найти просроченные незавершённые задачи */
    @Query("SELECT t FROM Task t WHERE t.deadline < :now AND t.completed = false")
    List<Task> findOverdueTasks(@Param("now") LocalDateTime now);

    /** Подсчёт выполненных задач */
    long countByCompleted(boolean completed);

    /** Подсчёт задач по приоритету */
    long countByPriority(Task.Priority priority);
}
