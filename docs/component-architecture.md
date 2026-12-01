# Компонентна архітектура SmartDoc AI (Л 1.2 – Л 4.1)

## Ієрархія відображення та маршрутів

```text
BrowserRouter (src/main.jsx)
  App (Routes + React.lazy для маршрутних сторінок)
    Route (AppLayout, без path)
      a.skip-link (#main-content)
      SiteHeader
        Link (to="/")
        MainNav (NavLink: /, /templates, /drafts)
      main#main-content
        TemplatesProvider (асинхронний знімок каталогу шаблонів)
          TemplateSelectionProvider (область спільного вибору шаблону)
            DocumentsProvider (асинхронний знімок документів та CRUD-операції)
              Suspense (fallback: «Завантаження сторінки…»)
                Outlet
                  / -> HomePage (PageHeading, Section, Link)
                  /templates -> TemplatesGate -> CatalogContainer -> TemplateListPage
                    PageHeading, Section, AppButton (оновлення каталогу)
                    TemplateCatalogSummary, TemplateFilters (URL: q, onlyAvailable=1)
                    TemplateList -> TemplateCard -> TemplateStatusBadge
                  /templates/:templateId -> TemplatesGate -> TemplateDetailsPage
                  /drafts -> DocumentsLayout (підменю: ., new; DocumentNotice; TemplatesGate -> DocumentsGate -> Outlet)
                    index -> DocumentsPage
                      PageHeading, Section, AppButton (Оновити дані, Скинути до початкових даних)
                      DocumentFilters (URL: q, status, sort)
                      DocumentTable (isMutating блокує повторне видалення) або EmptyState
                    new -> DraftCreatePage -> DocumentDraftPage (key/draftKey: new-...)
                    :documentId -> DocumentDetailsPage (перегляд, редагування, асинхронне видалення)
                    :documentId/edit -> DraftEditPage -> DocumentDraftPage (key/draftKey: edit-...)
                  /editor/new -> TemplatesGate -> DocumentsGate -> DraftCreatePage
                  * -> NotFoundPage
      footer
```

Оболонка (`AppLayout`, `SiteHeader`, `MainNav`, `footer`) залишається поза провайдерами. `TemplatesProvider` та `DocumentsProvider` зберігають отримані знімки даних над `<Outlet />`, тому навігація між маршрутами не втрачає завантажені дані, а `DocumentsGate` і `TemplatesGate` не допускають передчасного показу `NotFoundPage` до завершення читання. Сторінка деталей документа (`DocumentDetailsPage`) читає запис із спільного знімка `DocumentsProvider` для узгодженості зі списком та редактором.

## Схема сервісного шару та межі відповідальності

```text
Сторінки та форми (DocumentsPage, DocumentDraftPage, DraftCreatePage, DraftEditPage, TemplateListPage)
  ↓
Провайдери та хуки (DocumentsProvider, TemplatesProvider, useDocuments, useTemplates, useDeleteDocument)
  ↓
Єдина точка вибору джерела (src/services/documentsService.js, src/services/templatesService.js)
  ├── mockDocumentService.js (затримка, одноразові відмови, ШІ-автозаповнення) → storage.js (localStorage)
  └── apiDocumentService.js (fetch, HTTP-статуси, AbortSignal) → зовнішній REST API (VITE_API_BASE_URL)
```

| Модуль | Відповідальність | Чого не повинен знати |
| --- | --- | --- |
| `DocumentDraftForm` / сторінки | Поля, стани UI, підтвердження дій, перехід після успіху | Ключі `localStorage`, URL API, HTTP-методи |
| `DocumentsProvider` / `TemplatesProvider` | Знімок колекції, стани `loading`/`success`/`error`/`isMutating`, захист від гонок | Внутрішній формат зберігання чи парсинг JSON |
| `documentsService` / `templatesService` | Єдина точка вибору реалізації (`mock` або `api` за `VITE_DATA_SOURCE`) | JSX, навігація, стан форми |
| `documentContract.js` | Валідація команд запису (`toDocumentInput`) і структури відповідей (`toDocument`, `toDocumentList`, `toAutofillResult`) | React-стан, маршрутизація |
| `selectDocuments.js` | Чиста функція фільтрації та сортування документів без мутації вхідного масиву | URL, React-стан, JSX |
| `storage.js` | Версіоноване читання/запис у `localStorage`, безпечний парсинг JSON, чернетки форми | Бізнес-правила документів і затримки |
| `ServiceError.js` | Уніфікований клас помилки (`code`, `status`, `errors`) та `errorMessage(error)` | Внутрішня структура компонентів |

## Контракт асинхронних операцій (`documentsService` та `templatesService`)

| Операція | Вхід | Успішний результат (`Promise`) | Відмова (`ServiceError`) |
| --- | --- | --- | --- |
| `getAll({ signal })` | `{ signal }` (`AbortSignal`) | Масив записів (зокрема `[]`) | `MOCK_FAILURE`, `NETWORK`, `HTTP`, `BAD_DATA` або `AbortError` |
| `getById(id, { signal })` | `id`, `{ signal }` | Один запис за `id` | `NOT_FOUND` або помилка мережі/даних |
| `create(input)` | Поля документа без `id` | Повний збережений запис із `id` та `updatedAt` | `VALIDATION` (`errors`), `MOCK_FAILURE`, `STORAGE_WRITE`, `HTTP` |
| `update(id, input)` | `id` та всі редаговані поля | Повний оновлений запис із незмінним `id` | `NOT_FOUND`, `VALIDATION`, `MOCK_FAILURE`, `STORAGE_WRITE` |
| `delete(id)` | `id` документа | `undefined` після підтвердження | `NOT_FOUND`, `MOCK_FAILURE`, `STORAGE_WRITE` |
| `autofillRequisites(payload, { signal })` | `{ templateId, title, counterparty, requisites }`, `{ signal }` | `{ title, counterparty, requisites, note }` | `VALIDATION` (не обрано шаблон), `MOCK_FAILURE`, `BAD_DATA` |
| `resetToDefaults({ signal })` | `{ signal }` | Початковий масив документів (і очищення чернеток) | `MOCK_FAILURE`, `STORAGE_WRITE` |

Провайдер `DocumentsProvider` перетворює результат операцій запису на формат `{ ok: true, record }` або `{ ok: false, message, errors, code }`, тому форма не містить `fetch` або `localStorage` і зберігає введені поля у разі відмови.

## Стани async-операцій та захист від гонок запитів

- **Читання (`TemplatesGate`, `DocumentsGate`):**
  - `loading`: відображає текстовий індикатор (`role="status"`, `aria-busy="true"`), приховує таблицю/деталі та не показує передчасно `EmptyState` або `NotFoundPage`.
  - `error`: показує зрозуміле повідомлення (`role="alert"`) та кнопку повтору **«Спробувати ще раз»**, не підміняючи помилку порожнім списком.
  - `success` (порожня колекція vs відсутність збігів): розрізняються лише після успішного завантаження даних.
- **Запис та ШІ-автозаповнення (`DocumentsProvider`, `DocumentDraftPage`, `DocumentDraftForm`):**
  - Під час `isSubmitting` / `isAutofilling` форма блокується через `<fieldset disabled={isBusy}>` і `aria-busy={isBusy}`, а `submitting` ref та `mutationLock` ref негайно блокують повторне подання до наступного рендеру.
  - Повідомлення статусу (`role="status"`): «Збереження документа…», «Виконується локальне ШІ-автозаповнення…», «Опрацювання зміни…».
  - При відмові ШІ-автозаповнення чернетка не очищується і з'являється кнопка **«Повторити автозаповнення»**.
- **Захист від застарілих відповідей і розмонтування:**
  - `AbortController` скасовує попереднє читання або автозаповнення при повторному запуску чи розмонтуванні.
  - Лічильники версій (`readVersion`, `autofillVersion`) і перевірки `mounted.current` / `pageAlive.current` / `activeId.current === doc.id` гарантують, що застаріла відповідь не перезапише актуальний стан і не виконає навігацію зі вже закритої або іншої сторінки.

## Ключі та формат `localStorage`

Усі дані зберігаються в `localStorage` поточного `origin` через `src/services/storage.js` у версіонованому форматі `{ "version": 1, "data": ... }`:

| Ключ | Версія | Призначення | Обробка відсутності / пошкодження (fallback) |
| --- | --- | --- | --- |
| `smartdoc.documents.v1` | `1` | Збережені документи (CRUD) | За відсутності ключа або пошкодженому JSON/схемі безпечно відновлюється `src/data/documents.js`; збережений порожній масив `[]` зберігається |
| `smartdoc.templates.v1` | `1` | Каталог шаблонів | За відсутності або пошкодження відновлюється `src/data/templates.js` |
| `smartdoc.drafts.v1` | `1` | Незбережені чернетки форми за `draftKey` (`new-...`, `edit-...`) | За пошкодження повертається `{}` (порожня мапа чернеток); очищується після успішного збереження, скидання, скасування або видалення документа |

Кнопка **«Скинути до початкових даних»** на `/drafts` після підтвердження викликає `resetDocuments()`, що повертає `smartdoc.documents.v1` до початкових записів та очищує `smartdoc.drafts.v1`.

## Обробка помилок (`ServiceError`)

`ServiceError` використовує коди: `VALIDATION`, `BAD_DATA`, `NOT_FOUND`, `MOCK_FAILURE`, `STORAGE_WRITE`, `CONFIG`, `NETWORK`, `HTTP`. У UI відображаються лише безпечні людиночитані повідомлення (`errorMessage(error)`), без технічних стеків чи сирого HTML.

## Оптимізація рендерингу та завантаження (Л 4.1)

- **Розділення коду (`React.lazy` + `Suspense`):** маршрутні сторінки завантажуються окремими JS-чанками під час переходу, зменшуючи початковий бандл, із доступним fallback-індикатором усередині `AppLayout`.
- **Мемоізація без зайвого ускладнення:**
  - `useDocumentFilters` та `useTemplateFilters` кешують похідні відфільтровані/відсортовані списки через `useMemo`, щоб локальні зміни UI (наприклад, помилки чи сповіщення) не запускали повторне сортування.
  - `DocumentsProvider`, `TemplatesProvider` та `TemplateSelectionProvider` мемоізують об'єкт `value` контексту через `useMemo` та стабілізують callback-функції через `useCallback`.
  - `DocumentTable` будує `Map` шаблонів (`templateMap`) через `useMemo` для пошуку назви шаблону за `O(1)` замість `templates.find()` у кожному рядку.
- **Очищення коду:** вилучено невикористаний хук `useDocumentRecord.js` (деталі читаються зі спільного знімка провайдера) та очищено `DraftEditPage` від залишків чернетки в `localStorage` при видаленні документа.

## Модель запису документа (`DocumentRecord`) та правила валідації

| Поле | Тип | Правило валідації та нормалізації (`src/domain/documentValidation.js`) |
| --- | --- | --- |
| `id` | `string` | Стабільний ідентифікатор (`doc-${crypto.randomUUID()}`), формується сервісом при створенні |
| `templateId` | `string` | Обов'язково; має існувати в каталозі `templates` |
| `title` | `string` | Обов'язково; після `trim()` від 5 до 120 символів |
| `counterparty` | `string` | Обов'язково; після `trim()` від 3 до 120 символів |
| `requisites` | `string` | Обов'язково; після `trim()` від 10 до 1000 символів (для `ready` — від 20 символів) |
| `status` | `'draft' \| 'ready'` | Допустимі статуси: `Чернетка` або `Готово до перевірки` |
| `note` | `string` | Необов'язково; після `trim()` до 300 символів |
| `useAiAutofill` | `boolean` | Логічне значення |
| `updatedAt` | `string` | ISO-мітка часу, формується сервісом |
