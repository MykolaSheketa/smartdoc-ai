# Компонентна архітектура SmartDoc AI (Л 1.2 – Л 2.2)

## Ієрархія відображення та маршрутів

```text
BrowserRouter (src/main.jsx)
  App (Routes)
    Route (AppLayout, без path)
      a.skip-link (#main-content)
      SiteHeader
        Link (to="/")
        MainNav (NavLink: /, /templates, /editor/new)
      main#main-content
        TemplateSelectionProvider (область спільного вибору)
          Outlet
            / -> HomePage (PageHeading, Section, Link)
            /templates -> CatalogContainer -> TemplateListPage
              PageHeading, Section
              TemplateCatalogSummary
              TemplateFilters (значення з URL)
              TemplateList -> TemplateCard (Link до /templates/:templateId) -> TemplateStatusBadge
              Link до /editor/new?templateId=...
            /templates/:templateId -> TemplateDetailsPage
              PageHeading, TemplateStatusBadge, AppButton (selectTemplate + navigate), Link
              або NotFoundPage (якщо templateId не знайдено)
            /editor/new -> DraftCreatePage
              PageHeading, EmptyState (якщо templateId не передано)
              або NotFoundPage (якщо templateId не існує в каталозі)
              або DocumentDraftPage (key={`new-${item.id}`})
                PageHeading, Section
                TemplateStatusBadge, DocumentDraftForm, DocumentDraftSummary, AppButton (onCancel)
            * -> NotFoundPage
      footer
```

Оболонка (`AppLayout`, `SiteHeader`, `MainNav`, `footer`) залишається поза `TemplateSelectionProvider` і не залежить від предметної області. Провайдер охоплює лише робочу область `<Outlet />`, тому останній явний вибір зберігається під час клієнтських переходів між маршрутами й скидається лише при перезавантаженні документа або явному скасуванні.

## Карта маршрутів і параметрів URL

| Маршрут | Сторінка / Контейнер | Параметри URL | Джерело даних | Поведінка при відсутності / помилці |
| --- | --- | --- | --- | --- |
| `/` | `HomePage` | — | Статичний опис призначення та безпечної обробки даних | — |
| `/templates` | `CatalogContainer` → `TemplateListPage` | Query: `q` (текст пошуку), `onlyAvailable=1` (лише доступні) | `templates` (`src/data/templates.js`) + `useTemplateFilters` (`useSearchParams`) | Порожній каталог або `EmptyState` «За цими фільтрами нічого не знайдено.» |
| `/templates/:templateId` | `TemplateDetailsPage` | Path: `:templateId` (`useParams()`) | Пошук у `templates` за `entry.id === templateId` | Рендерить `NotFoundPage` («Шаблон не знайдено») з посиланнями на `/` та `/templates` |
| `/editor/new` | `DraftCreatePage` → `DocumentDraftPage` | Query: `?templateId=...` (або `location.state?.templateId`) | Пошук у `templates` за `templateId` | Без `templateId`: `EmptyState` із посиланням на `/templates` (і «Використати останній вибір», якщо є `selectedId`). Невідомий `templateId`: `NotFoundPage` |
| `*` | `NotFoundPage` | Будь-який невідомий шлях | — | Показує повідомлення 404 і посилання на `/` та `/templates` |

## Відповідальність сторінок і навігаційні переходи

- **`HomePage` (`/`)**: відображає призначення SmartDoc AI та принцип локальної безпечної обробки даних без передавання на сторонні сервіси; містить швидкі переходи (`Link`) до `/templates` та `/editor/new`.
- **`TemplateListPage` (`/templates`)**: читає й оновлює фільтри в URL через `useTemplateFilters`, відображає лічильники та список карток. Натискання на заголовок картки (`Link`) відкриває `/templates/:templateId`, а кнопка вибору оновлює спільний стан `selectedId`. Посилання внизу секції веде на `/editor/new?templateId=...` (якщо шаблон обрано).
- **`TemplateDetailsPage` (`/templates/:templateId`)**: отримує `templateId` через `useParams()`, не залежить від попереднього кліку в каталозі (працює при прямому відкритті в новій вкладці). Кнопка «Обрати й підготувати чернетку» викликає `selectTemplate(item.id)` та виконує програмний перехід `useNavigate()` на `/editor/new?templateId=${item.id}`.
- **`DraftCreatePage` (`/editor/new`)**: зчитує `templateId` з `useSearchParams()` (або `location.state?.templateId`), перевіряє його наявність у `templates` і монтує `DocumentDraftPage` із `key={`new-${item.id}`}`. Дія скасування (`onCancel`) очищає вибір через `clearSelection()` і переходить на `/templates` з `{ replace: true }`.
- **`NotFoundPage` (`*` та відсутні записи)**: використовується як для невідомих маршрутів, так і для відсутніх `templateId` без мовчазного перенаправлення.
- **`MainNav`**: використовує `NavLink` із класом `nav-link active` та автоматичним `aria-current="page"`. Для `/` задано `end: true`, а для `/templates` `end` опущено, щоб пункт меню залишався активним і на `/templates/:templateId`.

## Карта стану та власники

| Значення | Природа | Власник у проєкті | Споживачі | Скидання / оновлення |
| --- | --- | --- | --- | --- |
| `templates` | Початкові предметні дані | `src/data/templates.js`, передається з `App` | `AppLayout` → `TemplateSelectionProvider`, маршрутні сторінки | Не змінюється в межах Л 2.2 |
| Відкрита сторінка та `templateId` | Стан маршрутизації | URL (`BrowserRouter`, `Routes`, `Route`) | `TemplateDetailsPage` (`useParams`), `DraftCreatePage` (`useSearchParams`) | Відновлюється з адреси при оновленні сторінки |
| `q`, `onlyAvailable` | Параметри фільтрації каталогу | URL (`useSearchParams` у `useTemplateFilters`) | `TemplateFilters` і `TemplateListPage` | `setQuery` (`replace: true`), `setAvailableOnly`, `resetFilters`; зберігається в історії та при оновленні |
| `detailsOpen` | Локальний стан інтерфейсу | Конкретний екземпляр `TemplateCard` | Кнопка та блок опису цієї самої картки | Скидається при демонтуванні картки (фільтр або перехід на інший маршрут) |
| `selectedId` | Останній явний вибір користувача | `TemplateSelectionProvider` (`TemplateSelectionContext`) | `CatalogContainer`, `TemplateDetailsPage`, `DraftCreatePage` | Зберігається при клієнтських переходах; скидається при `clearSelection()` або перезавантаженні |
| `draft` (`{ requisites, useAiAutofill }`) | Незбережена чернетка документа | Поточний екземпляр `DocumentDraftPage` | `DocumentDraftForm` і `DocumentDraftSummary` | Скидається при натисканні «Очистити поля», зміні `key`, виході зі сторінки або перезавантаженні |
| `document.title` | Синхронізація із зовнішнім середовищем | `PageHeading` (`useEffect` з функцією очищення) | Вкладка браузера | Оновлюється при переході на іншу сторінку; попередні значення відновлюються при демонтуванні |

## Контракти `props` та подій

| Компонент / Хук | Вхідні властивості (`props`) / параметри | Домовленість |
| --- | --- | --- |
| `AppLayout` | `items` | Створює спільну оболонку (`SiteHeader`, `main`, `footer`), обгортає `<Outlet />` у `TemplateSelectionProvider` |
| `SiteHeader` | `title`, `links` | Логотип-назва є `<Link to="/">`; заголовок `<h1>` перенесено до `PageHeading` кожної сторінки |
| `MainNav` | `links` (`{ to, label, end? }`) | Рендерить `NavLink` з індикацією активного маршруту (`aria-current="page"`) |
| `PageHeading` | `title` | Єдиний власник `document.title` (`${title} | SmartDoc AI`) і рівня `<h1>` на сторінці |
| `AppButton` | `children`, `type`, `variant`, `disabled`, `onClick`, `aria-pressed`, `aria-expanded`, `aria-controls` | `type` за замовчуванням `'button'`; `variant`: `'primary'` або `'secondary'` |
| `TemplateCard` | `item`, `selected`, `onSelect` | Заголовок містить `Link` на `/templates/${encodeURIComponent(item.id)}`; кнопка вибору викликає `onSelect(item.id)` |
| `TemplateList` | `items`, `selectedId`, `onSelect`, `emptyTitle` | Порожній масив допустимий і показує `EmptyState` із `emptyTitle` |
| `TemplateFilters` | `query`, `availableOnly`, `onQueryChange`, `onAvailableOnlyChange`, `onReset` | Керовані `input[type="search"]` (`value`) та `input[type="checkbox"]` (`checked`) |
| `useTemplateFilters` | `items` | Читає `q` і `onlyAvailable=1` з `useSearchParams()`, повертає `{ query, setQuery, availableOnly, setAvailableOnly, visibleItems, resetFilters }` |
| `TemplateListPage` | `items`, `selectedId`, `onSelect` | Поєднує фільтри з URL, лічильники, `TemplateList` та перехід до `/editor/new` |
| `TemplateDetailsPage` | `items` | Читає `:templateId` через `useParams()`, показує деталі або `NotFoundPage`, переходить через `useNavigate()` |
| `DraftCreatePage` | `items` | Читає `?templateId=` з URL або `location.state`, перевіряє шаблон і рендерить `DocumentDraftPage` |
| `DocumentDraftPage` | `title`, `item`, `onCancel`, `cancelLabel` | Власник `draft`; передає `draft` і callbacks до `DocumentDraftForm` та `DocumentDraftSummary` |
| `DocumentDraftForm` | `idPrefix`, `templateTitle`, `draft`, `onRequisitesChange`, `onUseAiAutofillChange`, `onReset` | Керована форма чернетки з явним повідомленням про незбереження |
| `DocumentDraftSummary` | `templateTitle`, `draft` | Відображає поточний стан `draft` (із `trim()` лише для показу) без власного стану |
| `NotFoundPage` | `title`, `message` | Пояснення відсутнього маршруту чи запису з `Link` на `/` та `/templates` |
