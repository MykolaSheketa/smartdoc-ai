import HomePage from './HomePage.jsx';
import useTemplateSelection from '../hooks/useTemplateSelection.js';

export default function CatalogContainer({ items }) {
    const { selectedId, selectTemplate } = useTemplateSelection();

    return (
        <HomePage
            items={items}
            selectedId={selectedId}
            onSelect={selectTemplate}
        />
    );
}
