# Звіт з лабораторної роботи 2.1

## 1. Загальні відомості

- **Номер лабораторної роботи:** 2.1
- **Тема:** Керування станом, хуки та взаємодія компонентів ReactJS
- **Мета роботи:** Розвинути компонентну архітектуру власного ReactJS застосунку через реальну взаємодію: локальний і спільний стан, керовані поля, події та callback-функції; навчитися визначати власника стану, обчислювати похідні значення, застосовувати `useState` і `useEffect`, виділяти власні хуки та обґрунтовано використовувати Context API.
- **Індивідуальний застосунок:** **SmartDoc AI** — система безпечного інтелектуального документообігу та автозаповнення шаблонів документів.

---

## 2. Репозиторій та підсумковий коміт

- **Віддалений репозиторій (`origin`):** `https://github.com/MykolaSheketa/smartdoc-ai.git`
- **Гілка:** `main`
- **Підсумковий коміт Л 2.1:** `0959566` (`0959566 Add selection, filters, controlled draft and context for Lab 2.1`)

---

## 3. Сценарій, що став інтерактивним після Л 1.2

У Л 1.2 застосунок відображав статичний каталог шаблонів і незбережуваний макет форми для фіксованого першого запису `templates[0]`. У Л 2.1 на тій самій компонентній основі реалізовано узгоджений інтерактивний сценарій вибору шаблону та підготовки чернетки:

1. **Локальна взаємодія в картці:** користувач може розгортати й згортати опис окремої картки [TemplateCard](../../src/components/templates/TemplateCard.jsx) кнопкою «Показати опис» / «Згорнути опис» без впливу на сусідні картки.
2. **Пошук і фільтрація каталогу:** у секції `#catalog` з'явилися керовані фільтри [TemplateFilters](../../src/components/templates/TemplateFilters.jsx) — пошук за назвою або описом, перемикач «Лише доступні» та кнопка «Скинути фільтри». Початковий масив [templates](../../src/data/templates.js) залишається незмінним.
3. **Вибір шаблону:** натискання кнопки вибору на картці позначає її як обрану (`aria-pressed="true"`, підпис «Обрано для чернетки.») й передає вибраний шаблон у секцію `#draft-preview`. Для планування дозволено обирати також тимчасово недоступні шаблони (`tpl-003` — «Генеральна довіреність»), при цьому статус доступності залишається видимим, а збереження поки недоступне.
4. **Керована чернетка та синхронний підсумок:** у [DocumentDraftPage](../../src/pages/DocumentDraftPage.jsx) форма [DocumentDraftForm](../../src/components/documents/DocumentDraftForm.jsx) стала керованою (текстове поле реквізитів і прапорець ШІ-автозаповнення), а поруч у [DocumentDraftSummary](../../src/components/documents/DocumentDraftSummary.jsx) миттєво відображається актуальний підсумок чернетки.
5. **Правила скидання:** приховування обраного шаблону фільтрами не скасовує вибір і не очищує чернетку; кнопка «Очистити поля» скидає лише поля чернетки зі збереженням вибору; вибір іншого шаблону або кнопка «Скасувати вибір і очистити чернетку» скидають попередню чернетку.

[СКРІНШОТ: Інтерактивний інтерфейс SmartDoc AI із відфільтрованим каталогом, обраною карткою шаблону, заповненою формою чернетки та синхронним підсумком]

---

## 4. Карта стану, область провайдера та контракти подій

Повну оновлену документацію архітектури, ієрархії компонентів, карти стану, області провайдера та контрактів подій зафіксовано у [docs/component-architecture.md](../component-architecture.md).

### Карта стану та власників

| Значення | Природа | Власник у проєкті | Споживачі | Оновлення / скидання |
| --- | --- | --- | --- | --- |
| `templates` | Початкові предметні дані | `src/data/templates.js` (передається з `App`) | `TemplateSelectionProvider`, `CatalogContainer` → `HomePage` | Не змінюється в межах Л 2.1 |
| `detailsOpen` | Локальний стан інтерфейсу | Конкретний екземпляр `TemplateCard` | Кнопка та блок опису цієї картки | Перемикається кнопкою; скидається при демонтуванні картки фільтром |
| `query`, `availableOnly` | Стан інтерфейсу каталогу | `HomePage` через хук `useTemplateFilters` | `TemplateFilters` (поля), `HomePage` (обчислення `visibleItems`) | Скидається кнопкою «Скинути фільтри» без втрати `selectedId` |
| `selectedId` | Спільний стан вибору | `TemplateSelectionProvider` (`TemplateSelectionContext`) | `CatalogContainer` (`HomePage` → `TemplateList` → `TemplateCard`) та `DocumentDraftContainer` (`DocumentDraftPage`) | `selectTemplate(id)` або `clearSelection()` (`null`) |
| `draft` (`{ requisites, useAiAutofill }`) | Незбережена чернетка | Поточний екземпляр `DocumentDraftPage` | `DocumentDraftForm`, `DocumentDraftSummary` | Кнопка «Очистити поля» (`createEmptyDraft()`), зміна `key` на `DocumentDraftPage` або перезавантаження |
| `visibleItems`, `selectedTemplate`, лічильники | Похідні значення | Обчислюються під час рендеру в `useTemplateFilters`, `TemplateSelectionProvider`, `HomePage` | `TemplateList`, `DocumentDraftPage`, `DocumentDraftSummary` | Окремий `useState` не створюється |

### Область провайдера Context API та контракти подій

- **Контекст і провайдер:** `TemplateSelectionContext` ([src/context/TemplateSelectionContext.js](../../src/context/TemplateSelectionContext.js)) ініціалізується значенням `null` (відсутність провайдера). Власником `selectedId` є `TemplateSelectionProvider` ([src/providers/TemplateSelectionProvider.jsx](../../src/providers/TemplateSelectionProvider.jsx)), який обгортає лише робочу область у `App.jsx` (`CatalogContainer` і `DocumentDraftContainer`), залишаючи `AppLayout`, `SiteHeader`, `MainNav` та `footer` поза провайдером.
- **Контейнери-адаптери:** `CatalogContainer` і `DocumentDraftContainer` читають контекст через `useTemplateSelection()` і передають дані та обробники у сторінки через явні `props`, тому презентаційні компоненти не залежать від Context API.
- **Ключові контракти подій:**
  - `onSelect(id)` (`TemplateCard` → `TemplateList` → `HomePage` → `CatalogContainer` → `selectTemplate(id)`) — встановлює `selectedId` після перевірки наявності елемента в каталозі;
  - `onQueryChange(text)`, `onAvailableOnlyChange(flag)`, `onReset()` (`TemplateFilters` → `HomePage`) — оновлюють або скидають фільтри каталогу;
  - `onRequisitesChange(text)`, `onUseAiAutofillChange(flag)`, `onReset()` (`DocumentDraftForm` → `DocumentDraftPage`) — незмінно оновлюють або очищують об'єкт `draft`;
  - `onClearSelection()` (`DocumentDraftPage` → `DocumentDraftContainer` → `clearSelection()`) — скидає `selectedId` у `null`.

---

## 5. Характерні фрагменти коду

### 1. Функціональне оновлення локального стану та об'єкта чернетки

У [src/components/templates/TemplateCard.jsx](../../src/components/templates/TemplateCard.jsx#L17-L24) локальний стан розгорнутості опису оновлюється функціонально:

```jsx
<AppButton
    variant="secondary"
    aria-expanded={detailsOpen}
    aria-controls={descriptionId}
    onClick={() => setDetailsOpen((previous) => !previous)}
>
    {detailsOpen ? 'Згорнути опис' : 'Показати опис'}
</AppButton>
```

У [src/pages/DocumentDraftPage.jsx](../../src/pages/DocumentDraftPage.jsx#L26-L32) кожне поле чернетки оновлюється через копіювання попереднього об'єкта без мутації та без втрати сусіднього поля:

```jsx
function handleRequisitesChange(requisites) {
    setDraft((previous) => ({ ...previous, requisites }));
}

function handleUseAiAutofillChange(useAiAutofill) {
    setDraft((previous) => ({ ...previous, useAiAutofill }));
}
```

### 2. Підняття стану чернетки та скидання через `key`

У [src/pages/DocumentDraftContainer.jsx](../../src/pages/DocumentDraftContainer.jsx#L4-L14) ідентичність `DocumentDraftPage` прив'язана до `selectedId`, тому при виборі іншого шаблону або скасуванні вибору створюється новий екземпляр сторінки з порожнім `draft`, а при повторному натисканні на той самий шаблон чернетка не губиться:

```jsx
export default function DocumentDraftContainer() {
    const { selectedId, selectedTemplate, clearSelection } = useTemplateSelection();

    return (
        <DocumentDraftPage
            key={selectedId ?? 'empty'}
            item={selectedTemplate}
            onClearSelection={clearSelection}
        />
    );
}
```

### 3. Керовані поля форми чернетки

У [src/components/documents/DocumentDraftForm.jsx](../../src/components/documents/DocumentDraftForm.jsx#L42-L60) `textarea` керується через `value` і `onChange`, а прапорець — через булеве `checked` та `event.target.checked`:

```jsx
<textarea
    id={requisitesId}
    name="requisites"
    rows={4}
    value={draft.requisites}
    onChange={(event) => onRequisitesChange(event.target.value)}
    aria-describedby={`${requisitesId}-hint`}
/>
```

```jsx
<input
    name="useAiAutofill"
    type="checkbox"
    checked={draft.useAiAutofill}
    onChange={(event) => onUseAiAutofillChange(event.target.checked)}
/>
```

### 4. Власний хук фільтрації

У [src/hooks/useTemplateFilters.js](../../src/hooks/useTemplateFilters.js#L3-L28) логіку стану фільтрів, обчислення похідного списку `visibleItems` та скидання умов відокремлено від JSX сторінки `HomePage`:

```js
export default function useTemplateFilters(items) {
    const [query, setQuery] = useState('');
    const [availableOnly, setAvailableOnly] = useState(false);

    const normalizedQuery = query.trim().toLocaleLowerCase('uk');
    const visibleItems = items.filter((item) => {
        const matchesQuery =
            item.title.toLocaleLowerCase('uk').includes(normalizedQuery) ||
            item.description.toLocaleLowerCase('uk').includes(normalizedQuery);
        return matchesQuery && (!availableOnly || item.available);
    });

    function resetFilters() {
        setQuery('');
        setAvailableOnly(false);
    }

    return { query, setQuery, availableOnly, setAvailableOnly, visibleItems, resetFilters };
}
```

### 5. Споживання обмеженого контексту

У [src/hooks/useTemplateSelection.js](../../src/hooks/useTemplateSelection.js#L4-L12) реалізовано безпечний доступ до `TemplateSelectionContext`, який використовується в контейнері [src/pages/CatalogContainer.jsx](../../src/pages/CatalogContainer.jsx#L4-L14):

```js
export default function useTemplateSelection() {
    const selection = useContext(TemplateSelectionContext);

    if (selection === null) {
        throw new Error('useTemplateSelection must be used within TemplateSelectionProvider');
    }

    return selection;
}
```

---

## 6. Призначення ефекту `useEffect`, залежності та очищення

У [src/pages/DocumentDraftPage.jsx](../../src/pages/DocumentDraftPage.jsx#L15-L24) використано `useEffect` для синхронізації зовнішньої відносно React властивості браузера — заголовка вкладки `document.title`:

```jsx
const title = item ? `SmartDoc AI: ${item.title}` : 'SmartDoc AI';

useEffect(() => {
    const previousTitle = document.title;
    document.title = title;

    return () => {
        document.title = previousTitle;
    };
}, [title]);
```

- **Залежності (`[title]`):** до масиву залежностей включено обчислений рядок `title`. При зміні вибраного шаблону заголовок вкладки оновлюється (наприклад, `SmartDoc AI: Договір оренди квартири`), а під час редагування полів чернетки `title` залишається незмінним, тому ефект не виконується повторно.
- **Функція очищення:** перед повторним запуском ефекту або при демонтуванні `DocumentDraftPage` очищення відновлює `previousTitle`. Завдяки цьому ефект коректно витримує додатковий цикл налаштування й очищення в режимі розробки `StrictMode`.

---

## 7. Обґрунтування вибору засобів керування станом

1. **Спільний стан через обмежений Context API (`TemplateSelectionProvider`):**
   - Ідентифікатор обраного шаблону `selectedId` потрібен двом гілкам робочої області — каталогу (`CatalogContainer` → `HomePage` → `TemplateCard`) та редактору чернетки (`DocumentDraftContainer` → `DocumentDraftPage`).
   - Винесення вибору в `TemplateSelectionProvider` із пошуком `selectedTemplate` у повному масиві `items` і перевіркою `items.some` у `selectTemplate` усуває проміжне передавання `props` та тримає навігацію й оболонку (`AppLayout`, `SiteHeader`, `MainNav`) поза областю контексту.
   - Використання окремих контейнерів зберігає сталі контракти `props` у презентаційних компонентах, а сторонні бібліотеки (Redux, Zustand) для поточного обсягу стану не потрібні.
2. **Що залишено локальним і похідним:**
   - `detailsOpen` залишено локально в `TemplateCard`, оскільки розгорнутість опису однієї картки не впливає на інші картки чи форму чернетки.
   - `query` і `availableOnly` інкапсульовано у власному хуку `useTemplateFilters`, власником якого є `HomePage`, оскільки фільтри стосуються лише сценарію перегляду каталогу.
   - `draft` піднято лише до `DocumentDraftPage` — найближчого спільного предка для `DocumentDraftForm` і `DocumentDraftSummary`.
   - Похідні значення (`visibleItems`, `selectedTemplate`, кількість видимих шаблонів, текст підсумку) обчислюються під час рендеру без дублювання в окремому `useState` або синхронізації через `useEffect`.

---

## 8. Результати перевірки інтерактивних сценаріїв, проблеми та виправлення

### Перевірка інтерактивних сценаріїв (за таблицею 3.7 методичних вказівок)

| Перевірка у SmartDoc AI | Очікуване спостереження та результат |
| --- | --- |
| Розгорнути опис «Договір оренди квартири» (`tpl-001`) | Розгортається опис лише `tpl-001`; `tpl-002` і `tpl-003` залишаються згорнутими |
| Ввести `ФОП`, увімкнути «Лише доступні», натиснути «Скинути фільтри» | Відображається лише `tpl-002` («Заява на відкриття ФОП»), після скидання повертаються всі 3 шаблони |
| Ввести `довіреність` і ввімкнути «Лише доступні» | Показується `EmptyState` («За цими фільтрами нічого не знайдено.»), початковий масив `templates` не змінено |
| Вибрати `tpl-001` («Договір оренди квартири») | Картка отримує `aria-pressed="true"` і підпис «Обрано для чернетки.»; секція чернетки показує `tpl-001`; `document.title` змінюється на `SmartDoc AI: Договір оренди квартири` |
| Ввести реквізити й увімкнути «Потрібне ШІ-автозаповнення реквізитів» | `DocumentDraftSummary` одразу оновлює обидва значення; перемикання прапорця не стирає введений текст |
| Приховати обраний `tpl-001` фільтром, потім відновити список і знову натиснути «Вибрати «Договір оренди квартири»» | Вибір і текст чернетки зберігаються в секції чернетки; при повторному виборі того самого шаблону чернетка не скидається |
| Вибрати інший шаблон (`tpl-002` або `tpl-003`) | Завдяки `key={selectedId ?? 'empty'}` створюється нова порожня чернетка для нового шаблону |
| Натиснути «Очистити поля», потім «Скасувати вибір і очистити чернетку» | Спочатку очищуються лише поля чернетки зі збереженням вибору `tpl-001`; після скасування вибору з'являється `EmptyState` («Шаблон ще не обрано.») |
| Перезавантажити сторінку | Вибір, фільтри та чернетка повертаються до початкового стану; удаване збереження відсутнє |
| Навігація клавіатурою, перевірка лінтера та збірки | Видимий фокус (`:focus-visible`, `button[aria-pressed="true"]`). `npm run lint` завершився з кодом `0` без попереджень щодо хуків; `npm run build` (`vite v8.3.1`) успішно зібрав 39 модулів за 120 мс у `dist/` |

### Виявлені проблеми та виконані виправлення під час інтеграції

1. **Перехід від некерованого макета до керованої форми (`DocumentDraftPreview` → `DocumentDraftForm`):** у Л 1.2 текстове поле використовувало `defaultValue=""`, а очищення працювало через нативний `type="reset"`. Для керування об'єктом `draft` у Л 2.1 поле переведено на `value={draft.requisites}` + `onChange`, а кнопку очищення — на `type="button"` (за замовчуванням у `AppButton`) з `onClick={onReset}`, щоб очищення оновлювало React-стан.
2. **Збереження вибору при фільтрації каталогу:** пошук `selectedTemplate` у `TemplateSelectionProvider` виконується за повним масивом `items`, а не за відфільтрованим `visibleItems`, завдяки чому тимчасове приховування обраної картки фільтром не руйнує активну чернетку.
3. **Запобігання перенесенню тексту чернетки між шаблонами:** на `DocumentDraftPage` у `DocumentDraftContainer` додано `key={selectedId ?? 'empty'}`, щоб зміна шаблону гарантовано створювала чисту чернетку.

---

## 9. Оновлені матеріали та готовність до Л 2.2

### Оновлені матеріали курсової

- [docs/component-architecture.md](../component-architecture.md) — додано ієрархію з провайдером і контейнерами, карту стану та власників, опис області Context API, контракти подій, правила часу існування чернетки та обґрунтування вибору засобів керування станом.
- [README.md](../../README.md) — оновлено опис реалізованої функціональності Л 2.1 та зафіксовано обмеження пам'яті сеансу (відсутність збереження між перезавантаженнями).

### Висновок про готовність до Л 2.2

Застосунок **SmartDoc AI** повністю готовий до переходу на маршрутизацію в межах Лабораторної роботи 2.2:
- Оболонка `AppLayout` і провайдер `TemplateSelectionProvider` розташовані над сторінковими контейнерами, що дозволить у Л 2.2 замінити вкладені компоненти на `<Outlet />` без втрати спільного вибору при переходах між маршрутами.
- Хук `useTemplateFilters` уже ізольований від JSX, тому перенесення параметрів фільтрації до URL (`useSearchParams`) відбудеться без зміни контракту `TemplateFilters`.
- Сторінки `HomePage` (`CatalogContainer`) та `DocumentDraftPage` (`DocumentDraftContainer`), а також модель шаблонів `src/data/templates.js`, підготовлені до розгортання за запланованими маршрутами `/`, `/templates`, `/templates/:templateId` та `/editor/new`.
