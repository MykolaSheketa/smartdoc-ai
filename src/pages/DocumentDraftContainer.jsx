import DocumentDraftPage from './DocumentDraftPage.jsx';
import useTemplateSelection from '../hooks/useTemplateSelection.js';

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
