import Section from '../components/ui/Section.jsx';
import TemplateCatalogSummary from '../components/templates/TemplateCatalogSummary.jsx';
import TemplateFilters from '../components/templates/TemplateFilters.jsx';
import TemplateList from '../components/templates/TemplateList.jsx';
import useTemplateFilters from '../hooks/useTemplateFilters.js';

export default function HomePage({ items, selectedId, onSelect }) {
    const {
        query,
        setQuery,
        availableOnly,
        setAvailableOnly,
        visibleItems,
        resetFilters,
    } = useTemplateFilters(items);

    return (
        <>
            <Section id="about" title="Про застосунок">
                <p>
                    SmartDoc AI — система безпечного автозаповнення документів за допомогою
                    локального ШІ без передавання персональних даних на сторонні сервіси.
                </p>
                <p>
                    Виберіть шаблон документа у каталозі та перейдіть до підготовки чернетки.
                    Для планування дозволено обирати також тимчасово недоступні шаблони.
                </p>
            </Section>

            <Section id="catalog" title="Каталог шаблонів">
                <TemplateCatalogSummary total={items.length} />
                <TemplateFilters
                    query={query}
                    availableOnly={availableOnly}
                    onQueryChange={setQuery}
                    onAvailableOnlyChange={setAvailableOnly}
                    onReset={resetFilters}
                />
                <p className="catalog-visible-count">Показано шаблонів: {visibleItems.length}</p>
                <TemplateList
                    items={visibleItems}
                    selectedId={selectedId}
                    onSelect={onSelect}
                    emptyTitle={
                        items.length === 0
                            ? 'Шаблони ще не додано.'
                            : 'За цими фільтрами нічого не знайдено.'
                    }
                />
                <p>
                    <a href="#draft-preview">Перейти до чернетки документа</a>
                </p>
            </Section>
        </>
    );
}
