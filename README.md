# SmartDoc AI

Вебзастосунок інтелектуального документообігу та автозаповнення шаблонів документів («Договір оренди квартири», «Заява на відкриття ФОП», «Генеральна довіреність»).

Поточний результат (після Л 1.2):
- Реалізовано компонентну архітектуру з поділом на оболонку (`AppLayout`, `SiteHeader`), навігацію (`MainNav`), спільні UI-компоненти (`Section`, `EmptyState`, `AppButton`, `FormField`), предметні компоненти каталогу (`TemplateList`, `TemplateCard`, `TemplateStatusBadge`, `TemplateCatalogSummary`) та макет форми підготовки документа (`DocumentDraftPreview`).
- На одній сторінці поєднано `HomePage` (опис і каталог шаблонів із `src/data/templates.js`) та `DocumentDraftPage` (секція підготовки чернетки на прикладі першого шаблону).
- Використано власні стилі в `src/index.css` (без React Bootstrap). Форма чернетки є макетом структури полів — введені дані ще не зберігаються, маршрутизація та керування станом заплановані на наступні етапи.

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
- Компонентна архітектура та контракти: [docs/component-architecture.md](docs/component-architecture.md)
