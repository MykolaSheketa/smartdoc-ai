import { useState } from 'react';
import PageHeading from '../components/ui/PageHeading.jsx';
import Section from '../components/ui/Section.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import TemplateStatusBadge from '../components/templates/TemplateStatusBadge.jsx';
import DocumentDraftForm from '../components/documents/DocumentDraftForm.jsx';
import DocumentDraftSummary from '../components/documents/DocumentDraftSummary.jsx';

function createEmptyDraft() {
    return { requisites: '', useAiAutofill: false };
}

export default function DocumentDraftPage({
    title = 'Підготовка чернетки документа',
    item,
    onCancel,
    cancelLabel = 'Вийти без збереження',
}) {
    const [draft, setDraft] = useState(createEmptyDraft);

    function handleRequisitesChange(requisites) {
        setDraft((previous) => ({ ...previous, requisites }));
    }

    function handleUseAiAutofillChange(useAiAutofill) {
        setDraft((previous) => ({ ...previous, useAiAutofill }));
    }

    function handleReset() {
        setDraft(createEmptyDraft());
    }

    return (
        <>
            <PageHeading title={title} />
            <Section id="draft-editor" title="Поля та підсумок">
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
                    <AppButton variant="secondary" onClick={onCancel}>
                        {cancelLabel}
                    </AppButton>
                </p>
            </Section>
        </>
    );
}
