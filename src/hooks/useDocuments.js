import { useContext } from 'react';
import { DocumentsContext } from '../context/DocumentsContext.js';

export default function useDocuments() {
    const context = useContext(DocumentsContext);

    if (context === null) {
        throw new Error('useDocuments must be used within DocumentsProvider');
    }

    return context;
}
