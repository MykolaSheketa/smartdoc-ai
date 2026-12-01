# Звіт з лабораторної роботи 3.2

## 1. Загальні відомості

- **Номер лабораторної роботи:** 3.2
- **Тема:** Робота з даними, асинхронними запитами та інтеграція із сервісами
- **Мета роботи:** Відокремити доступ до даних від ReactJS-компонентів і перевести наявні операції створення, перегляду, редагування та видалення на асинхронний сервісний контракт; навчитися працювати з `async`, `await` і `fetch`, відображати стани асинхронних запитів (`loading`, `error` з повтором, `empty`, `success`), захищатися від застарілих відповідей і гонок запитів та узгоджувати інтерфейс із підтвердженими змінами джерела.
- **Індивідуальний застосунок:** **SmartDoc AI** — вебзастосунок інтелектуального документообігу та автозаповнення шаблонів документів («Договір оренди квартири», «Заява на відкриття ФОП», «Генеральна довіреність»).

---

## 2. Репозиторій та підсумковий коміт

- **Віддалений репозиторій (`origin`):** `https://github.com/MykolaSheketa/smartdoc-ai.git`
- **Гілка:** `main`
- **Останній зафіксований коміт (`git log -1 --oneline`):** `91f7c39 Add form validation and local CRUD for documents in Lab 3.1`
- **Стан робочого дерева Л 3.2:** зміни Л 3.2 реалізовано в робочій копії (`src/services/`, `src/providers/`, `src/components/`, `src/hooks/`, `src/pages/`, `.env.example`, `README.md`, `docs/component-architecture.md`) і підготовлено до фіксації комітом Л 3.2.

---

## 3. Архітектура сервісного шару та межі відповідальності

У Л 3.2 доступ до даних повністю винесено з компонентів інтерфейсу та провайдера в окремий сервісний шар `src/services/`. Провайдери `DocumentsProvider` і `TemplatesProvider` більше не зберігають початкові дані як джерело істини — вони утримують **отриманий знімок даних** для інтерфейсу та керують станами запитів. Детальну схему зафіксовано в [docs/component-architecture.md](../component-architecture.md#L39-L58).

```text
Сторінки та форми (DocumentsPage, DocumentDraftPage, DraftCreatePage, DraftEditPage, TemplateListPage)
  ↓
Провайдери та хуки (DocumentsProvider, TemplatesProvider, useDocuments, useTemplates, useDeleteDocument, useDocumentRecord)
  ↓
Єдина точка вибору джерела (src/services/documentsService.js, src/services/templatesService.js)
  ├── mockDocumentService.js (затримка 500 мс, одноразові відмови, ШІ-автозаповнення) → storage.js (localStorage)
  └── apiDocumentService.js (fetch, HTTP-статуси, AbortSignal) → зовнішній REST API (VITE_API_BASE_URL)
```

| Модуль | Відповідальність | Чого не повинен знати |
| --- | --- | --- |
| `DocumentDraftForm` / маршрутні сторінки | Поля форми, стани UI, підтвердження руйнівних дій, перехід після підтвердження | Ключі `localStorage`, URL API, HTTP-методи |
| `DocumentsProvider` / `TemplatesProvider` | Знімок колекції, стани `loading`/`success`/`error`/`isMutating`, захист від гонок | Внутрішній формат зберігання чи парсинг JSON |
| `documentsService` / `templatesService` | Єдина точка вибору реалізації (`mock` або `api` за `VITE_DATA_SOURCE`) | JSX, маршрутизація, стан форми |
| `documentContract.js` | Перевірка команд запису (`toDocumentInput`) і структури відповідей (`toDocument`, `toDocumentList`, `toAutofillResult`) | React-стан, навігація |
| `storage.js` | Версіоноване читання/запис у `localStorage`, безпечний парсинг JSON, чернетки форми | Бізнес-правила документів і затримки |
| `ServiceError.js` | Уніфікований клас помилки (`code`, `status`, `errors`) та безпечний текст `errorMessage(error)` | Внутрішня структура компонентів |

---

## 4. Контракт сервісу, `localStorage` та конфігурація джерела

### Контракт операцій (`documentsService` та `templatesService`)

Асинхронний контракт сутності `DocumentRecord` (та каталогу шаблонів у `templatesService`) зафіксовано в [docs/component-architecture.md](../component-architecture.md#L60-L72):

| Метод | Вхід | Успішний результат (`Promise`) | Відмова (`ServiceError`) |
| --- | --- | --- | --- |
| `getAll({ signal })` | `{ signal }` (`AbortSignal`) | Масив записів (зокрема `[]`) | `MOCK_FAILURE`, `NETWORK`, `HTTP`, `BAD_DATA` або `AbortError` |
| `getById(id, { signal })` | `id`, `{ signal }` | Один запис за `id` | `NOT_FOUND` або помилка мережі/даних |
| `create(input)` | Нормалізовані поля без `id` | Повний збережений запис із `id` та `updatedAt` | `VALIDATION` (`errors`), `MOCK_FAILURE`, `STORAGE_WRITE`, `HTTP` |
| `update(id, input)` | `id` та всі редаговані поля | Повний оновлений запис із незмінним `id` | `NOT_FOUND`, `VALIDATION`, `MOCK_FAILURE`, `STORAGE_WRITE` |
| `delete(id)` | `id` документа | `undefined` після підтвердження | `NOT_FOUND`, `MOCK_FAILURE`, `STORAGE_WRITE` |
| `autofillRequisites(payload, { signal })` | `{ templateId, title, counterparty, requisites }`, `{ signal }` | `{ title, counterparty, requisites, note }` | `VALIDATION` (не обрано шаблон), `MOCK_FAILURE`, `BAD_DATA` |
| `resetToDefaults({ signal })` | `{ signal }` | Початковий масив документів (і очищення чернеток) | `MOCK_FAILURE`, `STORAGE_WRITE` |

`DocumentsProvider` перетворює результат операцій запису на форму `{ ok: true, record }` або `{ ok: false, message, errors, code }`, завдяки чому форми не залежать від `fetch` чи `localStorage`. Усі помилки уніфікуються класом `ServiceError` ([src/services/ServiceError.js](../../src/services/ServiceError.js)), тому UI ніколи не показує сирий HTML чи технічний стек.

### Формат і ключі `localStorage`

Усі локальні дані зберігаються в `localStorage` поточного `origin` через [src/services/storage.js](../../src/services/storage.js) у єдиному версіонованому JSON-конверті `{ "version": 1, "data": ... }`:

| Ключ | Версія | Призначення | Поведінка при відсутності / пошкодженні |
| --- | --- | --- | --- |
| `smartdoc.documents.v1` | `1` | Збережена колекція документів (CRUD) | За відсутності ключа або пошкодження JSON/схеми відновлюється з `src/data/documents.js`; збережений порожній масив `[]` зберігається і не перезаписується початковими записами |
| `smartdoc.templates.v1` | `1` | Каталог шаблонів документів | За відсутності або пошкодження відновлюється з `src/data/templates.js` |
| `smartdoc.drafts.v1` | `1` | Мапа незбережених чернеток форми за `draftKey` (`new-...`, `edit-...`) | За пошкодження повертається `{}`; запис чернетки видаляється після успішного збереження, скидання або скасування |

На сторінці `/drafts` кнопка **«Скинути до початкових даних»** (після підтвердження `window.confirm`) викликає `resetDocuments()`, що повертає `smartdoc.documents.v1` до початкових записів та очищує `smartdoc.drafts.v1`.

### Змінні середовища та режими джерела

Шаблон конфігурації без секретів збережено в [.env.example](../../.env.example):
```env
VITE_DATA_SOURCE=mock
VITE_API_BASE_URL=
```
Вибір реалізації виконується в одному місці — [src/services/documentsService.js](../../src/services/documentsService.js):
- **Режим `mock` (основний перевірений режим):** `mockDocumentService.js` із штучною затримкою (`500 мс`), підтримкою `AbortSignal`, одноразовими керованими відмовами (`failNextMockDocumentRequest`) та збереженням у `localStorage`.
- **Режим `api` (підготовлений адаптер):** `createApiDocumentService` ([src/services/apiDocumentService.js](../../src/services/apiDocumentService.js)) реалізує контракт через `fetch` (`GET`, `POST`, `PUT`, `DELETE`), перевіряє `response.ok`, не читає тіло для `204 No Content`, обробляє `AbortError` та перевіряє відповіді через `documentContract.js`. Оскільки сумісного бекенду в проєкті немає, **адаптер підготовлено за контрактом, але фактичне підключення до зовнішнього REST API не виконувалося**.

---

## 5. Реалізація станів асинхронних операцій та захист від гонок запитів

### Стани асинхронних операцій в UI

1. **`loading`:** Компоненти-обмежувачі `DocumentsGate` ([src/components/documents/DocumentsGate.jsx](../../src/components/documents/DocumentsGate.jsx)) та `TemplatesGate` ([src/components/templates/TemplatesGate.jsx](../../src/components/templates/TemplatesGate.jsx)) показують текстовий індикатор (`role="status"`, `aria-busy="true"`), приховуючи таблицю, форми та сторінки деталей до завершення першого читання. Завдяки цьому сторінки `/drafts/:documentId` і `/drafts/:documentId/edit` не показують передчасно `NotFoundPage`.
2. **`error` + `retry`:** При відмові читання `DocumentsGate` / `TemplatesGate` виводять зрозуміле повідомлення (`role="alert"`) та кнопку **«Спробувати ще раз»** (`reload()`), не підміняючи помилку порожнім списком. При відмові збереження чи ШІ-автозаповнення в `DocumentDraftPage` введені поля чернетки зберігаються, показується `role="alert"`, а для автозаповнення доступна кнопка **«Повторити автозаповнення»**.
3. **`empty` vs відсутність збігів:** На `/drafts` ([src/pages/DocumentsPage.jsx](../../src/pages/DocumentsPage.jsx)) перевірка виконується лише після успішного завантаження: `documents.length === 0` показує `EmptyState` «Документів ще немає.» з переходом до створення, а `filters.visibleDocuments.length === 0` — «За цими умовами нічого не знайдено.» з кнопкою скидання фільтрів.
4. **`success` і стан запису:** Під час `isSubmitting` або `isAutofilling` форма блокується через `<fieldset disabled={isBusy}>` і `aria-busy={isBusy}`, а кнопки таблиці/деталей блокуються через `disabled={isMutating}`. Навігація після створення/редагування/видалення виконується лише після підтвердження операції (`await`).

[СКРІНШОТ: Стан завантаження та стан помилки з кнопкою «Спробувати ще раз» у розділі /drafts]

[СКРІНШОТ: Успішно збережений документ після асинхронного створення з повідомленням DocumentNotice та збереженням у localStorage]

### Захист від гонок запитів і застарілих відповідей

- **Захист читання колекції (`DocumentsProvider`):** кожен запуск `load()` створює новий `AbortController` (скасовуючи попередній через `activeRead.current?.abort()`) і збільшує лічильник `readVersion.current`. Відповідь ігнорується, якщо `controller.signal.aborted || version !== readVersion.current`.
- **Послідовність мутацій:** `mutationLock.current` (ref) негайно блокує повторний виклик `mutate()` до наступного рендеру (на додачу до `isMutating` в UI), скасовує активне фонове читання і забороняє `reload()` під час активного запису.
- **Захист форми (`DocumentDraftPage`):** `submitting.current` блокує повторне подання форми до завершення `onSave`; `alive.current` запобігає оновленню локального стану після розмонтування; `autofillController` та `autofillVersion` захищають ШІ-автозаповнення від застарілих відповідей.
- **Захист навігації (`DraftEditPage`, `DocumentDetailsPage`):** `pageAlive.current` та `activeId.current === doc.id` гарантують, що відповідь від старого запису не виконає `navigate(...)` після виходу зі сторінки чи переходу на інший `documentId`.
- **Окреме читання за ідентифікатором (`useDocumentRecord`):** хук [src/hooks/useDocumentRecord.js](../../src/hooks/useDocumentRecord.js) поєднує `AbortController`, локальний прапорець `ignore` у cleanup ефекту та порівняння `state.id === id && state.attempt === attempt`, миттєво приховуючи попередній запис при швидкій зміні параметра маршруту.

---

## 6. Короткі характерні фрагменти коду

### 1. Єдиний перемикач джерела даних (`src/services/documentsService.js`)

```js
const source = import.meta.env.VITE_DATA_SOURCE ?? 'mock';

function selectService() {
    if (source === 'mock') return mockDocumentService;
    if (source === 'api') {
        return createApiDocumentService(import.meta.env.VITE_API_BASE_URL);
    }
    throw new Error(`Unsupported data source: ${source}`);
}

export const documentsService = selectService();
```

### 2. Версіоноване читання `localStorage` із захистом від пошкодження (`src/services/storage.js`)

```js
export function readVersionedStorage(key, expectedVersion) {
    if (!STORAGE_AVAILABLE) {
        return { status: 'missing', data: null };
    }

    try {
        const raw = window.localStorage.getItem(key);
        if (raw === null) {
            return { status: 'missing', data: null };
        }

        const parsed = JSON.parse(raw);
        if (
            parsed === null ||
            typeof parsed !== 'object' ||
            parsed.version !== expectedVersion ||
            !('data' in parsed)
        ) {
            return { status: 'corrupted', data: null };
        }

        return { status: 'ok', data: parsed.data };
    } catch {
        return { status: 'corrupted', data: null };
    }
}
```

### 3. Завантаження, помилка з повтором та захист від застарілої відповіді (`src/providers/DocumentsProvider.jsx` та `src/components/documents/DocumentsGate.jsx`)

```jsx
// src/providers/DocumentsProvider.jsx
useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    activeRead.current = controller;
    const version = ++readVersion.current;

    async function load() {
        try {
            const records = await documentsService.getAll({ signal: controller.signal });
            if (controller.signal.aborted || version !== readVersion.current) return;
            setDocuments(records);
            setStatus('success');
        } catch (cause) {
            if (controller.signal.aborted || version !== readVersion.current) return;
            setError(errorMessage(cause));
            setStatus('error');
        }
    }

    void load();
    return () => {
        mounted.current = false;
        controller.abort();
        readVersion.current += 1;
    };
}, [attempt]);
```

```jsx
// src/components/documents/DocumentsGate.jsx
if (status === 'error') {
    return (
        <section className="async-state-box" aria-label="Помилка завантаження">
            <p role="alert" className="field-error">{error}</p>
            <div className="form-actions">
                <AppButton onClick={() => void reload()}>Спробувати ще раз</AppButton>
            </div>
        </section>
    );
}
```

### 4. Асинхронний обробник подання форми без втрати введення (`src/pages/DocumentDraftPage.jsx`)

```jsx
async function handleSubmit(event) {
    event.preventDefault();
    if (submitting.current || isAutofilling) return;
    // ... валідація та фокус на першому некоректному полі

    submitting.current = true;
    setIsSubmitting(true);

    try {
        const result = await onSave(validation.value);
        if (result.ok) {
            clearDraftFromStorage(draftKey);
        } else if (alive.current) {
            setOperationError(
                result.errors
                    ? Object.values(result.errors).join(' ')
                    : result.message || 'Не вдалося зберегти документ.',
            );
        }
    } catch {
        if (alive.current) setOperationError('Не вдалося завершити збереження.');
    } finally {
        submitting.current = false;
        if (alive.current) setIsSubmitting(false);
    }
}
```

---

## 7. Синхронізація списку й деталей та межі рішення

- **Обраний спосіб синхронізації:** `DocumentsProvider` зберігає спільний підтверджений знімок колекції `documents` над `<Outlet />`. Операції `create`, `update`, `delete` і `resetToDefaults` оновлюють знімок лише після успішного завершення сервісного виклику поверненим записом (`record`), а кнопка **«Оновити дані»** на `/drafts` повторно викликає `reload()`.
- **Межі поточної синхронізації:** зміни з іншої вкладки браузера або іншого клієнта не надходять автоматично (потрібне явне повторне читання); просте оновлення застосовує останню команду без версіонування записів чи ключа ідемпотентності на сервері; дані `localStorage` прив'язані до поточного `origin` (різні порти `dev` і `preview` мають окремі сховища).

---

## 8. Результати перевірки та виявлені особливості

### Автоматизована перевірка коду та збірки

У робочому каталозі виконано перевірку лінтера та виробничої збірки:
- `npm run lint` (`eslint .`) — завершився з кодом `0`, без помилок і попереджень (включно з правилами React Hooks).
- `npm run build` (`vite build`) — завершився з кодом `0` за `162ms` (`77 modules transformed`, зібрано `dist/index.html`, CSS `6.53 kB`, JS `312.00 kB`).

### Контрольні сценарії (за таблицею перевірки Л 3.2)

| Сценарій | Очікувана поведінка в SmartDoc AI | Статус / примітка |
| --- | --- | --- |
| Відкрити `/drafts` із затримкою `500 мс` | `DocumentsGate` показує «Завантаження документів…», немає передчасного `EmptyState` | Реалізовано та узгоджено |
| Імітувати відмову `getAll` (DEV-кнопка) і натиснути «Спробувати ще раз» | Показується `role="alert"` із повідомленням та кнопка повтору; після повтору дані завантажуються | Реалізовано (`failNextMockDocumentRequest('getAll')`) |
| Швидко двічі подати форму створення/редагування | `submitting` ref та `<fieldset disabled={isBusy}>` пропускають одну команду; перехід після `await` | Реалізовано |
| Відмова у `create`/`update` або ШІ-автозаповненні | Введені поля чернетки залишаються, перехід не виконується, виводиться `role="alert"` | Реалізовано |
| Видалити всі документи та перезавантажити сторінку (`F5`) | Зберігається порожній масив `[]` у `smartdoc.documents.v1`, початкові записи не відновлюються до явного скидання | Реалізовано в `mockDocumentService.js` |
| Підключити `VITE_DATA_SOURCE=api` до реального REST API | Адаптер `apiDocumentService.js` підготовлено за контрактом | **Не виконано** (обрано автономний `mock`-варіант без власного бекенду) |

**Виправлення на етапі інтеграції Л 3.2:** під час переходу на асинхронне читання виявлено ризик передчасного показу `NotFoundPage` на маршрутах `/drafts/:documentId` та `/drafts/:documentId/edit`, поки `documents` ще завантажуються. Проблему усунуто обгортанням `<Outlet />` у `DocumentsLayout` (та маршруту `/editor/new`) компонентами `TemplatesGate` і `DocumentsGate`, які блокують рендер дочірніх сторінок до переходу статусу в `'success'`.

---

## 9. Оновлені артефакти та готовність до Л 4.1

- **Оновлені артефакти курсової роботи:**
  - сервісний шар у `src/services/` (`storage.js`, `ServiceError.js`, `documentContract.js`, `documentsService.js`, `mockDocumentService.js`, `apiDocumentService.js`, `templatesService.js`);
  - асинхронні провайдери, обмежувачі станів та хуки (`DocumentsProvider.jsx`, `TemplatesProvider.jsx`, `DocumentsGate.jsx`, `TemplatesGate.jsx`, `useDocumentRecord.js`, `useDeleteDocument.js`);
  - оновлені сторінки й форми (`DocumentDraftPage.jsx`, `DocumentDraftForm.jsx`, `DocumentsPage.jsx`, `DraftCreatePage.jsx`, `DraftEditPage.jsx`, `DocumentDetailsPage.jsx`);
  - конфігурація `.env.example`, документація [README.md](../../README.md) та [docs/component-architecture.md](../component-architecture.md).
- **Висновок про готовність до Л 4.1:** застосунок **SmartDoc AI** повністю готовий до фінальної лабораторної роботи 4.1 — усі користувацькі сценарії працюють через єдиний асинхронний контракт без прив'язки UI до `localStorage` чи `fetch`, лінтер і виробнича збірка проходять успішно, а сервісна межа дозволяє легко підміняти `documentsService` і `templatesService` для модульного, компонентного та інтеграційного тестування (Vitest + React Testing Library) у Л 4.1.
