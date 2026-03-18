# OpenSUCA - План реализации

## Стек

- **nodejs + typescript**, npm
- **LLM**: OpenAI compatible API (openrouter / lmstudio)
- **CLI**: раздельные команды (`suca-quiz`, `suca-plan`, `suca-dev`)
- **Целевая ОС**: unix

## Концепция

Агент создает план, формирует атомарные задачи в иерархическом виде, выполняет их последовательно в цикле (пока без параллелизма).
Цикл для каждой задачи повторяется, пока она не будет решена или не будет достигнут лимит повторов.

Цикл задачи (task loop):
1. write tests
2. code -> review -> run tests -> DONE or REPEAT
3. task DONE (помечаем задачу выполненной)

Важная фича проекта - LLM не решают, какому агенту что делегировать, они только выполняют простые задачи, остальное делают скрипты.
Между этапами данные передаются в виде JSON или md.

---

## Структура директории

```
./src/
  commands/          # CLI команды
  scripts/           # Скрипты-оркестраторы
  lib/               # LLM client, context builder, utils
./agents/            # Промпты агентов (.md)
./docs/              # Артефакты работы агента
  [PROJECT]/
    plan.md
    tasks.json
    task-1/
      review.md
      done.md
./opensuca.json      # Конфигурация
./system.md          # Базовый системный промпт
```

---

## Этап 1: Базовая инфраструктура

| # | Задача | Описание |
|---|--------|----------|
| 1.1 | Инициализация npm проекта | `package.json`, `tsconfig.json`, базовая структура папок |
| 1.2 | Конфигурация | `opensuca.json` — провайдеры, лимиты, константы |
| 1.3 | Базовые типы | TypeScript interfaces для task, project, config |

## Этап 2: Системные промпты

| # | Задача | Описание |
|---|--------|----------|
| 2.1 | `system.md` | Базовый системный промпт с конвенциями вызова CLI |
| 2.2 | `agents/quiz_agent.md` | Промпт для уточнения задач у пользователя (интерактивный) |
| 2.3 | `agents/plan_agent.md` | Промпт для формирования иерархии задач из plan.md |
| 2.4 | `agents/task_agent.md` | Промпт для описания подзадачи (что нужно сделать) |
| 2.5 | `agents/task_code_agent.md` | Промпт для написания кода (учитывает review.md) |
| 2.6 | `agents/task_review_agent.md` | Промпт для ревью кода, результат в review.md |
| 2.7 | `agents/task_check_agent.md` | Промпт для запуска тестов, создание done.md |

## Этап 3: Скрипты-оркестраторы (core)

| # | Задача | Описание |
|---|--------|----------|
| 3.1 | `src/lib/llm.ts` | OpenAI compatible API client (completions) |
| 3.2 | `src/lib/context.ts` | Сборка контекста для LLM (system + промпт + данные) |
| 3.3 | `src/lib/fs.ts` | File system helpers для артефактов |
| 3.4 | `src/lib/parser.ts` | Парсер вызовов `[[command args]]` из ответов LLM |
| 3.5 | `src/scripts/quiz.ts` | Логика quiz-цикла (интерактивный, с `__quiz_ask`) |
| 3.6 | `src/scripts/plan.ts` | Генерация tasks.json из plan.md |
| 3.7 | `src/scripts/task.ts` | Цикл задачи: tests → code → review → check |

## Этап 4: CLI команды

| # | Задача | Описание |
|---|--------|----------|
| 4.1 | `src/commands/quiz.ts` | `suca-quiz` — уточнение задачи у пользователя |
| 4.2 | `src/commands/plan.ts` | `suca-plan` — планирование из существующего plan.md |
| 4.3 | `src/commands/dev.ts` | `suca-dev` — выполнение tasks.json |
| 4.4 | `src/cli/index.ts` | Точка входа, роутинг команд |

## Этап 5: Утилиты и polish

| # | Задача | Описание |
|---|--------|----------|
| 5.1 | Логирование | stdout логи с emoji, прогресс-индикация |
| 5.2 | Обработка ошибок | retry logic, лимиты повторов |
| 5.3 | Проверка окружения | Валидация конфига, проверка node версии |

---

## Общий цикл работы

```
USER: создай api для курса валют

→ suca-quiz
  QUIZ script: контекст (system + quiz_agent + user task)
  LLM: задает уточняющие вопросы [[__quiz_ask]]
  OUTPUT: docs/PRJ-1/plan.md

→ suca-plan
  PLAN script: контекст (system + plan_agent + plan.md)
  LLM: создает иерархию задач (json)
  OUTPUT: docs/PRJ-1/tasks.json

→ suca-dev
  DEV script: последовательно по задачам

  task loop (для каждой task-N):
    → suca-task write-tests
      LLM: пишет тесты
      OUTPUT: tests/*.test.ts

    → suca-task code-review-check (internal loop)
      CODE: контекст (task_code_agent + task + review.md?)
      LLM: пишет код
      REVIEW: контекст (task_review_agent + task + code)
      LLM: ревью → review.md
      CHECK: контекст (task_check_agent + task)
      LLM: запускает тесты → done.md если ок
      повтор если нет done.md
```

---

## Вызов инструментов

LLM возвращает вызовы в формате:
```
[[command args]]
```

Например:
```
[[npm run build]]
```

Скрипт парсит все вызовы и выполняет по очереди.

Для quiz: `[[__quiz_ask "message"]]` — вывод вопроса в терминал и ожидание ответа.

---

## Статусы задач

```json
{
  "task-1": {
    "name": "Create API",
    "description": "Подробное описание",
    "status": "open" | "wip" | "done" | "fail"
  }
}
```

- `open` — по умолчанию
- `wip` — взята в работу
- `done` — завершена
- `fail` — ошибка
