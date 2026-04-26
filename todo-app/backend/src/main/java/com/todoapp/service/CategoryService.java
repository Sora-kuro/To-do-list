package com.todoapp.service;

import com.todoapp.dto.CategoryDTO;
import com.todoapp.exception.BusinessException;
import com.todoapp.exception.ResourceNotFoundException;
import com.todoapp.model.Category;
import com.todoapp.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Сервис для управления категориями задач.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;

    /** Создать категорию. Название должно быть уникальным. */
    public Category createCategory(CategoryDTO dto) {
        if (categoryRepository.existsByName(dto.getName())) {
            throw new BusinessException("Категория с названием '" + dto.getName() + "' уже существует");
        }

        Category category = new Category();
        category.setName(dto.getName().trim());
        category.setColor(dto.getColor());
        category.setIcon(dto.getIcon());

        Category saved = categoryRepository.save(category);
        log.info("Категория '{}' создана с ID: {}", saved.getName(), saved.getId());
        return saved;
    }

    /** Получить все категории */
    @Transactional(readOnly = true)
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    /** Получить категорию по ID */
    @Transactional(readOnly = true)
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Категория с ID " + id + " не найдена"));
    }

    /** Обновить категорию */
    public Category updateCategory(Long id, CategoryDTO dto) {
        Category category = getCategoryById(id);

        // Проверяем уникальность нового названия (если изменилось)
        if (!category.getName().equals(dto.getName()) && categoryRepository.existsByName(dto.getName())) {
            throw new BusinessException("Категория с названием '" + dto.getName() + "' уже существует");
        }

        category.setName(dto.getName().trim());
        category.setColor(dto.getColor());
        category.setIcon(dto.getIcon());

        return categoryRepository.save(category);
    }

    /** Удалить категорию (вместе со всеми задачами, cascade) */
    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Категория с ID " + id + " не найдена");
        }
        categoryRepository.deleteById(id);
        log.info("Категория ID {} удалена", id);
    }
}
