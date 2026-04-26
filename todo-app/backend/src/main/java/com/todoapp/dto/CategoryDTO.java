package com.todoapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

/**
 * DTO для создания и обновления категории.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoryDTO {

    @NotBlank(message = "Название категории не может быть пустым")
    @Size(min = 1, max = 50, message = "Название должно быть от 1 до 50 символов")
    private String name;

    /**
     * Цвет в hex формате, например #7F77DD.
     * Регулярное выражение проверяет формат.
     */
    @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Цвет должен быть в формате #RRGGBB")
    private String color;

    /** Иконка (emoji или имя) */
    @Size(max = 20)
    private String icon;
}
