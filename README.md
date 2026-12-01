# SmartDoc AI

Вебзастосунок інтелектуального документообігу та автозаповнення шаблонів документів.
Поточний результат (Л 1.1): початкова сторінка з каталогом базових шаблонів документів («Договір оренди квартири», «Заява на відкриття ФОП», «Генеральна довіреність») на локальних даних.

## Середовище

- ОС: Windows 
- Node.js: v24.19.0
- npm: 11.17.0
- Git: 2.55.0.windows.3
- Docker / Docker Compose: Docker Desktop

## Запуск

**Нативно:**
```bash
npm install
npm run dev
```
Через Docker:

```bash
docker compose build
docker compose run --rm web npm install
docker compose up
```
Адреса застосунку: http://localhost:5173
Зупинення та видалення контейнера: 
```bash
docker compose down
```
## Збірка та перевірка
```Bash
npm run build
npm run preview
```
Або через Docker:

```Bash
docker compose run --rm web npm run build
```