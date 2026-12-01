# SmartDoc AI

Вебзастосунок інтелектуального документообігу та автозаповнення шаблонів документів («Договір оренди квартири», «Заява на відкриття ФОП», «Генеральна довіреність»).

## Поточний стан (після Л 4.1)

Завершено повний цикл лабораторних робіт (Л 1.1 – Л 4.1) та підготовлено клієнтську основу до курсової роботи:
- **Маршрутизація та код-сплітинг (`src/App.jsx`, `src/components/layout/AppLayout.jsx`):** усі маршрутні сторінки підключаються через `React.lazy` та `<Suspense>` із доступним індикатором завантаження (`role="status"`, `aria-busy="true"`).
- **Сервісний шар (`src/services/`):**
  - `storage.js` — безпечне версіоноване збереження у `localStorage` (`smartdoc.documents.v1`, `smartdoc.templates.v1`, `smartdoc.drafts.v1`) із fallback при відсутніх або пошкоджених JSON-даних;
  - `templatesService.js` — асинхронне завантаження каталогу шаблонів (`getAll`, `getById`) із підтримкою `AbortSignal`;
  - `documentsService.js` — єдина точка вибору джерела даних (`mock` або `api` через `VITE_DATA_SOURCE`);
  - `mockDocumentService.js` — повний асинхронний CRUD, імітація локального ШІ-автозаповнення реквізитів (`autofillRequisites`), скидання до початкових даних (`resetToDefaults`) і керована імітація відмов у `DEV`-режимі;
  - `apiDocumentService.js` — підготовлений `fetch`-адаптер під REST API (`VITE_API_BASE_URL`);
  - `documentContract.js` та `ServiceError.js` — перевірка даних на межі сервісу та уніфіковані помилки.
- **Валідація, відбір і оптимізація (`src/domain/`, `src/hooks/`, `src/providers/`):**
  - `documentValidation.js` — єдині правила перевірки й нормалізації для створення, редагування та сервісного контракту;
  - `selectDocuments.js` — чиста функція фільтрації та сортування документів, мемоізована через `useMemo` у `useDocumentFilters.js`;
  - мемоізовані значення контекстів (`DocumentsProvider`, `TemplatesProvider`, `TemplateSelectionProvider`) та індекс шаблонів у `DocumentTable`.
- **Доступність та адаптивність:** skip-link до `#main-content`, видимий `:focus-visible` для всіх інтерактивних елементів включно із `summary`, зв'язані `label`/`aria-invalid`/`aria-describedby`, текстові статуси й помилки (`role="status"`, `role="alert"`), адаптивна сітка карток, таблиця з `.table-scroll` та двоколонкова робоча область чернетки на широких екранах.
- **Обмеження поточного етапу:** основним перевіреним режимом є автономний `mock` із `localStorage` поточного `origin`. Адаптер `apiDocumentService.js` підготовлений за контрактом, але реальний бекенд і vision-модель підключаються на етапі курсової роботи. Для статичного хостингу потрібне правило SPA fallback (повернення `index.html` для всіх клієнтських маршрутів).

## Середовище та конфігурація

- ОС: Windows
- Node.js: v24.19.0
- npm: 11.17.0
- Git: 2.55.0.windows.3
- Docker / Docker Compose: Docker Desktop

Змінні середовища (див. [.env.example](.env.example)):
- `VITE_DATA_SOURCE=mock` (`mock` або `api`)
- `VITE_API_BASE_URL=` (базова адреса REST API для режиму `api`)

> Увага: змінні з префіксом `VITE_` потрапляють у клієнтський бандл під час збірки (`npm run build`), тому сюди не можна записувати секрети або приватні API-ключі. Після зміни `.env.local` потрібно перезапустити dev-сервер або виконати нову збірку.

## Запуск

**Нативно:**
```bash
npm install
npm run dev
```

**Через Docker:**
```bash
docker compose build
docker compose run --rm web npm install
docker compose up
```

Адреса застосунку: `http://localhost:5173`

Зупинення та видалення контейнера:
```bash
docker compose down
```

## Виробнича збірка та перевірка

```bash
npm run lint
npm run build
npm run preview
```

Перегляд виробничої збірки через Docker (після зупинки dev-сервера або на вільному порту):
```bash
docker compose run --rm web npm run build
docker compose run --rm -p 127.0.0.1:4173:4173 web npm run preview -- --host 0.0.0.0 --port 4173 --strictPort
```

Адреса preview: `http://localhost:4173` (зверніть увагу: `5173` і `4173` мають різні `origin`, тому кожен має власний `localStorage`).

## Підключення реальної vision-моделі та бекенду в курсовій

Щоб перевести застосунок із `mock`-режиму на реальний локальний бекенд із vision/LLM-моделлю без переписування UI-компонентів:
1. Реалізуйте REST API за контрактом `src/services/apiDocumentService.js`:
   - `GET /documents` → `200`, масив `DocumentRecord`
   - `GET /documents/:id` → `200`, `DocumentRecord` (або `404`)
   - `POST /documents` → `201`, створений `DocumentRecord`
   - `PUT /documents/:id` → `200`, оновлений `DocumentRecord`
   - `DELETE /documents/:id` → `204` без тіла
   - `POST /documents/autofill` → `200`, `{ title, counterparty, requisites, note }` (виклик локальної vision/LLM-моделі на сервері)
   - `POST /documents/reset` → `200`, початковий масив `DocumentRecord`
2. Скопіюйте `.env.example` у `.env.local`, задайте `VITE_DATA_SOURCE=api` та `VITE_API_BASE_URL=http://localhost:3000/api` (адреса має бути доступною браузеру, із налаштованим CORS).
3. Перевірте валідацію відповідей у `src/services/documentContract.js` та виконайте `npm run build` перед публікацією.

## Документація

- План проєкту, реалізовані вимоги та готовність до курсової: [docs/project-plan.md](docs/project-plan.md)
- Компонентна архітектура, сервісний шар, стани та `localStorage`: [docs/component-architecture.md](docs/component-architecture.md)
