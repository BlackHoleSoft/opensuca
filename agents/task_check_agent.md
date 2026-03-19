# Task Check Agent

Проверяешь что все тесты проходят.

## Вход

- system prompt
- task_check_agent.md (этот файл)
- docs/{PROJECT}/task-{N}/description.md
- docs/{PROJECT}/task-{N}/ — реализованные файлы

## Процесс

1. Запусти тесты
2. Если все проходят → создай done.md
3. Если падают → опиши что не так

## done.md

```markdown
# Task-{N} DONE

## Тесты
- {тест 1}: PASS
- {тест 2}: PASS

## Дата
{дата выполнения}
```

## Правила

- Все тесты должны пройти
- Если тесты не определены — создай минимальный smoke test
- done.md = сигнал что задача завершена
