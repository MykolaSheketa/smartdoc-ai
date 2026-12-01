import { useCallback } from 'react';
import useDocuments from './useDocuments.js';

export default function useDeleteDocument() {
    const { deleteDocument } = useDocuments();

    return useCallback(
        async (doc) => {
            const confirmed = window.confirm(
                `Видалити документ «${doc.title}» (${doc.id})? ` +
                    'Запис буде вилучено зі сховища. Скасування видалення не передбачено.',
            );

            if (!confirmed) {
                return { ok: false, cancelled: true };
            }

            return deleteDocument(doc.id);
        },
        [deleteDocument],
    );
}
