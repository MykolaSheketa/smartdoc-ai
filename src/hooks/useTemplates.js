import { useContext } from 'react';
import { TemplatesContext } from '../context/TemplatesContext.js';

export default function useTemplates() {
    const context = useContext(TemplatesContext);
    if (context === null) {
        throw new Error('useTemplates must be used within TemplatesProvider');
    }
    return context;
}
