import { useContext } from 'react';
import { TemplateSelectionContext } from '../context/TemplateSelectionContext.js';

export default function useTemplateSelection() {
    const selection = useContext(TemplateSelectionContext);

    if (selection === null) {
        throw new Error('useTemplateSelection must be used within TemplateSelectionProvider');
    }

    return selection;
}
