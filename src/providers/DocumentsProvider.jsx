import { useState } from 'react';
import { DocumentsContext } from '../context/DocumentsContext.js';
import { documents as initialDocuments } from '../data/documents.js';
import { validateDocument } from '../domain/documentValidation.js';

export default function DocumentsProvider({ items, children }) {
    const [documents, setDocuments] = useState(() =>
        initialDocuments.map((doc) => ({ ...doc })),
    );
    const [notice, setNotice] = useState('');

    function createDocument(input) {
        const validation = validateDocument(input, items);
        if (!validation.ok) return validation;

        const record = {
            id: `doc-${crypto.randomUUID()}`,
            ...validation.value,
            updatedAt: new Date().toISOString(),
        };

        setDocuments((previous) => [...previous, record]);
        setNotice('Документ створено в поточній локальній колекції.');
        return { ok: true, record };
    }

    function updateDocument(id, input) {
        const current = documents.find((doc) => doc.id === id);
        if (!current) {
            return { ok: false, message: 'Документ для оновлення не знайдено.' };
        }

        const validation = validateDocument(input, items);
        if (!validation.ok) return validation;

        const record = {
            ...validation.value,
            id: current.id,
            updatedAt: new Date().toISOString(),
        };

        setDocuments((previous) =>
            previous.map((doc) => (doc.id === id ? record : doc)),
        );
        setNotice('Зміни документа збережено в поточній локальній колекції.');
        return { ok: true, record };
    }

    function deleteDocument(id) {
        if (!documents.some((doc) => doc.id === id)) {
            return { ok: false, message: 'Документ для видалення не знайдено.' };
        }

        setDocuments((previous) => previous.filter((doc) => doc.id !== id));
        setNotice('Документ видалено з поточної локальної колекції.');
        return { ok: true };
    }

    function dismissNotice() {
        setNotice('');
    }

    return (
        <DocumentsContext.Provider
            value={{
                documents,
                createDocument,
                updateDocument,
                deleteDocument,
                notice,
                dismissNotice,
            }}
        >
            {children}
        </DocumentsContext.Provider>
    );
}
