-- Создаем категории при каждом старте приложения
INSERT INTO categories (id, name, icon, color) VALUES (1, 'Работа', '💼', '#7F77DD');
INSERT INTO categories (id, name, icon, color) VALUES (2, 'Учеба', '🎓', '#FFBB33');
INSERT INTO categories (id, name, icon, color) VALUES (3, 'Личное', '🏠', '#00C851');

-- Если ты хочешь, чтобы старые ID не конфликтовали при создании новых задач,
-- можно сбросить счетчик (только для H2):
ALTER TABLE categories ALTER COLUMN id RESTART WITH 4;