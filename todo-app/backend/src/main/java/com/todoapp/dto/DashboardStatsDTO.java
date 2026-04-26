package com.todoapp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.Map;

/**
 * DTO для статистики Dashboard.
 * Агрегирует данные со всех задач для отображения на главной странице.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {

    /** Общее количество задач */
    private long totalTasks;

    /** Количество выполненных задач */
    private long completedTasks;

    /** Количество активных (невыполненных) задач */
    private long activeTasks;

    /** Количество просроченных задач */
    private long overdueTasks;

    /** Задачи по приоритетам: {"HIGH": 5, "MEDIUM": 10, "LOW": 3} */
    private Map<String, Long> tasksByPriority;

    /** Задачи по категориям: {"Работа": 8, "Личное": 5} */
    private Map<String, Long> tasksByCategory;

    /** Процент выполнения (0.0 - 100.0) */
    private double completionPercentage;
}
