import { useCallback, useMemo, useState } from 'react';
import { TemplateSelectionContext } from '../context/TemplateSelectionContext.js';

export default function TemplateSelectionProvider({ items, children }) {
    const [selectedId, setSelectedId] = useState(null);

    const selectedTemplate = useMemo(
        () => items.find((item) => item.id === selectedId),
        [items, selectedId],
    );

    const selectTemplate = useCallback(
        (id) => {
            if (items.some((item) => item.id === id)) {
                setSelectedId(id);
            }
        },
        [items],
    );

    const clearSelection = useCallback(() => {
        setSelectedId(null);
    }, []);

    const value = useMemo(
        () => ({
            selectedId,
            selectedTemplate,
            selectTemplate,
            clearSelection,
        }),
        [selectedId, selectedTemplate, selectTemplate, clearSelection],
    );

    return (
        <TemplateSelectionContext.Provider value={value}>
            {children}
        </TemplateSelectionContext.Provider>
    );
}
