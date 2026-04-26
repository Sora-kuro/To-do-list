package com.todoapp.dto;

import com.todoapp.model.Task;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonProperty;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskResponseDTO {
    private Long id;
    private String title;
    private String description;
    private Task.Priority priority;
    private LocalDateTime deadline;
    private boolean completed;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private CategoryInfoDTO category;

    @Data
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryInfoDTO {
        private Long id;
        @JsonProperty("name")
        private String name;
        private String color;
        private String icon;
    }
}