# SmartDoc AI

Вебзастосунок інтелектуального документообігу та автозаповнення шаблонів документів («Договір оренди квартири», «Заява на відкриття ФОП», «Генеральна довіреність»).

Поточний результат (після Л 3.1):
- Реалізовано валідацію форми підготовки документа та повноцінні локальні CRUD-операції над документами/чернетками в пам'яті сеансу:
  - `/` (`HomePage`) — призначення SmartDoc AI, принцип локальної безпечної обробки даних, швидкі переходи до каталогу та документів;
  - `/templates` (`TemplateListPage`) та `/templates/:templateId` (`TemplateDetailsPage`) — каталог шаблонів із пошуком і фільтром «Лише доступні» в URL (`?q=...&onlyAvailable=1`), перегляд деталей та вибір шаблону через Context API;
  - `/drafts` (`DocumentsPage` у вкладеній оболонці `DocumentsLayout`) — список документів поточної локальної колекції з пошуком (`q`), фільтрацією за статусом (`status`) та сортуванням (`sort`) у параметрах URL, розрізненням порожньої колекції та відсутності збігів;
  - `/drafts/new` (`DraftCreatePage` → `DocumentDraftPage`) — створення нового документа зі стабільним `id` та `updatedAt`, вибором шаблону (`templateId`), перевіркою всіх полів при `onBlur` і `onSubmit` (укр. повідомлення про помилки, `aria-invalid`, `aria-describedby`);
  - `/drafts/:documentId` (`DocumentDetailsPage`) — перегляд збереженого документа, перехід до редагування та видалення з підтвердженням;
  - `/drafts/:documentId/edit` (`DraftEditPage` → `DocumentDraftPage`) — редагування існуючого документа без дублювання запису, можливість скасувати редагування або видалити поточний запис зі скиданням форми;
  - `*` (`NotFoundPage`) — сторінка 404 для невідомих маршрутів і відсутніх записів.
- **Обмеження поточного етапу (Л 3.1):** застосунок працює без зовнішнього бекенду, важких форм-бібліотек, мережевих затримок і `localStorage`. Створені та змінені документи зберігаються в пам'яті поточного сеансу браузера (`DocumentsProvider`) й відновлюються до початкового набору (`src/data/documents.js`) після перезавантаження сторінки. Асинхронний сервісний шар і постійне локальне збереження заплановані на Л 3.2. Для майбутнього статичного хостингу необхідне правило SPA fallback (повернення `index.html` для всіх клієнтських маршрутів).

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
- Компонентна архітектура, модель даних, валідація та CRUD-контракти: [docs/component-architecture.md](docs/component-architecture.md)
