# Звіт з лабораторної роботи 1.2

## 1. Загальні відомості

- **Номер лабораторної роботи:** 1.2
- **Тема:** Розроблення компонентної архітектури та повторно використовуваних компонентів
- **Мета роботи:** Розвинути початковий ReactJS застосунок із Л 1.1 у зрозумілу компонентну архітектуру: визначити відповідальності компонентів, передавання даних через `props` і поєднання інтерфейсу через композицію; навчитися створювати функціональні компоненти сторінок, компонування та повторно використовувані елементи без копіювання однакової розмітки й правил подання.
- **Індивідуальний застосунок:** **SmartDoc AI** — система безпечного інтелектуального документообігу та автозаповнення шаблонів документів.

---

## 2. Репозиторій та підсумковий коміт

- **Віддалений репозиторій (`origin`):** `https://github.com/MykolaSheketa/smartdoc-ai.git`
- **Гілка:** `main`
- **Підсумковий коміт Л 1.2:** `d561c17` (`d561c17 Refactor component architecture and add draft preview for Lab 1.2`)

---

## 3. Розвиток результату Л 1.1 та збережений початковий сценарій

У Л 1.1 застосунок складався з одного кореневого компонента `App`, сторінки `HomePage` та однієї картки `TemplateCard` у плоскому каталозі `src/components/`. У Л 1.2 цей самий проєкт рефакторизовано без зміни моделі даних у [src/data/templates.js](../../src/data/templates.js):

- Із [src/App.jsx](../../src/App.jsx) винесено спільну оболонку сторінки до [AppLayout](../../src/components/layout/AppLayout.jsx), шапку до [SiteHeader](../../src/components/layout/SiteHeader.jsx) та меню до [MainNav](../../src/components/navigation/MainNav.jsx).
- Із [src/pages/HomePage.jsx](../../src/pages/HomePage.jsx) винесено повторювану структуру секцій до [Section](../../src/components/ui/Section.jsx), лічильник до [TemplateCatalogSummary](../../src/components/templates/TemplateCatalogSummary.jsx), рендеринг списку та порожнього стану до [TemplateList](../../src/components/templates/TemplateList.jsx) і [EmptyState](../../src/components/ui/EmptyState.jsx).
- Правило відображення доступності шаблону винесено з картки до окремого предметного компонента [TemplateStatusBadge](../../src/components/templates/TemplateStatusBadge.jsx).
- Додано компонент вмісту наступної запланованої сторінки — [DocumentDraftPage](../../src/pages/DocumentDraftPage.jsx) із незбережуваним макетом форми [DocumentDraftPreview](../../src/components/documents/DocumentDraftPreview.jsx), побудованим на спільних UI-компонентах [FormField](../../src/components/ui/FormField.jsx) та [AppButton](../../src/components/ui/AppButton.jsx).

**Збережений початковий сценарій (перегляд каталогу шаблонів):**
1. Користувач відкриває **SmartDoc AI** та бачить вступну секцію `#about` із призначенням системи.
2. За навігацією переходить до секції `#catalog`, де відображається загальна кількість шаблонів (`Шаблонів у каталозі: 3`) та картки з `src/data/templates.js`: «Договір оренди квартири» (`tpl-001`, доступний), «Заява на відкриття ФОП» (`tpl-002`, доступний) і «Генеральна довіреність» (`tpl-003`, тимчасово недоступний). За порожнього масиву `TemplateList` показує `EmptyState`.
3. Нижче у секції `#draft-preview` відображається макет підготовки чернетки на прикладі `templates[0]` без імітації збереження чи надсилання даних.

[СКРІНШОТ: Оновлений інтерфейс SmartDoc AI із навігацією по секціях, каталогом шаблонів та макетом підготовки чернетки]

---

## 4. Ієрархія та контракти ключових компонентів

Повний архітектурний опис зафіксовано в [docs/component-architecture.md](../component-architecture.md).

### Компактне дерево відображення компонентів

```text
App
  AppLayout
    a.skip-link (#main-content)
    SiteHeader
      MainNav
    main#main-content
      HomePage
        Section (id="about")
        Section (id="catalog")
          TemplateCatalogSummary
          TemplateList
            TemplateCard (key={item.id})
              TemplateStatusBadge
            EmptyState (якщо items.length === 0)
      DocumentDraftPage
        Section (id="draft-preview")
          TemplateStatusBadge (якщо передано item)
          DocumentDraftPreview
            FormField (для кожного поля)
            AppButton (кнопки форми)
          EmptyState (якщо item відсутній)
    footer.site-footer
```

### Зведена таблиця контрактів `props`

| Компонент | Вхідні `props` | Домовленість |
| --- | --- | --- |
| `AppLayout` | `title`, `links`, `children` | Оболонка з посиланням пропуску, одним `<main>` і підвалом |
| `SiteHeader` | `title`, `links` | Відображає `<h1>` і передає `links` до `MainNav` |
| `MainNav` | `links` | Масив `{ href, label }` без дублювання адрес |
| `Section` | `id`, `title`, `children` | Унікальний `id`, якір навігації та `aria-labelledby` |
| `EmptyState` | `title`, `children` | Статичне пояснення відсутності даних без `role="alert"` |
| `AppButton` | `children`, `type`, `variant`, `disabled` | `type = 'button'` за замовчуванням; `variant`: `'primary'` або `'secondary'` |
| `FormField` | `id`, `label`, `hint`, `children` | Зв'язує `<label htmlFor={id}>` із полем; за наявності `hint` поле використовує `aria-describedby={`${id}-hint`}` |
| `TemplateCatalogSummary` | `total` | Числове значення кількості шаблонів у каталозі |
| `TemplateList` | `items` | Обов'язковий масив шаблонів; порожній масив рендерить `EmptyState` |
| `TemplateCard` | `item` | Коректний об'єкт шаблону (`id`, `title`, `category`, `available`, `description`) |
| `TemplateStatusBadge` | `available` | Логічне значення `boolean`, без мутації вхідного об'єкта |
| `DocumentDraftPreview` | `idPrefix`, `templateTitle` | Унікальний префікс для `id` полів; макет без збереження |
| `DocumentDraftPage` | `item` | Об'єкт шаблону або `undefined` (показує `EmptyState`) |

---

## 5. Характерні фрагменти коду

### 1. Передавання `props` (компонування верхнього рівня в [src/App.jsx](../../src/App.jsx#L12-L21))

```jsx
export default function App() {
    const exampleTemplate = templates[0];

    return (
        <AppLayout title="SmartDoc AI" links={navigationLinks}>
            <HomePage />
            <DocumentDraftPage item={exampleTemplate} />
        </AppLayout>
    );
}
```

`App` передає заголовок і масив посилань у `AppLayout`, фіксований шаблон у `DocumentDraftPage` через `item`, а самі сторінки вкладає через `children` без імпорту сторінок усередині оболонки.

### 2. Використання `children` (композиція секцій у [src/components/ui/Section.jsx](../../src/components/ui/Section.jsx#L1-L10))

```jsx
export default function Section({ id, title, children }) {
    const titleId = `${id}-title`;

    return (
        <section id={id} aria-labelledby={titleId}>
            <h2 id={titleId}>{title}</h2>
            {children}
        </section>
    );
}
```

Компонент `Section` інкапсулює семантичний тег `<section>`, якір для навігації (`id`) та доступний зв'язок `aria-labelledby`, а довільний вміст приймає через `children` на обох сторінках (`HomePage` і `DocumentDraftPage`).

### 3. Усунення дублювання ([src/components/templates/TemplateStatusBadge.jsx](../../src/components/templates/TemplateStatusBadge.jsx#L1-L6))

```jsx
export default function TemplateStatusBadge({ available }) {
    const label = available ? 'Доступно для заповнення' : 'Тимчасово недоступно';
    const className = available ? 'status available' : 'status';

    return <span className={className}>{label}</span>;
}
```

Правило перетворення булевої ознаки `available` на текстовий підпис і CSS-клас винесено в один компонент і повторно використано в двох різних місцях: у картці каталогу [TemplateCard](../../src/components/templates/TemplateCard.jsx#L10) та на сторінці підготовки чернетки [DocumentDraftPage](../../src/pages/DocumentDraftPage.jsx#L13).

---

## 6. Обґрунтування архітектурного поділу та вибору стилів

1. **Поділ на сторінки (`HomePage`, `DocumentDraftPage`):**
   - `HomePage` виступає контейнером для вступного блоку й каталогу: імпортує локальні дані `templates` і поєднує `Section`, `TemplateCatalogSummary` та `TemplateList`.
   - `DocumentDraftPage` інкапсулює сценарій наступної сторінки (підготовка чернетки для переданого `item` або пояснення його відсутності через `EmptyState`), готуючи ізольований блок для перенесення на окремий маршрут у Л 2.2.
2. **Розмежування предметних і спільних UI-компонентів:**
   - Предметні компоненти (`src/components/templates/`, `src/components/documents/`) знають структуру сутностей SmartDoc AI (`item.title`, `item.category`, `item.available`, реквізити чернетки), але не знають про джерело даних.
   - Спільні UI-компоненти (`Section`, `EmptyState`, `FormField`, `AppButton`) не містять предметної логіки й не змішують різні ролі (зокрема, картка каталогу і форма чернетки не об'єднані в один універсальний блок лише через схожу рамку).
3. **Вибір власних CSS-стилів замість React Bootstrap:**
   - Оформлення реалізовано у власному файлі [src/index.css](../../src/index.css) без встановлення `react-bootstrap` і `bootstrap`. Це дозволило уникнути зайвих залежностей і перевизначення глобальних стилів, зберегти компактну адаптивну сітку (`.template-grid` з `minmax(min(100%, 17rem), 1fr)`), явний контрастний контур `:focus-visible` та перенесення елементів на вузьких екранах.

---

## 7. Результати короткої перевірки, виявлені проблеми та виправлення

### Результати перевірки (за таблицею 2.5 методичних вказівок)

| Перевірка | Спостереження та результат у SmartDoc AI |
| --- | --- |
| Навігація за посиланнями (`#about`, `#catalog`, `#draft-preview`) | У `MainNav` використано реальні якірні посилання на `id` відповідних `Section`; початковий сценарій перегляду каталогу збережено |
| Перехід клавішею `Tab` і видимий фокус | У `AppLayout` додано `.skip-link` (`#main-content`, `tabIndex={-1}`), у `index.css` задано `outline: 3px solid #075a94` для `a`, `button`, `input`, `textarea` на `:focus-visible` |
| Зв'язок `label` із полем форми | У `FormField` використано `<label htmlFor={id}>`, а в `DocumentDraftPreview` кожне поле має унікальний `id` через `idPrefix` (`draft-preview-title`, `draft-preview-requisites`) та `aria-describedby` для підказки |
| Очищення макета форми без збереження | Кнопка `AppButton` із `type="reset"` скидає `textarea` з `defaultValue=""`; `onSubmit={(event) => event.preventDefault()}` запобігає перезавантаженню сторінки; кнопка збереження має `disabled` |
| Звуження вікна браузера | `.site-header`, `.nav-list` і `.form-actions` використовують `flex-wrap: wrap`, `.template-grid` — `auto-fit` із `minmax(min(100%, 17rem), 1fr)`, `.template-card` — `overflow-wrap: anywhere` |
| Консоль, лінтер і виробнича збірка | Стабільні ключі `key={item.id}` у `TemplateList` та `key={link.href}` у `MainNav`. `npm run lint` завершився з кодом `0`; `npm run build` (`vite v8.3.1`) успішно трансформував 31 модуль за 120 мс у `dist/` |

### Виявлені проблеми та виконані виправлення під час Л 1.2

1. **Плоска структура компонентів із Л 1.1:** попередній `src/components/TemplateCard.jsx` перенесено до предметної підпапки `src/components/templates/TemplateCard.jsx` із оновленням імпортів та винесенням логіки статусу в `TemplateStatusBadge.jsx`.
2. **Ризик конфлікту ідентифікаторів та блокування введення у макеті форми:** у `DocumentDraftPreview` використано проп `idPrefix` для формування унікальних `id` полів і підказок, а для редагованого `textarea` застосовано `defaultValue=""` замість фіксованого `value=""`, щоб браузер дозволяв введення тексту та коректно очищував його через `type="reset"`.

---

## 8. Оновлені матеріали курсової та точки розвитку для Л 2.1 і Л 2.2

### Оновлені матеріали курсової

- [docs/component-architecture.md](../component-architecture.md) — зафіксовано ієрархію компонентів, таблицю контрактів `props` та обґрунтування архітектурних рішень.
- [README.md](../../README.md) — оновлено опис поточного стану застосунку після Л 1.2, структуру реалізованих компонентів та посилання на архітектурну документацію.
- [docs/project-plan.md](../project-plan.md) — уточнено статус етапу Л 1.2 у плані розвитку проєкту.

### Підготовлені точки розвитку

- **Для Л 2.1 (керування станом, хуки, інтерактивна чернетка):**
  - В `App.jsx` фіксований `templates[0]` готовий до заміни на керований стан вибору шаблону (`selectedId`) або обмежений Context API із передаванням обробників вибору до `HomePage` / `TemplateList` / `TemplateCard`.
  - В `AppButton.jsx` контракт уже ізольований і готовий до розширення пропами `onClick` та `aria-pressed` / `aria-expanded` без зміни місць виклику.
  - В `HomePage.jsx` дані передаються зверху вниз у `TemplateList`, що дозволяє додати керовані фільтри та власний хук фільтрації.
  - В `DocumentDraftPage.jsx` і `DocumentDraftPreview.jsx` структура полів і `FormField` готові до переходу від некерованого `defaultValue` до керованого об'єкта чернетки, підсумку чернетки та синхронізації `document.title` через `useEffect`.
- **Для Л 2.2 (маршрутизація):**
  - `HomePage` і `DocumentDraftPage` уже відокремлені від `AppLayout`, тому перехід до `BrowserRouter` полягатиме у заміні `children` в `AppLayout` на `<Outlet />`, заміні якірних посилань у `MainNav` на `NavLink` і підключенні запланованих у `docs/project-plan.md` маршрутів (`/`, `/templates`, `/templates/:templateId`, `/editor/new`, `*`).
