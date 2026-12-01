# Компонентна архітектура SmartDoc AI (Л 1.2 – Л 3.1)

## Ієрархія відображення та маршрутів

```text
BrowserRouter (src/main.jsx)
  App (Routes)
    Route (AppLayout, без path)
      a.skip-link (#main-content)
      SiteHeader
        Link (to="/")
        MainNav (NavLink: /, /templates, /drafts)
      main#main-content
        TemplateSelectionProvider (область спільного вибору шаблону)
          DocumentsProvider (спільна локальна колекція документів та CRUD-операції)
            Outlet
              / -> HomePage (PageHeading, Section, Link)
              /templates -> CatalogContainer -> TemplateListPage
                PageHeading, Section
                TemplateCatalogSummary
                TemplateFilters (значення з URL)
                TemplateList -> TemplateCard (Link до /templates/:templateId) -> TemplateStatusBadge
                Link до /drafts/new?templateId=...
              /templates/:templateId -> TemplateDetailsPage
                PageHeading, TemplateStatusBadge, AppButton (selectTemplate + navigate), Link
                або NotFoundPage (якщо templateId не знайдено)
              /drafts -> DocumentsLayout (підменю: ., new; DocumentNotice; Outlet)
                index -> DocumentsPage
                  PageHeading, Section, DocumentFilters (URL: q, status, sort)
                  DocumentTable (Переглянути, Редагувати, Видалити з підтвердженням)
                  або EmptyState (порожня колекція або відсутність збігів)
                new -> DraftCreatePage -> DocumentDraftPage (key={`new-${initialTemplateId || 'none'}`})
                :documentId -> DocumentDetailsPage (перегляд, посилання на редагування, видалення)
                :documentId/edit -> DraftEditPage -> DocumentDraftPage (key={`edit-${doc.id}`})
              /editor/new -> DraftCreatePage (сумісний маршрут створення)
              * -> NotFoundPage
      footer
```

Оболонка (`AppLayout`, `SiteHeader`, `MainNav`, `footer`) залишається поза провайдерами. `DocumentsProvider` розташовано над `<Outlet />`, щоб створені, відредаговані та видалені записи зберігалися при переходах між сторінками й не втрачалися при демонтуванні окремих маршрутів.

## Модель запису документа (`DocumentRecord`) та правила валідації

Початкові демонстраційні записи містяться в `src/data/documents.js` і використовуються лише для ініціалізації стану в `DocumentsProvider`.

| Поле | Тип | Правило валідації та нормалізації (`src/domain/documentValidation.js`) |
| --- | --- | --- |
| `id` | `string` | Стабільний ідентифікатор (`doc-${crypto.randomUUID()}`); не редагується у формі, зберігається при оновленні |
| `templateId` | `string` | Обов'язково; має існувати в довіднику `templates` (`src/data/templates.js`) |
| `title` | `string` | Обов'язково; після `trim()` від 5 до 120 символів |
| `counterparty` | `string` | Обов'язково; дані замовника / контрагента, після `trim()` від 3 до 120 символів |
| `requisites` | `string` | Обов'язково; вхідні реквізити та текст, після `trim()` від 10 до 1000 символів |
| `status` | `'draft' \| 'ready'` | Має належати до допустимих статусів (`Чернетка` або `Готово до перевірки`). Міжпольний зв'язок: для `ready` поле `requisites` має містити щонайменше 20 символів |
| `note` | `string` | Необов'язково; після `trim()` до 300 символів |
| `useAiAutofill` | `boolean` | Логічне значення (прапорець потреби ШІ-автозаповнення) |
| `updatedAt` | `string` | ISO-мітка часу, формується під час `createDocument` і оновлюється під час `updateDocument` |

Обрізання пробілів (`trim()`) виконується лише під час валідації/нормалізації перед збереженням і для формування підсумку в `DocumentDraftSummary`, а не в `onChange` при кожному натисканні клавіші.

## Карта маршрутів і параметрів URL

| Маршрут | Сторінка / Контейнер | Параметри URL | Джерело даних | Поведінка при відсутності / помилці |
| --- | --- | --- | --- | --- |
| `/` | `HomePage` | — | Статичний опис призначення та безпечної обробки даних | — |
| `/templates` | `CatalogContainer` → `TemplateListPage` | Query: `q`, `onlyAvailable=1` | `templates` + `useTemplateFilters` (`useSearchParams`) | Порожній каталог або `EmptyState` «За цими фільтрами нічого не знайдено.» |
| `/templates/:templateId` | `TemplateDetailsPage` | Path: `:templateId` (`useParams()`) | Пошук у `templates` | `NotFoundPage` («Шаблон не знайдено») |
| `/drafts` | `DocumentsLayout` → `DocumentsPage` | Query: `q`, `status` (`all`/`draft`/`ready`), `sort` (`updated-desc`/`updated-asc`/`title`) | `useDocuments()` + `useDocumentFilters()` | Розрізняє порожню колекцію («Документів ще немає.») та відсутність збігів («За цими умовами нічого не знайдено.») |
| `/drafts/new` | `DraftCreatePage` → `DocumentDraftPage` | Query (опціонально): `?templateId=...` | `templates` + `useDocuments().createDocument` | За відсутності `templateId` дозволяє обрати шаблон у `<select>`; при невалідному `templateId` показує `NotFoundPage` |
| `/drafts/:documentId` | `DocumentDetailsPage` | Path: `:documentId` (`useParams()`) | `useDocuments().documents` | `NotFoundPage` («Документ не знайдено») |
| `/drafts/:documentId/edit` | `DraftEditPage` → `DocumentDraftPage` | Path: `:documentId` (`useParams()`) | `useDocuments()` (`documents`, `updateDocument`, `deleteWithConfirmation`) | `NotFoundPage` («Документ для редагування не знайдено») |
| `/editor/new` | `DraftCreatePage` | Query: `?templateId=...` | Сумісний маршрут для прямих посилань із Л 2.2 | Аналогічно `/drafts/new` |
| `*` | `NotFoundPage` | Будь-який невідомий шлях | — | Повідомлення 404 і посилання на `/` та `/templates` |

## Контракти локальних CRUD-операцій (`DocumentsProvider`)

Операції відокремлені від JSX форми та повертають синхронний результат, підготовлений до подальшого переходу на асинхронний сервісний шар у Л 3.2:

| Операція | Вхід | Успіх | Відмова |
| --- | --- | --- | --- |
| `createDocument(input)` | Поля форми документа | `{ ok: true, record }` (новий `id`, `updatedAt`, додано в колекцію незмінно) | `{ ok: false, errors }` (помилки валідації полів, колекція не змінюється) |
| `updateDocument(id, input)` | `id` і поля форми | `{ ok: true, record }` (зберігає `id`, оновлює `updatedAt` через `.map()`) | `{ ok: false, message }` (відсутній запис) або `{ ok: false, errors }` |
| `deleteDocument(id)` | `id` документа | `{ ok: true }` (вилучає запис через `.filter()`) | `{ ok: false, message }` (відсутній запис) |
| Перегляд | `:documentId` маршруту | Знайдений запис у `documents` | `NotFoundPage` |

Підтвердження видалення винесене у спільний хук `useDeleteDocument()`, який викликає `window.confirm(...)` із назвою та `id` документа перед `deleteDocument(doc.id)`. Якщо видалення відбувається зі сторінки редагування (`DraftEditPage`), після підтвердження виконується перехід на `/drafts` із `{ replace: true }`, що коректно скидає/розмонтовує форму.

## Карта стану та власники

| Значення | Природа | Власник у проєкті | Споживачі | Скидання / оновлення |
| --- | --- | --- | --- | --- |
| `templates` | Початковий довідник шаблонів | `src/data/templates.js` | `AppLayout` → провайдери й сторінки | Незмінний довідник |
| `documents`, `notice` | Спільна локальна колекція документів і повідомлення про операцію | `DocumentsProvider` (`DocumentsContext`) | `DocumentsPage`, `DraftCreatePage`, `DocumentDetailsPage`, `DraftEditPage`, `DocumentNotice` | Незмінні оновлення через CRUD; при перезавантаженні сторінки відновлюються початкові записи з `src/data/documents.js` |
| `draft`, `touched`, `attempted`, `operationError` | Незбережена чернетка та стан валідації форми | Поточний екземпляр `DocumentDraftPage` | `DocumentDraftForm`, `DocumentDraftSummary` | `onBlur` позначає `touched[field]`; `onSubmit` встановлює `attempted = true`; скидається через «Відновити початкові поля», зміну `key` або вихід зі сторінки |
| `q`, `status`, `sort` (для `/drafts`) | Параметри пошуку, фільтрації й сортування списку | URL (`useSearchParams` у `useDocumentFilters`) | `DocumentFilters`, `DocumentsPage` | Зміна умов оновлює URL; `visibleDocuments` обчислюється без дублювання в `useState` |
| `selectedId` | Останній явний вибір шаблону | `TemplateSelectionProvider` | `CatalogContainer`, `TemplateDetailsPage`, `DraftCreatePage` | Зберігається при переходах; скидається при `clearSelection()` або перезавантаженні |
| `document.title` | Синхронізація із заголовком вкладки | `PageHeading` (`useEffect` з очищенням) | Вкладка браузера | Оновлюється при зміні сторінки |

## Контракти спільних UI-компонентів

- **`FormField` (`id`, `label`, `hint`, `error`, `children`)**: розширено підтримкою `error` (`<p id={`${id}-error`} className="field-error">`). Батьківський компонент встановлює на вкладеному полі `aria-invalid` та `aria-describedby` (зв'язуючи `${id}-hint` і за потреби `${id}-error`).
- **`AppButton` (`children`, `type`, `variant`, `disabled`, `onClick`, `aria-*`)**: `type="button"` за замовчуванням, використовується для дій форм (`submit`, скидання, скасування), видалення та закриття повідомлень.
- **`EmptyState` (`title`, `children`)**: використовується для порожньої колекції документів, відсутності збігів за фільтром та порожнього каталогу шаблонів.
- **`Section` (`id`, `title`, `children`)**: спільне обрамлення змістових секцій на всіх сторінках.
