# SmartDoc AI

Вебзастосунок інтелектуального документообігу та автозаповнення шаблонів документів («Договір оренди квартири», «Заява на відкриття ФОП», «Генеральна довіреність»).

Поточний результат (після Л 2.1):
- Реалізовано інтерактивний шар стану та взаємодії без сторонніх бібліотек стану, React Router чи серверного збереження:
  - локальне розгортання/згортання опису кожної картки шаблону (`TemplateCard`);
  - керовані фільтри каталогу (`TemplateFilters` + власний хук `useTemplateFilters`) для пошуку за назвою/описом, фільтрації «Лише доступні» та скидання умов;
  - спільний стан вибору шаблону через обмежений Context API (`TemplateSelectionProvider`, `useTemplateSelection`, `CatalogContainer`, `DocumentDraftContainer`);
  - керована форма чернетки (`DocumentDraftForm`) та синхронний підсумок (`DocumentDraftSummary`) зі спільним станом у `DocumentDraftPage`, незмінним оновленням полів, очищенням полів без втрати вибору та автоматичним скиданням чернетки при зміні шаблону (`key={selectedId ?? 'empty'}`);
  - синхронізація `document.title` через `useEffect` із функцією очищення (працює коректно з `StrictMode`).
- **Обмеження поточного етапу:** чернетка документа існує лише в пам'яті під час поточного сеансу браузера, не зберігається в `localStorage` або на сервері та скидається при перезавантаженні сторінки, зміні вибраного шаблону або скасуванні вибору. Маршрутизація та збереження документів заплановані на наступні етапи.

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
