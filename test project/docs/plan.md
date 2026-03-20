# Итоговый план проекта: API для погоды в Москве

## Описание проекта
REST API на Node.js + Fastify для получения текущей погоды в Москве с использованием OpenWeatherMap API.

---

## Технические требования

| Параметр | Значение |
|----------|----------|
| **Runtime** | Node.js |
| **Framework** | Fastify |
| **Источник данных** | OpenWeatherMap API |
| **Формат ответа** | JSON |
| **Переменные окружения** | `OPENWEATHERMAP_API_KEY` |

---

## Структура проекта

```
weather-api/
├── src/
│   ├── index.js          # Точка входа, запуск сервера
│   ├── routes/
│   │   └── weather.js    # Роуты /weather и /health
│   ├── services/
│   │   └── weatherService.js  # Логика запросов к OpenWeatherMap
│   └── config/
│       └── index.js      # Конфигурация приложения
├── .env.example          # Пример переменных окружения
├── package.json
└── README.md
```

---

## Endpoints

### GET /weather

Возвращает текущую погоду в Москве.

**Query Parameters:** отсутствуют

**Response (200 OK):**
```json
{
  "temperature": 25.5,
  "feelsLike": 24.0,
  "humidity": 65,
  "pressure": 1013,
  "windSpeed": 3.5,
  "windDirection": "NW",
  "description": "ясно",
  "icon": "01d",
  "city": "Moscow",
  "timestamp": "2024-01-15T12:00:00Z"
}
```

**Ошибки:**
- `401` — невалидный API ключ
- `503` — OpenWeatherMap недоступен
- `500` — внутренняя ошибка сервера

---

### GET /health

Проверка работоспособности сервиса.

**Response (200 OK):**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T12:00:00Z"
}
```

---

## Возвращаемые данные о погоде

| Поле | Описание |
|------|----------|
| `temperature` | Температура (°C) |
| `feelsLike` | Ощущаемая температура (°C) |
| `humidity` | Влажность (%) |
| `pressure` | Атмосферное давление (гПа) |
| `windSpeed` | Скорость ветра (м/с) |
| `windDirection` | Направление ветра (компасное) |
| `description` | Описание погоды |
| `icon` | Код иконки погоды |
| `city` | Название города |
| `timestamp` | Время запроса (ISO 8601) |

---

## Шаги реализации

### 1. Инициализация проекта
```bash
mkdir weather-api && cd weather-api
npm init -y
npm install fastify axios dotenv
```

### 2. Создание конфигурации
- Файл `.env` с переменной `OPENWEATHERMAP_API_KEY`
- Модуль `src/config/index.js` для загрузки конфигурации

### 3. Реализация weather service
- Функция `getCurrentWeather()` для запроса к OpenWeatherMap
- Маппинг данных ответа в нужный формат
- Обработка ошибок API

### 4. Реализация роутов
- `GET /weather` — основной endpoint
- `GET /health` — проверка здоровья

### 5. Точка входа
- Инициализация Fastify
- Регистрация роутов
- Запуск сервера на порту из переменной окружения или 3000

### 6. Тестирование
- Проверка всех endpoints
- Тестирование обработки ошибок

---

## Критерии завершения

- [ ] API запускается без ошибок
- [ ] `GET /weather` возвращает корректные данные о погоде
- [ ] `GET /health` возвращает `200 OK`
- [ ] Корректная обработка ошибок:
  - [ ] Невалидный API ключ → `401 Unauthorized`
  - [ ] Недоступность OpenWeatherMap → `503 Service Unavailable`
  - [ ] Непредвиденные ошибки → `500 Internal Server Error`
- [ ] Документация README.md заполнена

---

## Переменные окружения

| Переменная | Обязательно | Описание |
|------------|-------------|----------|
| `OPENWEATHERMAP_API_KEY` | Да | API ключ от OpenWeatherMap |
| `PORT` | Нет | Порт сервера (по умолчанию: 3000) |