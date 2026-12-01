import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import useTemplateSelection from '../hooks/useTemplateSelection.js';
import useDocuments from '../hooks/useDocuments.js';
import DocumentDraftPage from './DocumentDraftPage.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function DraftCreatePage({ items }) {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { selectedId, clearSelection } = useTemplateSelection();
    const { createDocument } = useDocuments();

    const paramTemplateId =
        searchParams.get('templateId') ?? location.state?.templateId ?? null;

    if (paramTemplateId !== null) {
        const paramItem = items.find((entry) => entry.id === paramTemplateId);
        if (!paramItem) {
            return (
                <NotFoundPage
                    title="Шаблон для чернетки не знайдено"
                    message="Шаблон із параметра templateId відсутній у локальному каталозі."
                />
            );
        }
    }

    const initialTemplateId = paramTemplateId ?? selectedId ?? '';

    function handleSave(input) {
        const result = createDocument(input);
        if (result.ok) {
            navigate(`/drafts/${encodeURIComponent(result.record.id)}`, {
                replace: true,
            });
        }
        return result;
    }

    function handleCancel() {
        clearSelection();
        navigate('/drafts', { replace: true });
    }

    return (
        <DocumentDraftPage
            key={`new-${initialTemplateId || 'none'}`}
            title="Новий документ"
            templates={items}
            initialDraft={{
                templateId: initialTemplateId,
                title: '',
                counterparty: '',
                requisites: '',
                status: 'draft',
                note: '',
                useAiAutofill: false,
            }}
            onSave={handleSave}
            submitLabel="Створити документ"
            onCancel={handleCancel}
            cancelLabel="Скасувати створення"
        />
    );
}
