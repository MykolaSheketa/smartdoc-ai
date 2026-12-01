import TemplateListPage from './TemplateListPage.jsx';
import useTemplateSelection from '../hooks/useTemplateSelection.js';

export default function CatalogContainer({ items }) {
    const { selectedId, selectTemplate } = useTemplateSelection();

    return (
        <TemplateListPage
            items={items}
            selectedId={selectedId}
            onSelect={selectTemplate}
        />
    );
}
