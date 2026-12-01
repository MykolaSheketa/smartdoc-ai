import useDocuments from './useDocuments.js';

export default function useDeleteDocument() {
    const { deleteDocument } = useDocuments();

    return function deleteWithConfirmation(doc) {
        const confirmed = window.confirm(
            `Видалити документ «${doc.title}» (${doc.id})? ` +
                'Запис буде вилучено з поточної колекції. Скасування видалення не передбачено.',
        );

        if (!confirmed) {
            return { ok: false, cancelled: true };
        }

        return deleteDocument(doc.id);
    };
}
