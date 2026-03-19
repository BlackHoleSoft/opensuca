# Используем образ Node.js на базе Debian Bookworm
# (тега node:bookworm не существует, используем версию 20)
FROM node:25-bookworm

# Устанавливаем рабочую директорию
WORKDIR /workspace

# Копируем все файлы из текущей директории сборки в контейнер
COPY . .

# Объявляем каталог /workspace/testproj как том (volume)
# Данные в этой папке будут сохраняться вне слоя изображения
VOLUME ["/workspace/testproj"]

# Запускаем bash при старте контейнера
CMD ["bash"]