package com.todoapp.exception;

/**
 * Исключение при нарушении бизнес-правил.
 * Например: дублирование названия категории, некорректная дата и т.д.
 */
public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}
