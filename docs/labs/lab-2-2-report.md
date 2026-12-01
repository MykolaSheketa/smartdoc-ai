# Звіт з лабораторної роботи 2.2

## 1. Загальні відомості

- **Номер лабораторної роботи:** 2.2
- **Тема:** Побудова структури сторінок, маршрутизація та навігація вебзастосунку
- **Мета роботи:** Перетворити наявний ReactJS інтерфейс із Л 2.1 на багатосторінковий клієнтський застосунок із відтворюваними URL-адресами на базі React Router (`react-router-dom`); навчитися налаштовувати статичні, параметризовані й вкладені маршрути, маршрут спільного компонування з `<Outlet />`, навігаційні посилання (`Link`, `NavLink`), параметри шляху (`useParams`) та пошуку (`useSearchParams`), програмні переходи (`useNavigate`), а також коректно обробляти невідомі адреси (`*`) та відсутні записи.
- **Індивідуальний застосунок:** **SmartDoc AI** — система безпечного інтелектуального документообігу та автозаповнення шаблонів документів.

---

## 2. Репозиторій та підсумковий коміт

- **Віддалений репозиторій (`origin`):** `https://github.com/MykolaSheketa/smartdoc-ai.git`
- **Гілка:** `main`
- **Підсумковий коміт Л 2.2:** `8be3e62` (`8be3e62 Add React Router navigation, URL search params and 404 page for Lab 2.2`)

---

## 3. Карта сторінок і маршрутів

Оновлену карту сторінок та функціональних вимог зафіксовано в [docs/project-plan.md](../project-plan.md).

| Маршрут | Сторінка / Контейнер | Параметри URL | Джерело даних | Поведінка при відсутності / помилці |
| --- | --- | --- | --- | --- |
| `/` | `HomePage` | — | Статичний опис призначення SmartDoc AI та безпечної локальної обробки даних | — |
| `/templates` | `CatalogContainer` → `TemplateListPage` | Query: `q`, `onlyAvailable=1` (`useSearchParams`) | `templates` ([src/data/templates.js](../../src/data/templates.js)) + `useTemplateFilters` | Порожній каталог або `EmptyState` («За цими фільтрами нічого не знайдено.») |
| `/templates/:templateId` | `TemplateDetailsPage` | Path: `:templateId` (`useParams`) | Пошук у `templates` за `entry.id === templateId` | `NotFoundPage` («Шаблон не знайдено») з посиланнями на `/` та `/templates` |
| `/editor/new` | `DraftCreatePage` → `DocumentDraftPage` | Query: `?templateId=...` (або `location.state?.templateId`) | Пошук у `templates` за `templateId` | Без `templateId`: `EmptyState` з посиланням на `/templates` (і «Використати останній вибір» за наявності `selectedId`). Невідомий `templateId`: `NotFoundPage` |
| `*` | `NotFoundPage` | Будь-який невідомий шлях | — | Повідомлення 404 і посилання на `/` та `/templates` |

[СКРІНШОТ: Головна сторінка SmartDoc AI за адресою `/` з активним пунктом меню «Головна» та переходами до каталогу й чернетки]

---

## 4. Маршрутне компонування та навігаційні засоби

Детальну ієрархію відображення, карту стану та контракти компонентів наведено в [docs/component-architecture.md](../component-architecture.md).

### Структура маршрутного компонування

```text
BrowserRouter (src/main.jsx)
  App (Routes)
    Route (AppLayout, без path)
      SiteHeader (Link to="/", MainNav з NavLink)
      main#main-content
        TemplateSelectionProvider
          Outlet
            ├── /                       -> HomePage
            ├── /templates              -> CatalogContainer -> TemplateListPage
            ├── /templates/:templateId  -> TemplateDetailsPage
            ├── /editor/new             -> DraftCreatePage -> DocumentDraftPage
            └── *                       -> NotFoundPage
      footer
```

- **Спільна оболонка та повторне використання:** `AppLayout` ([src/components/layout/AppLayout.jsx](../../src/components/layout/AppLayout.jsx)) створює спільні `SiteHeader`, `<main id="main-content">` і `footer`, а дочірні сторінки рендерить через `<Outlet />`. З Л 1.2–2.1 без зміни контрактів повторно використано `Section`, `EmptyState`, `AppButton`, `FormField`, `TemplateStatusBadge`, `TemplateList`, `TemplateFilters`, `TemplateCatalogSummary`, `DocumentDraftForm` і `DocumentDraftSummary`.
- **Єдиний власник заголовка:** `PageHeading` ([src/components/ui/PageHeading.jsx](../../src/components/ui/PageHeading.jsx)) формує `<h1>{title}</h1>` для кожної сторінки та синхронізує `document.title` (`${title} | SmartDoc AI`) через `useEffect` з очищенням. У `SiteHeader` заголовок застосунку замінено на `<Link className="site-title" to="/">`.

### Використання засобів React Router (`react-router-dom` `^7.18.7`)

- **`NavLink` (`MainNav`):** використовується в основному меню навігації (`/`, `/templates`, `/editor/new`) для візуального виділення активного розділу класом `nav-link active` та автоматичного атрибута `aria-current="page"`. Для `/` передано `end: true`, щоб головна не підсвічувалась на інших маршрутах; для `/templates` параметр `end` опущено, щоб пункт меню залишався активним і на сторінці деталей `/templates/:templateId`.
- **`useParams` (`TemplateDetailsPage`):** зчитує динамічний сегмент `:templateId` із URL `/templates/:templateId` і знаходить відповідний шаблон у повному масиві `items`. Завдяки цьому сторінка деталей відкривається безпосередньо за прямим посиланням або в новій вкладці, не покладаючись на попередній клік у каталозі.
- **`useSearchParams` (`useTemplateFilters`, `DraftCreatePage`):**
  - у `useTemplateFilters` параметри `q` та `onlyAvailable=1` зберігаються безпосередньо в рядку запиту URL `/templates`, без дублювання в локальному `useState`; для введення тексту застосовано `{ replace: true }`, щоб кожен символ пошуку не засмічував історію браузера, тоді як перемикання прапорця та скидання фільтрів створюють окремі записи історії;
  - у `DraftCreatePage` `useSearchParams()` читає `?templateId=...` (з резервним fallback на `location.state?.templateId`), що визначає, для якого шаблону відкрити `DocumentDraftPage`.
- **`useNavigate` (`TemplateDetailsPage`, `DraftCreatePage`):** застосовується для програмного переходу лише після явної дії над станом:
  - у `TemplateDetailsPage` після `selectTemplate(item.id)` виконується `navigate('/editor/new?templateId=...')`;
  - у `DraftCreatePage` у `handleCancel()` після `clearSelection()` виконується `navigate('/templates', { replace: true })`.

[СКРІНШОТ: Каталог шаблонів `/templates?q=ФОП&onlyAvailable=1` із заповненими фільтрами та сформованим посиланням на чернетку]

---

## 5. Характерні фрагменти коду

### 1. Конфігурація маршрутів (`src/App.jsx`)

У [src/App.jsx](../../src/App.jsx#L10-L30) описано дерево маршрутів із маршрутом спільного компонування `AppLayout` без `path`, групою `/templates`, маршрутом `/editor/new` та обробником невідомих адрес `*`:

```jsx
export default function App() {
    return (
        <Routes>
            <Route element={<AppLayout items={templates} />}>
                <Route index element={<HomePage />} />
                <Route path="templates">
                    <Route index element={<CatalogContainer items={templates} />} />
                    <Route
                        path=":templateId"
                        element={<TemplateDetailsPage items={templates} />}
                    />
                </Route>
                <Route
                    path="editor/new"
                    element={<DraftCreatePage items={templates} />}
                />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
```

### 2. Активна навігація через `NavLink` (`src/components/navigation/MainNav.jsx`)

У [src/components/navigation/MainNav.jsx](../../src/components/navigation/MainNav.jsx#L3-L23) пункти меню використовують `NavLink` із функцією `className` та параметром `end`:

```jsx
<NavLink
    to={link.to}
    end={link.end}
    className={({ isActive }) =>
        isActive ? 'nav-link active' : 'nav-link'
    }
>
    {link.label}
</NavLink>
```

### 3. Читання параметра маршруту `useParams` та перехід після дії `useNavigate` (`src/pages/TemplateDetailsPage.jsx`)

У [src/pages/TemplateDetailsPage.jsx](../../src/pages/TemplateDetailsPage.jsx#L8-L27) сторінка знаходить запис за `:templateId`, повертає `NotFoundPage` за його відсутності, а кнопка «Обрати й підготувати чернетку» спочатку оновлює спільний вибір і переходить на `/editor/new?templateId=...`:

```jsx
const { templateId } = useParams();
const navigate = useNavigate();
const { selectTemplate } = useTemplateSelection();
const item = items.find((entry) => entry.id === templateId);

if (!item) {
    return (
        <NotFoundPage
            title="Шаблон не знайдено"
            message="У локальному каталозі немає шаблону з таким ідентифікатором."
        />
    );
}

function handlePrepareDraft() {
    selectTemplate(item.id);
    const search = new URLSearchParams({ templateId: item.id });
    navigate(`/editor/new?${search}`);
}
```

### 4. Фільтри каталогу в URL через `useSearchParams` (`src/hooks/useTemplateFilters.js`)

У [src/hooks/useTemplateFilters.js](../../src/hooks/useTemplateFilters.js#L3-L34) значення фільтрів читаються безпосередньо з `searchParams`, а оновлення пошукового запиту використовує `{ replace: true }`:

```js
const [searchParams, setSearchParams] = useSearchParams();
const query = searchParams.get('q') ?? '';
const availableOnly = searchParams.get('onlyAvailable') === '1';

function setQuery(value) {
    const next = new URLSearchParams(searchParams);
    if (value === '') {
        next.delete('q');
    } else {
        next.set('q', value);
    }
    setSearchParams(next, { replace: true });
}
```

### 5. Розбір `?templateId=` та вихід із чернетки (`src/pages/DraftCreatePage.jsx`)

У [src/pages/DraftCreatePage.jsx](../../src/pages/DraftCreatePage.jsx#L8-L62) `DocumentDraftPage` монтується з ключем `key={`new-${item.id}`}`, а скасування очищує контекст вибору й замінює запис історії переходом на `/templates`:

```jsx
const templateId = searchParams.get('templateId') ?? location.state?.templateId ?? null;
// ... перевірка відсутнього параметра або невідомого templateId
function handleCancel() {
    clearSelection();
    navigate('/templates', { replace: true });
}

return (
    <DocumentDraftPage
        key={`new-${item.id}`}
        title="Підготовка чернетки документа"
        item={item}
        onCancel={handleCancel}
        cancelLabel="Скасувати чернетку й очистити вибір"
    />
);
```

---

## 6. Джерела стану та поведінка при переходах, оновленні й прямих посиланнях

| Дані / Стан | Джерело зберігання | Перехід між маршрутами | Перезавантаження / Пряме посилання |
| --- | --- | --- | --- |
| Відкрита сторінка та `:templateId` | Шлях URL (`BrowserRouter`, `Routes`) | Змінюються без перезавантаження HTML-документа | Відновлюються з адреси; dev/preview-сервер Vite повертає `index.html` |
| Фільтри каталогу (`q`, `onlyAvailable`) | Query parameters (`useSearchParams`) | Зберігаються в історії браузера (кнопка «Назад» повертає відфільтрований каталог); клік на пункт меню `/templates` відкриває каталог без параметрів | Повністю відновлюються з URL (наприклад, `/templates?q=ФОП&onlyAvailable=1`) |
| Предмет нової чернетки (`templateId`) | Query parameter `?templateId=...` | Передається у посиланнях з каталогу та `TemplateDetailsPage` | Визначається з адреси навіть без попереднього вибору в контексті |
| Останній явний вибір (`selectedId`) | `TemplateSelectionProvider` (Context API над `<Outlet />`) | Переживає переходи між маршрутами, бо `AppLayout` не демонтується | Скидається у `null` при повному перезавантаженні документа |
| Розгорнутість опису картки (`detailsOpen`) | Локальний `useState` у `TemplateCard` | Скидається при демонтуванні картки (перехід або фільтрація) | Скидається у `false` |
| Введений текст чернетки (`draft`) | Локальний `useState` у `DocumentDraftPage` | Скидається при виході з `/editor/new` або зміні `key={`new-${item.id}`}` | Скидається до порожнього стану (явне попередження відображається в `DocumentDraftForm`) |

---

## 7. Результати перевірки та виправлені моменти

### Перевірка збірки та лінтера (фактично виконано в робочому каталозі)

- **`npm run lint` (`eslint .`):** завершився з кодом `0`, без помилок і попереджень щодо правил React Hooks чи маршрутизації.
- **`npm run build` (`vite build`, `vite v8.3.1`):** успішно зібрав **51 модуль** за **142 мс** у каталог `dist/` (`dist/index.html` — 0.46 kB, `dist/assets/index-BBP6FYlX.css` — 4.31 kB, `dist/assets/index-FqKpjfI3.js` — 275.34 kB).

### Перевірка маршрутів, переходів, оновлення сторінки та 404

Нижче зведено контрольні сценарії маршрутизації SmartDoc AI (відповідно до структури табл. 4.7 методичних вказівок), підтверджені конфігурацією маршрутів у `src/App.jsx`, компонентах сторінок і налаштуванням `BrowserRouter`:

| Перевірочний сценарій у SmartDoc AI | Реалізована поведінка |
| --- | --- |
| Перехід через `MainNav` (`/`, `/templates`, `/editor/new`) | Адреса й вміст оновлюються клієнтськи без перезавантаження документа; активний `NavLink` отримує `aria-current="page"` та клас `active` |
| Пряме відкриття `/templates?q=ФОП&onlyAvailable=1` або оновлення сторінки | `useTemplateFilters` зчитує `q` і `onlyAvailable=1` з `useSearchParams()`, синхронно відновлюючи поле пошуку, прапорець і відфільтрований список (`tpl-002`) |
| Перехід із відфільтрованого каталогу на `/templates/tpl-001` та повернення кнопкою «Назад» | Історія браузера повертає URL `/templates` із попередніми query-параметрами; кнопка «До каталогу без фільтрів» веде на чистий `/templates` |
| Пряме відкриття `/templates/tpl-001` у новій вкладці | `TemplateDetailsPage` читає `templateId` через `useParams()`, знаходить запис у `templates` і відображає деталі без залежності від `TemplateSelectionProvider` |
| Натискання «Обрати й підготувати чернетку» на `/templates/tpl-001` | Оновлює `selectedId` і через `useNavigate()` відкриває `/editor/new?templateId=tpl-001`; перезавантаження зберігає `templateId` з URL, а поля чернетки порожні |
| Відкриття `/editor/new` без `?templateId` | Показує `PageHeading` («Підготовка чернетки документа») та `EmptyState` з посиланням на `/templates` (і додатковим посиланням «Використати останній вибір», якщо `selectedId` заданий у сеансі) |
| Відкриття `/unknown`, `/templates/missing`, `/editor/new?templateId=missing` | У кожному випадку рендериться `NotFoundPage` без мовчазного редиректу й без падіння інтерфейсу; для невідомого шляху спрацьовує маршрут `*`, для відсутніх ID — перевірка всередині сторінки |
| Оновлення вкладеної адреси у Vite dev/preview (`npm run preview`) | SPA-режим Vite повертає `index.html`, після чого `BrowserRouter` відображає відповідний маршрут; для майбутнього статичного хостингу вимогу SPA fallback зафіксовано в `README.md` |

[СКРІНШОТ: Сторінка деталей шаблону `/templates/tpl-001` та сторінка 404 `/unknown` із навігацією для повернення]

### Вирішені технічні моменти під час інтеграції Л 2.2

1. **Усунення дублювання фільтрів між `useState` та URL:** у Л 2.1 `useTemplateFilters` зберігав `query` і `availableOnly` у `useState`; у Л 2.2 їх перенесено виключно в `useSearchParams()`, що гарантує відновлення каталогу при оновленні сторінки та роботі кнопки «Назад» без зайвого `useEffect`.
2. **Виділення єдиного власника `document.title` та `<h1>`:** замість керування заголовком вкладки лише в `DocumentDraftPage` (Л 2.1) створено спільний `PageHeading`, а назву в `SiteHeader` перетворено на `<Link to="/">`.
3. **Заміна старого `DocumentDraftContainer`:** контейнер, який у Л 2.1 жорстко брав шаблон лише з контексту, замінено маршрутною сторінкою `DraftCreatePage`, що працює і через URL `?templateId=...`, і з підказкою останнього вибору.

---

## 8. Оновлені матеріали та готовність до Л 3.1

### Оновлені матеріали курсової роботи

- [docs/project-plan.md](../project-plan.md) — оновлено план сторінок і маршрутів (`/`, `/templates`, `/templates/:templateId`, `/editor/new`, `*`) та статус етапу Л 2.2.
- [docs/component-architecture.md](../component-architecture.md) — додано дерево маршрутного компонування, таблицю карти маршрутів і параметрів URL, опис відповідальності сторінок, оновлену карту стану та контракти нових компонентів (`PageHeading`, `TemplateListPage`, `TemplateDetailsPage`, `DraftCreatePage`, `NotFoundPage`).
- [README.md](../../README.md) — зафіксовано версію `react-router-dom` (`^7.18.7`), перелік реалізованих маршрутів, поточні обмеження локального сеансу та вимогу SPA fallback для майбутнього хостингу.
- [package.json](../../package.json) та `package-lock.json` — зафіксовано залежність `react-router-dom`.

### Висновок про готовність до Л 3.1

Застосунок **SmartDoc AI** повністю готовий до переходу до Лабораторної роботи 3.1 («Розроблення форм, валідації та операцій опрацювання даних»):
- Маршрутна основа (`BrowserRouter`, `AppLayout` з `<Outlet />`, `/templates`, `/templates/:templateId`, `/editor/new`, `*`) стабільно працює, а `npm run lint` і `npm run build` виконуються без помилок.
- Спільний редактор `DocumentDraftPage` і керована форма `DocumentDraftForm` уже відокремлені від маршрутної обгортки `DraftCreatePage` та готові до розширення правилами валідації полів, відображенням помилок у `FormField`, збереженням у локальну колекцію документів і додаванням маршрутів перегляду/редагування збережених документів у наступній роботі.
