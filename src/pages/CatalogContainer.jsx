import TemplateListPage from './TemplateListPage.jsx';
import useTemplateSelection from '../hooks/useTemplateSelection.js';
import useTemplates from '../hooks/useTemplates.js';

export default function CatalogContainer() {
    const { templates, reload } = useTemplates();
    const { selectedId, selectTemplate } = useTemplateSelection();

    return (
        <TemplateListPage
            items={templates}
            selectedId={selectedId}
            onSelect={selectTemplate}
            onReload={reload}
        />
    );
}
