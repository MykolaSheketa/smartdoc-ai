import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useDocuments from '../hooks/useDocuments.js';
import useTemplates from '../hooks/useTemplates.js';
import useDeleteDocument from '../hooks/useDeleteDocument.js';
import { clearDraftFromStorage } from '../services/storage.js';
import DocumentDraftPage from './DocumentDraftPage.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function DraftEditPage() {
    const { documentId } = useParams();
    const navigate = useNavigate();
    const { templates } = useTemplates();
    const { documents, updateDocument, isMutating } = useDocuments();
    const deleteWithConfirmation = useDeleteDocument();
    const [deleteError, setDeleteError] = useState('');

    const pageAlive = useRef(false);
    useEffect(() => {
        pageAlive.current = true;
        return () => {
            pageAlive.current = false;
        };
    }, []);

    const activeId = useRef(documentId);
    useEffect(() => {
        activeId.current = documentId;
        return () => {
            activeId.current = null;
        };
    }, [documentId]);

    const doc = documents.find((entry) => entry.id === documentId);

    if (!doc) {
        return (
            <NotFoundPage
                title="Документ для редагування не знайдено"
                message="Перевірте ідентифікатор документа в адресі або поверніться до списку."
            />
        );
    }

    async function handleSave(input) {
        const result = await updateDocument(doc.id, input);
        if (result.ok && pageAlive.current && activeId.current === doc.id) {
            navigate(`/drafts/${encodeURIComponent(result.record.id)}`, {
                replace: true,
            });
        }
        return result;
    }

    const draftKey = `edit-${doc.id}`;

    async function handleDelete() {
        if (isMutating) return;
        setDeleteError('');
        const result = await deleteWithConfirmation(doc);
        if (!pageAlive.current || activeId.current !== doc.id) return;
        if (result.ok) {
            clearDraftFromStorage(draftKey);
            navigate('/drafts', { replace: true });
        } else if (!result.cancelled) {
            setDeleteError(result.message);
        }
    }

    return (
        <>
            {deleteError && (
                <p role="alert" className="field-error">
                    {deleteError}
                </p>
            )}
            <DocumentDraftPage
                key={draftKey}
                draftKey={draftKey}
                title={`Редагування документа: ${doc.title}`}
                templates={templates}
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
        </>
    );
}
