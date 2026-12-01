# Звіт з лабораторної роботи 3.1

## 1. Загальні відомості

- **Номер лабораторної роботи:** 3.1
- **Тема:** Розроблення форм, валідації та операцій опрацювання даних
- **Мета роботи:** Реалізувати завершений локальний цикл опрацювання даних (CRUD: Create, Read, Update, Delete) у наявному ReactJS-застосунку через керовані форми; навчитися описувати правила валідації та нормалізації даних, показувати доступні повідомлення про помилки біля полів, зберігати коректні записи в спільній колекції без мутацій, підтверджувати руйнівні дії та узгоджувати список із пошуком, фільтрацією й сортуванням через параметри URL.
- **Індивідуальний застосунок:** **SmartDoc AI** — вебзастосунок інтелектуального документообігу та автозаповнення шаблонів документів («Договір оренди квартири», «Заява на відкриття ФОП», «Генеральна довіреність»).

---

## 2. Репозиторій та підсумковий коміт

- **Віддалений репозиторій (`origin`):** `https://github.com/MykolaSheketa/smartdoc-ai.git`
- **Гілка:** `main`
- **Підсумковий коміт Л 3.1:** `91f7c39` (`91f7c39 Add form validation and local CRUD for documents in Lab 3.1`)

---

## 3. Модель запису документа та правила валідації

Головною редагованою сутністю застосунку є запис документа (`DocumentRecord`). Початкові демонстраційні записи містяться в [src/data/documents.js](../../src/data/documents.js) (`doc-001`, `doc-002`) і використовуються виключно для початкової ініціалізації стану в `DocumentsProvider`. Довідник шаблонів ([src/data/templates.js](../../src/data/templates.js)) залишається незмінним.

Детальну специфікацію моделі та правил зафіксовано в [docs/component-architecture.md](../component-architecture.md#L42-L58), а єдину функцію перевірки та нормалізації `validateDocument` реалізовано в [src/domain/documentValidation.js](../../src/domain/documentValidation.js).

| Поле | Тип | Правило валідації та нормалізації (`validateDocument`) |
| --- | --- | --- |
| `id` | `string` | Стабільний ідентифікатор формату `doc-${crypto.randomUUID()}`; формується в `createDocument`, не редагується у формі та зберігається незмінним при оновленні |
| `templateId` | `string` | Обов'язково; має відповідати існуючому запису в довіднику `templates` |
| `title` | `string` | Обов'язково; після `trim()` від 5 до 120 символів |
| `counterparty` | `string` | Обов'язково; дані замовника / контрагента, після `trim()` від 3 до 120 символів |
| `requisites` | `string` | Обов'язково; вхідні реквізити та текст документа, після `trim()` від 10 до 1000 символів |
| `status` | `'draft' \| 'ready'` | Має належати до допустимих значень (`DOCUMENT_STATUS_OPTIONS`: `Чернетка` або `Готово до перевірки`). **Міжпольний зв'язок:** якщо обрано `'ready'`, поле `requisites` (за відсутності власної помилки) має містити щонайменше 20 символів |
| `note` | `string` | Необов'язково; після `trim()` до 300 символів |
| `useAiAutofill` | `boolean` | Має бути логічним значенням (`typeof input.useAiAutofill === 'boolean'`) |
| `updatedAt` | `string` | ISO-мітка часу, встановлюється автоматично під час `createDocument` та оновлюється під час `updateDocument` |

Обрізання крайніх пробілів (`trim()`) виконується під час валідації перед збереженням і для відображення в підсумку [DocumentDraftSummary.jsx](../../src/components/documents/DocumentDraftSummary.jsx), а не в обробнику `onChange`, щоб не заважати звичайному введенню тексту.

[СКРІНШОТ: Форма створення/редагування документа в SmartDoc AI з повідомленнями валідації біля полів, `aria-invalid="true"` та підсумком чернетки]

---

## 4. Розділення стану, реалізація CRUD та повторне використання форми

### Розділення чернетки, колекції й параметрів подання

У застосунку чітко розмежовано три види стану (див. [docs/component-architecture.md](../component-architecture.md#L87-L96)):
1. **Спільна локальна колекція (`DocumentsProvider`):** зберігає підтверджений масив `documents` та повідомлення про результат останньої операції `notice`. Провайдер розташований у [AppLayout.jsx](../../src/components/layout/AppLayout.jsx) над `<Outlet />`, тому створені, оновлені та видалені записи зберігаються під час переходів між сторінками, але скидаються до початкових записів після повного перезавантаження сторінки (про що явно попереджає інтерфейс і [README.md](../../README.md#L14)).
2. **Незбережена чернетка та стан валідації (`DocumentDraftPage`):** форма працює з локальною копією полів (`draft`), станами взаємодії (`touched`, `attempted`) та помилкою операції (`operationError`). Поки користувач редагує поля, спільна колекція у списку та деталях не змінюється.
3. **Параметри подання списку (`/drafts`):** параметри пошуку (`q`), фільтрації за статусом (`status`) та сортування (`sort`) зберігаються безпосередньо в рядку запиту URL через `useSearchParams` у хуку [useDocumentFilters.js](../../src/hooks/useDocumentFilters.js). Видимий список `visibleDocuments` обчислюється похідно без дублювання у `useState`.

### Реалізація локальних CRUD-операцій

| Операція | Реалізація та маршрут | Поведінка та оновлення стану |
| --- | --- | --- |
| **Create** | `createDocument(input)` у [DocumentsProvider.jsx](../../src/providers/DocumentsProvider.jsx) ← [DraftCreatePage.jsx](../../src/pages/DraftCreatePage.jsx) (`/drafts/new`, `/editor/new`) | Повторно викликає `validateDocument(input, items)`, генерує `id` та `updatedAt`, додає запис у новий масив `[...previous, record]`, встановлює `notice` і виконує перехід на `/drafts/:documentId` (`{ replace: true }`) |
| **Read** | Список у [DocumentsPage.jsx](../../src/pages/DocumentsPage.jsx) (`/drafts`) та деталі в [DocumentDetailsPage.jsx](../../src/pages/DocumentDetailsPage.jsx) (`/drafts/:documentId`) | Читає актуальний масив `documents` із `useDocuments()`; у списку застосовує `useDocumentFilters` (розрізняючи порожню колекцію та відсутність збігів); у деталях шукає запис за `:documentId` через `.find()` або показує `NotFoundPage` |
| **Update** | `updateDocument(id, input)` у [DocumentsProvider.jsx](../../src/providers/DocumentsProvider.jsx) ← [DraftEditPage.jsx](../../src/pages/DraftEditPage.jsx) (`/drafts/:documentId/edit`) | Перевіряє існування запису, валідує поля через `validateDocument`, зберігає початковий `id`, оновлює `updatedAt` та формує новий масив через `.map()`; після успіху відкриває `/drafts/:documentId` |
| **Delete** | `deleteDocument(id)` + хук підтвердження [useDeleteDocument.js](../../src/hooks/useDeleteDocument.js) | Запитує підтвердження через `window.confirm(...)` із назвою та `id` документа. При скасуванні колекція не змінюється; при підтвердженні запис вилучається через `.filter()`, встановлюється `notice` і при видаленні з деталей/редагування виконується перехід на `/drafts` |

### Повторне використання форми у створенні й редагуванні

Компоненти [DocumentDraftPage.jsx](../../src/pages/DocumentDraftPage.jsx) та [DocumentDraftForm.jsx](../../src/components/documents/DocumentDraftForm.jsx) використовуються спільно для обох сценаріїв:
- У [DraftCreatePage.jsx](../../src/pages/DraftCreatePage.jsx) редактор отримує порожні початкові поля (з підставленим `templateId` із `?templateId=...` або `TemplateSelectionProvider`), підпис кнопки «Створити документ», обробник `createDocument` та ключ `key={`new-${initialTemplateId || 'none'}`}`.
- У [DraftEditPage.jsx](../../src/pages/DraftEditPage.jsx) той самий `DocumentDraftPage` отримує `initialDraft` із полів знайденого запису, підпис «Зберегти зміни», обробник `updateDocument`, додатковий callback `onDelete` та ключ `key={`edit-${doc.id}`}`, який гарантує ізоляцію стану чернетки при переході між різними документами.
- Форма `DocumentDraftForm` не знає, чи виконується створення, чи оновлення, і не звертається до контексту напряму — вона отримує `draft`, `errors`, `operationError`, `submitLabel` і callbacks (`onChange`, `onBlur`, `onSubmit`, `onReset`) через `props`.

[СКРІНШОТ: Сторінка списку документів `/drafts` з фільтрами (`q`, `status`, `sort`), повідомленням `DocumentNotice` про успішну операцію та таблицею `DocumentTable`]

---

## 5. Характерні фрагменти коду

### 1. Спільна функція валідації та нормалізації (`src/domain/documentValidation.js`)

У [src/domain/documentValidation.js](../../src/domain/documentValidation.js#L15-L88) реалізовано перевірку обов'язкових полів, довжини рядків після `trim()`, належності `templateId` до каталогу та міжпольного зв'язку між `status` і `requisites`:

```js
export function validateDocument(input, templates) {
    const errors = {};
    const templateId = typeof input.templateId === 'string' ? input.templateId : '';
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    const counterparty =
        typeof input.counterparty === 'string' ? input.counterparty.trim() : '';
    const requisites =
        typeof input.requisites === 'string' ? input.requisites.trim() : '';
    const status = typeof input.status === 'string' ? input.status : '';
    const note = typeof input.note === 'string' ? input.note.trim() : '';

    if (!templates.some((item) => item.id === templateId)) {
        errors.templateId = 'Оберіть наявний шаблон документа з каталогу.';
    }
    // ... перевірка title (5..120), counterparty (3..120), requisites (10..1000)

    if (!VALID_STATUSES.has(status)) {
        errors.status = 'Оберіть коректний статус документа.';
    } else if (
        status === 'ready' &&
        !errors.requisites &&
        requisites.length < 20
    ) {
        errors.requisites =
            'Для статусу «Готово до перевірки» реквізити мають містити щонайменше 20 символів.';
    }
    // ... перевірка note (<= 300) та useAiAutofill (boolean)

    if (Object.keys(errors).length > 0) {
        return { ok: false, errors };
    }

    return {
        ok: true,
        errors: {},
        value: {
            templateId,
            title,
            counterparty,
            requisites,
            status,
            note,
            useAiAutofill: input.useAiAutofill,
        },
    };
}
```

### 2. Обробник подання форми та фокус на першому некоректному полі (`src/pages/DocumentDraftPage.jsx`)

У [src/pages/DocumentDraftPage.jsx](../../src/pages/DocumentDraftPage.jsx#L45-L100) `validation` обчислюється з поточного `draft`, але користувачеві показуються помилки лише для полів із `touched[field]` або після `attempted === true`. При невдалому поданні форма не очищується, а фокус переноситься на перше некоректне поле:

```jsx
const validation = validateDocument(draft, templates);
const errors = Object.fromEntries(
    Object.entries(validation.errors).filter(
        ([field]) => attempted || touched[field],
    ),
);

function handleSubmit(event) {
    event.preventDefault();
    setAttempted(true);
    setOperationError('');

    if (!validation.ok) {
        const firstField = [
            'templateId',
            'title',
            'counterparty',
            'requisites',
            'status',
            'note',
            'useAiAutofill',
        ].find((field) => validation.errors[field]);

        if (firstField) {
            event.currentTarget.elements.namedItem(firstField)?.focus();
        }
        return;
    }

    const result = onSave(validation.value);
    if (!result.ok) {
        setOperationError(
            result.message || Object.values(result.errors ?? {}).join(' '),
        );
    }
}
```

### 3. Незмінні CRUD-операції в провайдері колекції (`src/providers/DocumentsProvider.jsx`)

У [src/providers/DocumentsProvider.jsx](../../src/providers/DocumentsProvider.jsx#L12-L57) кожна операція повторно валідує дані, не мутує наявний масив стану та повертає явний синхронний результат `{ ok, record }` або `{ ok: false, ... }`:

```jsx
function createDocument(input) {
    const validation = validateDocument(input, items);
    if (!validation.ok) return validation;

    const record = {
        id: `doc-${crypto.randomUUID()}`,
        ...validation.value,
        updatedAt: new Date().toISOString(),
    };

    setDocuments((previous) => [...previous, record]);
    setNotice('Документ створено в поточній локальній колекції.');
    return { ok: true, record };
}

function updateDocument(id, input) {
    const current = documents.find((doc) => doc.id === id);
    if (!current) {
        return { ok: false, message: 'Документ для оновлення не знайдено.' };
    }

    const validation = validateDocument(input, items);
    if (!validation.ok) return validation;

    const record = {
        ...validation.value,
        id: current.id,
        updatedAt: new Date().toISOString(),
    };

    setDocuments((previous) =>
        previous.map((doc) => (doc.id === id ? record : doc)),
    );
    setNotice('Зміни документа збережено в поточній локальній колекції.');
    return { ok: true, record };
}
```

### 4. Спільна процедура підтвердження видалення (`src/hooks/useDeleteDocument.js`)

У [src/hooks/useDeleteDocument.js](../../src/hooks/useDeleteDocument.js#L3-L18) правило підтвердження винесено в окремий хук, який використовується в `DocumentsPage`, `DocumentDetailsPage` та `DraftEditPage`:

```js
export default function useDeleteDocument() {
    const { deleteDocument } = useDocuments();

    return function deleteWithConfirmation(doc) {
        const confirmed = window.confirm(
            `Видалити документ «${doc.title}» (${doc.id})? ` +
                'Запис буде вилучено з поточної колекції. Скасування видалення не передбачено.',
        );

        if (!confirmed) {
            return { ok: false, cancelled: true };
        }

        return deleteDocument(doc.id);
    };
}
```

---

## 6. Результати перевірки валідації, CRUD та збірки

### Перевірка лінтера та виробничої збірки (фактично виконано в робочому каталозі)

- **`npm run lint` (`eslint .`):** завершився з кодом `0`, без помилок і попереджень.
- **`npm run build` (`vite build`, `vite v8.3.1`):** успішно трансформував **65 модулів** за **143 мс** у каталог `dist/` (`dist/index.html` — 0.46 kB, `dist/assets/index-BB6p2YaE.css` — 5.65 kB, `dist/assets/index-wpEMINEY.js` — 295.10 kB).

### Перевірка сценаріїв валідації, CRUD та списку (за табл. 5.8 методичних вказівок)

| Перевірочний сценарій у SmartDoc AI | Реалізована поведінка |
| --- | --- |
| Подати порожню форму (без шаблону, назви, замовника, реквізитів) | `handleSubmit` встановлює `attempted = true`, показує помилки біля всіх обов'язкових полів (`aria-invalid="true"`), фокусує перше некоректне поле, запис не створюється |
| Увести лише пробіли або закороткий текст у назву/реквізити | `trim()` виконується у `validateDocument`, пробіли не маскують відсутність змісту; для `title < 5` або `requisites < 10` виводяться повідомлення з межами |
| Обрати статус `Готово до перевірки` (`ready`) з реквізитами довжиною 10–19 символів | Спрацьовує міжпольна перевірка: виводиться помилка про вимогу щонайменше 20 символів; після доповнення реквізитів або перемикання на `Чернетка` помилка зникає |
| Створити коректний документ | `createDocument` додає запис із новим `doc-...` ID, показує `DocumentNotice` і відкриває `/drafts/:documentId` з новими даними |
| Відредагувати документ і зберегти | `updateDocument` зберігає початковий `id`, оновлює `updatedAt` і поля; нові значення відображаються у деталях, списку та при повторному відкритті редактора |
| Змінити поле й скасувати вихід або відновлення у діалозі | `isDirty` активує `window.confirm(...)`; при відміні в діалозі незбережена чернетка залишається в формі без зміни колекції |
| Обрати скасування під час видалення | `useDeleteDocument` повертає `{ ok: false, cancelled: true }`, колекція та кількість записів не змінюються |
| Підтвердити видалення зі списку, деталей або редактора | Запис вилучається за `doc.id`, відображається повідомлення в `DocumentNotice`; повторне відкриття `/drafts/:documentId` показує `NotFoundPage` |
| Поєднати пошук (`q`), фільтр статусу (`status`) та сортування (`sort`) | Усі параметри зберігаються в URL `/drafts`, застосовуються разом до поточної колекції без мутації вихідного масиву |
| Увести запит без збігів, потім скинути умови / видалити всі записи | Розрізняються два порожні випадки: `EmptyState` «За цими умовами нічого не знайдено.» з кнопкою «Показати всі документи» та «Документів ще немає.» з переходом до створення |
| Перезавантажити документ у браузері | Стан колекції повертається до початкових записів `src/data/documents.js`, що відповідає оголошеній локальній моделі Л 3.1 |

### Вирішені технічні моменти

1. **Збереження фокусу та доступність помилок:** у `DocumentDraftForm` додано `noValidate` для єдиних україномовних повідомлень, зв'язок `aria-describedby` (`${id}-hint` + `${id}-error`) та програмний фокус на першому невалідному полі при спробі подання.
2. **Узгодження видалення з редактора:** у `DraftEditPage` передбачено `handleDelete`, який після підтвердження видалення перенаправляє на `/drafts` із `{ replace: true }`, запобігаючи показу `NotFoundPage` для щойно видаленого документа.
3. **Запобігання мутації масиву при сортуванні:** у `useDocumentFilters` метод `.sort()` викликається над новим масивом `visibleDocuments`, який попередньо створено методом `.filter()`.

[СКРІНШОТ: Сторінка перегляду збереженого документа `/drafts/:documentId` з кнопками редагування, видалення та переходу до списку]

---

## 7. Оновлені матеріали та висновок про готовність до Л 3.2

### Оновлені матеріали курсової роботи

- [docs/component-architecture.md](../component-architecture.md) — задокументовано модель `DocumentRecord`, правила валідації, оновлену карту маршрутів (`/drafts`, `/drafts/new`, `/drafts/:documentId`, `/drafts/:documentId/edit`), контракти локальних CRUD-операцій, карту стану та контракти UI-компонентів (`FormField`, `AppButton`, `EmptyState`, `Section`).
- [README.md](../../README.md) — оновлено опис реалізованих маршрутів і можливостей після Л 3.1 та зафіксовано обмеження зберігання колекції в пам'яті поточного сеансу браузера.
- `src/` — додано та оновлено модулі валідації (`domain/documentValidation.js`), даних (`data/documents.js`), контексту/провайдера (`context/DocumentsContext.js`, `providers/DocumentsProvider.jsx`), хуків (`hooks/useDocuments.js`, `hooks/useDeleteDocument.js`, `hooks/useDocumentFilters.js`), компонентів (`components/documents/*`, `components/ui/FormField.jsx`) і маршрутних сторінок (`DocumentsPage.jsx`, `DocumentDetailsPage.jsx`, `DraftCreatePage.jsx`, `DraftEditPage.jsx`, `DocumentDraftPage.jsx`).

### Підготовлені контракти та готовність до Л 3.2

Застосунок **SmartDoc AI** повністю готовий до переходу до Лабораторної роботи 3.2 («Робота з даними, асинхронними запитами та інтеграція із сервісами»):
- Валідація та нормалізація винесені в чисту функцію `validateDocument` без прив'язки до React, що дозволить повторно використовувати її на межі сервісного шару.
- Операції `createDocument`, `updateDocument`, `deleteDocument` вже відокремлені від JSX-розмітки форми й повертають уніфікований формат `{ ok: true, record }` / `{ ok: false, errors | message }`, що мінімізує зміни в UI при переході на асинхронний сервісний контракт (`getAll`, `getById`, `create`, `update`, `delete`), стани завантаження/помилки та збереження в `localStorage` або через REST API у Л 3.2.
