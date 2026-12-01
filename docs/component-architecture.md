# Компонентна архітектура SmartDoc AI (Л 1.2)

## Ієрархія відображення компонентів

```text
App
  AppLayout
    a.skip-link (#main-content)
    SiteHeader
      MainNav
    main#main-content
      HomePage
        Section (id="about", опис застосунку)
        Section (id="catalog", каталог шаблонів)
          TemplateCatalogSummary
          TemplateList
            TemplateCard (для кожного шаблону з item.id)
              TemplateStatusBadge
            EmptyState (якщо список порожній)
      DocumentDraftPage
        Section (id="draft-preview", підготовка чернетки)
          TemplateStatusBadge (якщо передано шаблон)
          DocumentDraftPreview (якщо передано шаблон)
            FormField (для кожного поля)
            AppButton (кнопки форми)
          EmptyState (якщо шаблон відсутній)
    footer
```

`HomePage` та `DocumentDraftPage` передаються в `AppLayout` через `children`, тому оболонка не імпортує сторінки напряму та не залежить від предметної області.

## Контракти `props` ключових компонентів

| Компонент | Вхідні властивості (`props`) | Домовленість |
| --- | --- | --- |
| `AppLayout` | `title`, `links`, `children` | Створює спільну оболонку з посиланням пропуску, одним `<main>` і підвалом |
| `SiteHeader` | `title`, `links` | Відображає заголовок застосунку (`<h1>`) та передає посилання до `MainNav` |
| `MainNav` | `links` | Масив об'єктів `{ href, label }` без дублювання адрес |
| `Section` | `id`, `title`, `children` | `id` унікальний у документі; задає якір навігації та зв'язок `aria-labelledby` |
| `EmptyState` | `title`, `children` | Статичне пояснення відсутності даних без `role="alert"` |
| `AppButton` | `children`, `type`, `variant`, `disabled` | `type` за замовчуванням `'button'`; `variant`: `'primary'` або `'secondary'` |
| `FormField` | `id`, `label`, `hint`, `children` | Пов'язує `<label htmlFor={id}>` із вкладеним полем; за наявності `hint` очікує `aria-describedby={`${id}-hint`}` на полі |
| `TemplateCatalogSummary` | `total` | Числове значення кількості шаблонів у каталозі |
| `TemplateList` | `items` | Обов'язковий масив шаблонів; порожній масив допустимий і рендерить `EmptyState` |
| `TemplateCard` | `item` | Коректний об'єкт шаблону з полями `id`, `title`, `category`, `available`, `description` |
| `TemplateStatusBadge` | `available` | Логічне значення (`boolean`), без мутації переданих даних |
| `DocumentDraftPreview` | `idPrefix`, `templateTitle` | Унікальний префікс для `id` полів; макет форми без збереження стану та даних |
| `DocumentDraftPage` | `item` | Об'єкт шаблону або `undefined` (у разі відсутності показує `EmptyState`) |

## Обґрунтування архітектурних рішень

1. **Поділ за відповідальністю:**
   - **Компонування та навігація** (`layout/`, `navigation/`) відповідають лише за каркас сторінки та переходи по секціях і не знають про структуру шаблонів чи форми.
   - **Сторінки** (`pages/`) поєднують дані з `src/data/templates.js` (або переданий приклад шаблону) та предметні/UI-компоненти.
   - **Предметні компоненти** (`templates/`, `documents/`) інкапсулюють правила відображення шаблонів і структуру макета чернетки, не знаючи про джерело даних.
   - **Спільні UI-компоненти** (`ui/`) забезпечують повторювану структуру (`Section`, `FormField`, `AppButton`, `EmptyState`) без предметної логіки.

2. **Усунення дублювання та повторне використання:**
   - `TemplateStatusBadge` локалізує правило текстового й візуального подання статусу доступності шаблону та використовується повторно у двох місцях: у `TemplateCard` (каталог) та в `DocumentDraftPage` (підготовка чернетки).
   - `Section` усуває повторення `<section id=... aria-labelledby=...>` і заголовків секцій на обох сторінках.
   - `FormField` та `AppButton` уніфікують зв'язок підписів/підказок із полями та оформлення кнопок у `DocumentDraftPreview`, не поєднуючи форму з карткою каталогу лише через спільну рамку.

3. **Вибір власних стилів замість React Bootstrap:**
   - Використано власний `src/index.css` без підключення `react-bootstrap`/`bootstrap`, що дозволяє уникнути зайвих залежностей і конфліктів глобальних стилів, забезпечує гнучку сітку (`auto-fit` із `minmax(min(100%, 17rem), 1fr)`), чіткий `:focus-visible` і коректне перенесення елементів у вузькому вікні.
