package com.todoapp.controller;

import com.todoapp.dto.DashboardStatsDTO;
import com.todoapp.dto.TaskDTO;
import com.todoapp.dto.TaskResponseDTO;
import com.todoapp.model.Task;
import com.todoapp.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
// ВАЖНО: Мы добавили два порта, так как Vite часто использует 5173, а старый React 3000
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class TaskController {

    private final TaskService taskService;

    // ВРУЧНУЮ добавляем конструктор, чтобы точно не было ошибки инициализации
    @Autowired
    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    /**
     * НОВЫЙ МЕТОД: Исправляет ошибку "categories.map is not a function"
     * Фронтенд ищет этот путь, чтобы отрисовать выпадающий список
     */
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        // Здесь мы просто возвращаем список строк.
        // Позже ты сможешь брать их из TaskService, если они в базе.
        List<String> categories = Arrays.asList("Работа", "Учеба", "Личное");
        return ResponseEntity.ok(categories);
    }

    @GetMapping
    public ResponseEntity<List<TaskResponseDTO>> getTasks(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Boolean completed,
            @RequestParam(required = false) Task.Priority priority,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(taskService.getTasks(categoryId, completed, priority, keyword));
    }

    @PostMapping
    public ResponseEntity<TaskResponseDTO> createTask(@Valid @RequestBody TaskDTO dto) {
        TaskResponseDTO created = taskService.createTask(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponseDTO> getTask(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getTaskById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponseDTO> updateTask(
            @PathVariable Long id,
            @RequestBody TaskDTO dto) {
        return ResponseEntity.ok(taskService.updateTask(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<TaskResponseDTO> toggleComplete(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.toggleComplete(id));
    }

    @GetMapping("/calendar")
    public ResponseEntity<List<TaskResponseDTO>> getCalendarTasks(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
        return ResponseEntity.ok(taskService.getTasksByDeadlineRange(start, end));
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
        return ResponseEntity.ok(taskService.getDashboardStats());
    }
}