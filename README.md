# SmartDoc AI

Вебзастосунок інтелектуального документообігу та автозаповнення шаблонів документів («Договір оренди квартири», «Заява на відкриття ФОП», «Генеральна довіреність»).

Поточний результат (після Л 3.2):
- Винесено доступ до даних, затримки, обробку помилок та збереження у сервісний шар (`src/services/`):
  - `storage.js` — безпечне версіоноване збереження у `localStorage` (`smartdoc.documents.v1`, `smartdoc.templates.v1`, `smartdoc.drafts.v1`) із fallback при відсутніх або пошкоджених JSON-даних;
  - `templatesService.js` — асинхронне завантаження каталогу шаблонів (`getAll`, `getById`) із підтримкою `AbortSignal`;
  - `documentsService.js` — єдина точка вибору джерела даних (`mock` або `api` через `VITE_DATA_SOURCE`);
  - `mockDocumentService.js` — повний асинхронний CRUD, імітація локального ШІ-автозаповнення реквізитів (`autofillRequisites`), скидання до початкових даних (`resetToDefaults`) і керована імітація відмов;
  - `apiDocumentService.js` — підготовлений `fetch`-адаптер під REST API (`VITE_API_BASE_URL`);
  - `documentContract.js` та `ServiceError.js` — перевірка даних на межі сервісу та уніфіковані помилки.
- Реалізовано всі асинхронні стани в UI (`TemplatesGate`, `DocumentsGate`, `DocumentsProvider`, `DocumentDraftPage`):
  - індикація завантаження (`loading`, `aria-busy`), помилка з кнопкою повтору (**«Спробувати ще раз»** / **«Повторити автозаповнення»**), порожній список vs відсутність збігів;
  - захист від повторного подання (`fieldset disabled`, `mutationLock`, `submitting` ref) та гонок запитів (`AbortController`, версіонування читань, `pageAlive`/`activeId` refs);
  - збереження створених/оновлених/видалених документів і незбережених чернеток форми у `localStorage` між перезавантаженнями сторінки (`F5`) та кнопка **«Скинути до початкових даних»**.
- **Обмеження поточного етапу (Л 3.2):** основним перевіреним режимом є автономний `mock` із `localStorage` поточного `origin`. Адаптер `apiDocumentService.js` підготовлений за контрактом, але не підключений до реального бекенду. Для майбутнього статичного хостингу необхідне правило SPA fallback (повернення `index.html` для всіх клієнтських маршрутів).

## Середовище та конфігурація

- ОС: Windows
- Node.js: v24.19.0
- npm: 11.17.0
- Git: 2.55.0.windows.3
- Docker / Docker Compose: Docker Desktop

Змінні середовища (див. [.env.example](.env.example)):
- `VITE_DATA_SOURCE=mock` (`mock` або `api`)
- `VITE_API_BASE_URL=` (базова адреса REST API для режиму `api`)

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

## Збірка та перевірка

```bash
npm run lint
npm run build
npm run preview
```

Або через Docker:
```bash
docker compose run --rm web npm run build
```

## Документація

- План проєкту та етапи розвитку: [docs/project-plan.md](docs/project-plan.md)
- Компонентна архітектура, сервісний шар, стани та `localStorage`: [docs/component-architecture.md](docs/component-architecture.md)
