import { useNavigate, useParams } from 'react-router-dom';
import useDocuments from '../hooks/useDocuments.js';
import useDeleteDocument from '../hooks/useDeleteDocument.js';
import DocumentDraftPage from './DocumentDraftPage.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function DraftEditPage({ items }) {
    const { documentId } = useParams();
    const navigate = useNavigate();
    const { documents, updateDocument } = useDocuments();
    const deleteWithConfirmation = useDeleteDocument();

    const doc = documents.find((entry) => entry.id === documentId);

    if (!doc) {
        return (
            <NotFoundPage
                title="Документ для редагування не знайдено"
                message="Перевірте ідентифікатор документа в адресі або поверніться до списку."
            />
        );
    }

    function handleSave(input) {
        const result = updateDocument(doc.id, input);
        if (result.ok) {
            navigate(`/drafts/${encodeURIComponent(result.record.id)}`, {
                replace: true,
            });
        }
        return result;
    }

    function handleDelete() {
        const result = deleteWithConfirmation(doc);
        if (result.ok) {
            navigate('/drafts', { replace: true });
        }
    }

    return (
        <DocumentDraftPage
            key={`edit-${doc.id}`}
            title={`Редагування документа: ${doc.title}`}
            templates={items}
            initialDraft={{
                templateId: doc.templateId,
                title: doc.title,
                counterparty: doc.counterparty,
                requisites: doc.requisites,
                status: doc.status,
                note: doc.note,
                useAiAutofill: doc.useAiAutofill,
            }}
            onSave={handleSave}
            submitLabel="Зберегти зміни"
            onCancel={() =>
                navigate(`/drafts/${encodeURIComponent(doc.id)}`)
            }
            cancelLabel="Скасувати редагування"
            onDelete={handleDelete}
        />
    );
}
