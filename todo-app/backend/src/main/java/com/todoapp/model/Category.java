package com.todoapp.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.ArrayList;
import java.util.List;

/**
 * Сущность Категория.
 * Задачи группируются по категориям: Работа, Личное, Учёба и т.д.
 */
@Entity
@Table(name = "categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    private Long id;

    /** Название категории, обязательное поле */
    @NotBlank(message = "Название категории не может быть пустым")
    @Size(min = 1, max = 50, message = "Название должно быть от 1 до 50 символов")
    @Column(nullable = false, unique = true)
    @JsonProperty("name")
    private String name;

    /** Цвет для UI (hex, например #7F77DD) */
    @Column(length = 7)
    private String color;

    /** Иконка (emoji или name) */
    @Column(length = 20)
    private String icon;

    /**
     * Список задач в этой категории.
     * mappedBy указывает, что владелец связи — Task.category.
     * CascadeType.ALL: при удалении категории удалятся и задачи.
     */
    @OneToMany(mappedBy = "category", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Task> tasks = new ArrayList<>();
}
