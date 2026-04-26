package com.todoapp.exception;

/**
 * Исключение: ресурс не найден (задача, категория).
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
