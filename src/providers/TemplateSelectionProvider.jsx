import { useState } from 'react';
import { TemplateSelectionContext } from '../context/TemplateSelectionContext.js';

export default function TemplateSelectionProvider({ items, children }) {
    const [selectedId, setSelectedId] = useState(null);
    const selectedTemplate = items.find((item) => item.id === selectedId);

    function selectTemplate(id) {
        if (items.some((item) => item.id === id)) {
            setSelectedId(id);
        }
    }

    function clearSelection() {
        setSelectedId(null);
    }

    const value = {
        selectedId,
        selectedTemplate,
        selectTemplate,
        clearSelection,
    };

    return (
        <TemplateSelectionContext.Provider value={value}>
            {children}
        </TemplateSelectionContext.Provider>
    );
}
