# SmartDoc AI

Вебзастосунок інтелектуального документообігу та автозаповнення шаблонів документів («Договір оренди квартири», «Заява на відкриття ФОП», «Генеральна довіреність»).

Поточний результат (після Л 2.2):
- Підключено односторінкову маршрутизацію на базі `react-router-dom` (`^7.18.7`, `BrowserRouter`, `Routes`, `Route`, `Outlet`) без перезавантаження сторінки:
  - `/` (`HomePage`) — призначення SmartDoc AI, принцип локальної безпечної обробки даних, швидкі переходи до каталогу та чернетки;
  - `/templates` (`TemplateListPage`) — каталог шаблонів із пошуком і фільтром «Лише доступні», синхронізованими з URL (`useSearchParams`: `?q=...&onlyAvailable=1`), вибором шаблону через Context API;
  - `/templates/:templateId` (`TemplateDetailsPage`) — сторінка деталей конкретного шаблону за `useParams()`, кнопка переходу до чернетки через `useNavigate()` та обробка відсутнього ідентифікатора;
  - `/editor/new` (`DraftCreatePage` → `DocumentDraftPage`) — підготовка чернетки з підтримкою `?templateId=...` (або останнього вибору), керованою формою (`DocumentDraftForm`) та підсумком (`DocumentDraftSummary`);
  - `*` (`NotFoundPage`) — сторінка 404 для невідомих маршрутів із переходами на `/` та `/templates`;
  - оновлено `MainNav` (активні пункти через `NavLink`), `SiteHeader`, `AppLayout` (`Outlet`) та `PageHeading` (єдиний власник `document.title` та `<h1>`).
- **Обмеження поточного етапу:** застосунок працює з локальними даними (`src/data/templates.js`) без бекенду, серверних запитів і `localStorage`. Чернетка документа існує лише в пам'яті сеансу й скидається при виході зі сторінки, зміні шаблону або перезавантаженні. Для майбутнього статичного хостингу необхідне правило SPA fallback (повернення `index.html` для всіх клієнтських маршрутів).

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
