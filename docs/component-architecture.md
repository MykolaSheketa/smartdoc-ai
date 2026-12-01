# Компонентна архітектура SmartDoc AI (Л 1.2 – Л 2.1)

## Ієрархія відображення компонентів

```text
App
  AppLayout
    a.skip-link (#main-content)
    SiteHeader
      MainNav
    main#main-content
      TemplateSelectionProvider (область спільного вибору)
        CatalogContainer
          HomePage
            Section (id="about", опис застосунку)
            Section (id="catalog", каталог шаблонів)
              TemplateCatalogSummary
              TemplateFilters
                FormField (пошук)
                AppButton (скидання фільтрів)
              TemplateList
                TemplateCard (для кожного шаблону з item.id)
                  TemplateStatusBadge
                  AppButton (розгортання опису / вибір шаблону)
                EmptyState (якщо список порожній або немає збігів)
        DocumentDraftContainer
          DocumentDraftPage (key={selectedId ?? 'empty'})
            Section (id="draft-preview", підготовка чернетки)
              TemplateStatusBadge (якщо шаблон обрано)
              DocumentDraftForm (керована форма чернетки)
                FormField (для кожного поля)
                AppButton (очищення полів / недоступне збереження)
              DocumentDraftSummary (підсумок чернетки)
              AppButton (скасування вибору)
              EmptyState (якщо шаблон не обрано)
    footer
```

`CatalogContainer` та `DocumentDraftContainer` передаються в `AppLayout` усередині `TemplateSelectionProvider` через `children`. Оболонка (`AppLayout`, `SiteHeader`, `MainNav`, `footer`) залишається поза провайдером вибору і не залежить від предметної області.

## Карта стану та власники

| Значення | Природа | Власник у проєкті | Споживачі | Скидання / оновлення |
| --- | --- | --- | --- | --- |
| `templates` | Початкові предметні дані | `src/data/templates.js`, передається з `App` | `TemplateSelectionProvider`, `CatalogContainer` → `HomePage` | Не змінюється в межах Л 2.1 |
| `detailsOpen` | Локальний стан інтерфейсу | Конкретний екземпляр `TemplateCard` | Кнопка та блок опису цієї самої картки | Перемикається кнопкою; скидається при демонтуванні картки фільтром |
| `query`, `availableOnly` | Стан інтерфейсу каталогу | `HomePage` через власний хук `useTemplateFilters` | `TemplateFilters` (значення) та `HomePage` (обчислення `visibleItems`) | Очищується кнопкою «Скинути фільтри» без скидання `selectedId` |
| `selectedId` | Спільний стан вибору | `TemplateSelectionProvider` (`TemplateSelectionContext`) | `CatalogContainer` (`HomePage` → `TemplateList` → `TemplateCard`) і `DocumentDraftContainer` (`DocumentDraftPage`) | `selectTemplate(id)` або `clearSelection()` (`null`) |
| `draft` (`{ requisites, useAiAutofill }`) | Незбережена чернетка документа | Поточний екземпляр `DocumentDraftPage` | `DocumentDraftForm` і `DocumentDraftSummary` | Кнопка «Очистити поля» (`createEmptyDraft()`), зміна `key` при зміні/скасуванні вибору або перезавантаження |
| `visibleItems` | Похідний список | Обчислюється під час рендеру в `useTemplateFilters` | `TemplateList` і лічильник видимих шаблонів | Окремий `useState` не створюється |
| `selectedTemplate` | Похідний запис | Обчислюється під час рендеру в `TemplateSelectionProvider` (`items.find`) | `DocumentDraftContainer` → `DocumentDraftPage` | Окремий `useState` не створюється |
| Кількість результатів, текст підсумку | Похідне подання | Обчислюються в `HomePage` та `DocumentDraftSummary` | JSX-розмітка | Окремий `useState` не створюється |

## Область провайдера Context API

- **Контекст:** `src/context/TemplateSelectionContext.js` (`createContext(null)`). Значення `null` означає відсутність провайдера в дереві, а не «шаблон не вибрано».
- **Провайдер:** `src/providers/TemplateSelectionProvider.jsx` зберігає `selectedId`, обчислює `selectedTemplate` у повному каталозі `items` (тому приховування картки фільтром не скасовує вибір) і надає дії `selectTemplate(id)` (із перевіркою `items.some`) та `clearSelection()`.
- **Хук доступу:** `src/hooks/useTemplateSelection.js` читає контекст і викидає помилку розробнику, якщо викликаний поза `TemplateSelectionProvider`.
- **Межа області:** провайдер обгортає лише робочу область (`CatalogContainer` та `DocumentDraftContainer`) у `App.jsx`. `SiteHeader`, `MainNav` та підвал не потребують стану вибору й залишаються поза провайдером. Представницькі компоненти (`TemplateCard`, `DocumentDraftForm`, `DocumentDraftSummary`) отримують дані й callbacks через явні `props`, не читаючи контекст напряму.

## Контракти `props` та подій

| Компонент / Хук | Вхідні властивості (`props`) / параметри | Домовленість |
| --- | --- | --- |
| `AppButton` | `children`, `type`, `variant`, `disabled`, `onClick`, `aria-pressed`, `aria-expanded`, `aria-controls` | `type` за замовчуванням `'button'`; `variant`: `'primary'` або `'secondary'`; передає `onClick` та ARIA-атрибути нативному `<button>` |
| `TemplateCard` | `item`, `selected`, `onSelect` | Локальний `detailsOpen` керує описом; `selected` задає `aria-pressed` та текстову ознаку; `onSelect(item.id)` повідомляє про вибір |
| `TemplateList` | `items`, `selectedId`, `onSelect`, `emptyTitle` | Порожній масив допустимий і показує `EmptyState` із `emptyTitle` |
| `TemplateFilters` | `query`, `availableOnly`, `onQueryChange`, `onAvailableOnlyChange`, `onReset` | Керовані `input[type="search"]` (`value`) та `input[type="checkbox"]` (`checked`) |
| `useTemplateFilters` | `items` | Повертає `{ query, setQuery, availableOnly, setAvailableOnly, visibleItems, resetFilters }` без мутації `items` |
| `HomePage` | `items`, `selectedId`, `onSelect` | Поєднує фільтри, лічильники та `TemplateList`; не імпортує `templates.js` напряму |
| `DocumentDraftForm` | `idPrefix`, `templateTitle`, `draft`, `onRequisitesChange`, `onUseAiAutofillChange`, `onReset` | Керована форма чернетки з явним повідомленням про незбереження |
| `DocumentDraftSummary` | `templateTitle`, `draft` | Відображає поточний стан `draft` (із `trim()` лише для показу) без власного стану |
| `DocumentDraftPage` | `item`, `onClearSelection` | Власник `draft`, синхронізує `document.title` через `useEffect` з очищенням; за `!item` показує `EmptyState` |
| `CatalogContainer` | `items` | Адаптує `useTemplateSelection()` до `props` `HomePage` |
| `DocumentDraftContainer` | — | Читає `selectedId`, `selectedTemplate`, `clearSelection` і задає `key={selectedId ?? 'empty'}` на `DocumentDraftPage` |

### Контракти подій

- `onSelect(id)`: `TemplateCard` → `TemplateList` → `HomePage` → `CatalogContainer` → `TemplateSelectionProvider.selectTemplate(id)`. Оновлює `selectedId`, якщо шаблон із таким `id` існує в каталозі.
- `onQueryChange(text)`: `TemplateFilters` → `HomePage` (`setQuery`). Оновлює рядок пошуку за назвою/описом.
- `onAvailableOnlyChange(flag)`: `TemplateFilters` → `HomePage` (`setAvailableOnly`). Перемикає фільтр доступності через `event.target.checked`.
- `onRequisitesChange(text)`: `DocumentDraftForm` → `DocumentDraftPage` (`handleRequisitesChange`). Незмінно оновлює `draft.requisites` зі збереженням `draft.useAiAutofill`.
- `onUseAiAutofillChange(flag)`: `DocumentDraftForm` → `DocumentDraftPage` (`handleUseAiAutofillChange`). Незмінно оновлює `draft.useAiAutofill` зі збереженням `draft.requisites`.
- `onReset()`: у каталозі скидає `query` та `availableOnly` без втрати `selectedId`; у формі чернетки скидає лише поля `draft` без втрати вибраного шаблону.
- `onClearSelection()`: `DocumentDraftPage` → `DocumentDraftContainer` → `TemplateSelectionProvider.clearSelection()`. Встановлює `selectedId = null`.

## Правила часу існування чернетки

1. **Існування лише в пам'яті:** чернетка (`draft`) живе в стані `DocumentDraftPage` протягом поточного сеансу без запису в `localStorage` чи на сервер. Після перезавантаження сторінки вибір, фільтри та чернетка повертаються до початкових значень.
2. **Скидання при зміні шаблону (`key`):** на `DocumentDraftPage` у `DocumentDraftContainer` встановлено `key={selectedId ?? 'empty'}`. Вибір іншого шаблону або скасування вибору монтує новий екземпляр `DocumentDraftPage` із порожньою чернеткою.
3. **Збереження при повторному виборі та фільтрації:** повторне натискання «Вибрати» на вже обраному шаблоні не змінює `key`, тому текст чернетки зберігається. Приховування обраної картки фільтрами каталогу не змінює `selectedId` (він шукається в повному каталозі), тому вибір і чернетка зберігаються, хоча сама картка при демонтуванні втрачає локальний `detailsOpen`.
4. **Доступність шаблону:** для планування дозволено обирати також тимчасово недоступні шаблони (`available: false`); їхній статус залишається видимим у картці та секції підготовки чернетки, а надсилання/збереження поки недоступне.

## Обґрунтування засобів керування станом

| Потреба | Обраний засіб | Обґрунтування |
| --- | --- | --- |
| Розгортання опису картки (`detailsOpen`) | Локальний `useState` у `TemplateCard` | Стан стосується лише однієї картки й не потрібен сусіднім карткам чи формі |
| Пошук і фільтр «Лише доступні» | Стан у `HomePage` через власний хук `useTemplateFilters` + `props` | Логіка фільтрації відокремлена від JSX, параметри потрібні лише фільтрам і списку одного сценарію |
| Поля та підсумок чернетки | Підняття стану `draft` до `DocumentDraftPage` | Найближчий спільний предок для `DocumentDraftForm` і `DocumentDraftSummary` |
| Вибір шаблону між каталогом і чернеткою | Обмежений Context API (`TemplateSelectionProvider`) + контейнери | Узгоджує вибір між двома гілками робочої області без проміжного прокидання `props` і без зайвого розширення на шапку/підвал |
| Видимі шаблони, лічильники, `selectedTemplate` | Звичайні обчислення під час рендеру | Похідні значення визначаються актуальними `items`, фільтрами та `selectedId` без дублювання стану |
| Заголовок вкладки браузера (`document.title`) | `useEffect` у `DocumentDraftPage` з функцією очищення | Синхронізація із зовнішньою властивістю браузера, коректна в `StrictMode` |
