import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import useTemplateSelection from '../hooks/useTemplateSelection.js';
import useTemplates from '../hooks/useTemplates.js';
import useDocuments from '../hooks/useDocuments.js';
import DocumentDraftPage from './DocumentDraftPage.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function DraftCreatePage() {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { templates } = useTemplates();
    const { selectedId, clearSelection } = useTemplateSelection();
    const { createDocument } = useDocuments();

    const pageAlive = useRef(false);
    useEffect(() => {
        pageAlive.current = true;
        return () => {
            pageAlive.current = false;
        };
    }, []);

    const paramTemplateId =
        searchParams.get('templateId') ?? location.state?.templateId ?? null;

    if (paramTemplateId !== null) {
        const paramItem = templates.find((entry) => entry.id === paramTemplateId);
        if (!paramItem) {
            return (
                <NotFoundPage
                    title="Шаблон для чернетки не знайдено"
                    message="Шаблон із параметра templateId відсутній у каталозі."
                />
            );
        }
    }

    const initialTemplateId = paramTemplateId ?? selectedId ?? '';
    const draftKey = `new-${initialTemplateId || 'none'}`;

    async function handleSave(input) {
        const result = await createDocument(input);
        if (result.ok && pageAlive.current) {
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
            key={draftKey}
            draftKey={draftKey}
            title="Новий документ"
            templates={templates}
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
