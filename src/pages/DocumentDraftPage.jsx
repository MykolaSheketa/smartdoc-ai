import { useEffect, useState } from 'react';
import Section from '../components/ui/Section.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import TemplateStatusBadge from '../components/templates/TemplateStatusBadge.jsx';
import DocumentDraftForm from '../components/documents/DocumentDraftForm.jsx';
import DocumentDraftSummary from '../components/documents/DocumentDraftSummary.jsx';

function createEmptyDraft() {
    return { requisites: '', useAiAutofill: false };
}

export default function DocumentDraftPage({ item, onClearSelection }) {
    const [draft, setDraft] = useState(createEmptyDraft);
    const title = item ? `SmartDoc AI: ${item.title}` : 'SmartDoc AI';

    useEffect(() => {
        const previousTitle = document.title;
        document.title = title;

        return () => {
            document.title = previousTitle;
        };
    }, [title]);

    function handleRequisitesChange(requisites) {
        setDraft((previous) => ({ ...previous, requisites }));
    }

    function handleUseAiAutofillChange(useAiAutofill) {
        setDraft((previous) => ({ ...previous, useAiAutofill }));
    }

    function handleReset() {
        setDraft(createEmptyDraft());
    }

    if (!item) {
        return (
            <Section id="draft-preview" title="Підготовка чернетки документа">
                <EmptyState title="Шаблон ще не обрано.">
                    <p>
                        <a href="#catalog">Виберіть шаблон у каталозі</a>
                    </p>
                </EmptyState>
            </Section>
        );
    }

    return (
        <Section id="draft-preview" title="Підготовка чернетки документа">
            <p>
                Обрано «{item.title}»:{' '}
                <TemplateStatusBadge available={item.available} />
            </p>
            <div className="draft-workspace">
                <DocumentDraftForm
                    idPrefix="draft-form"
                    templateTitle={item.title}
                    draft={draft}
                    onRequisitesChange={handleRequisitesChange}
                    onUseAiAutofillChange={handleUseAiAutofillChange}
                    onReset={handleReset}
                />
                <DocumentDraftSummary templateTitle={item.title} draft={draft} />
            </div>
            <p className="draft-clear-action">
                <AppButton variant="secondary" onClick={onClearSelection}>
                    Скасувати вибір і очистити чернетку
                </AppButton>
            </p>
        </Section>
    );
}
