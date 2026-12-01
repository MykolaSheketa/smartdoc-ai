import { Link } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading.jsx';
import Section from '../components/ui/Section.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import TemplateCatalogSummary from '../components/templates/TemplateCatalogSummary.jsx';
import TemplateFilters from '../components/templates/TemplateFilters.jsx';
import TemplateList from '../components/templates/TemplateList.jsx';
import useTemplateFilters from '../hooks/useTemplateFilters.js';
import { failNextMockTemplateRequest } from '../services/templatesService.js';

export default function TemplateListPage({ items, selectedId, onSelect, onReload }) {
    const {
        query,
        setQuery,
        availableOnly,
        setAvailableOnly,
        visibleItems,
        resetFilters,
    } = useTemplateFilters(items);

    const draftSearch = selectedId
        ? `?${new URLSearchParams({ templateId: selectedId })}`
        : '';

    return (
        <>
            <PageHeading title="Каталог шаблонів" />
            <Section id="catalog" title="Пошук і вибір шаблону">
                <div className="toolbar-actions">
                    <AppButton variant="secondary" onClick={() => void onReload()}>
                        Оновити каталог
                    </AppButton>
                    {import.meta.env.DEV && (
                        <AppButton
                            variant="secondary"
                            onClick={() => {
                                failNextMockTemplateRequest('getAll');
                                void onReload();
                            }}
                        >
                            Перевірити помилку каталогу (DEV)
                        </AppButton>
                    )}
                </div>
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
                <p className="catalog-next-action">
                    <Link to={`/drafts/new${draftSearch}`}>
                        Підготувати документ за шаблоном
                    </Link>
                </p>
            </Section>
        </>
    );
}
