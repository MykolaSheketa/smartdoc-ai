import { useState } from 'react';
import PageHeading from '../components/ui/PageHeading.jsx';
import Section from '../components/ui/Section.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import TemplateStatusBadge from '../components/templates/TemplateStatusBadge.jsx';
import DocumentDraftForm from '../components/documents/DocumentDraftForm.jsx';
import DocumentDraftSummary from '../components/documents/DocumentDraftSummary.jsx';
import { validateDocument } from '../domain/documentValidation.js';

const EMPTY_DRAFT = {
    templateId: '',
    title: '',
    counterparty: '',
    requisites: '',
    status: 'draft',
    note: '',
    useAiAutofill: false,
};

export default function DocumentDraftPage({
    title = 'Підготовка документа',
    templates,
    initialDraft = EMPTY_DRAFT,
    onSave,
    onCancel,
    onDelete,
    submitLabel = 'Зберегти документ',
    cancelLabel = 'Вийти без збереження',
}) {
    const initialValues = {
        templateId: initialDraft.templateId ?? '',
        title: initialDraft.title ?? '',
        counterparty: initialDraft.counterparty ?? '',
        requisites: initialDraft.requisites ?? '',
        status: initialDraft.status ?? 'draft',
        note: initialDraft.note ?? '',
        useAiAutofill: Boolean(initialDraft.useAiAutofill),
    };

    const [draft, setDraft] = useState(() => ({ ...initialValues }));
    const [touched, setTouched] = useState({});
    const [attempted, setAttempted] = useState(false);
    const [operationError, setOperationError] = useState('');

    const validation = validateDocument(draft, templates);
    const errors = Object.fromEntries(
        Object.entries(validation.errors).filter(
            ([field]) => attempted || touched[field],
        ),
    );

    const isDirty =
        draft.templateId !== initialValues.templateId ||
        draft.title !== initialValues.title ||
        draft.counterparty !== initialValues.counterparty ||
        draft.requisites !== initialValues.requisites ||
        draft.status !== initialValues.status ||
        draft.note !== initialValues.note ||
        draft.useAiAutofill !== initialValues.useAiAutofill;

    const selectedTemplate = templates.find((entry) => entry.id === draft.templateId);

    function handleChange(field, value) {
        setDraft((previous) => ({ ...previous, [field]: value }));
        setOperationError('');
    }

    function handleBlur(field) {
        setTouched((previous) => ({ ...previous, [field]: true }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        setAttempted(true);
        setOperationError('');

        if (!validation.ok) {
            const firstField = [
                'templateId',
                'title',
                'counterparty',
                'requisites',
                'status',
                'note',
                'useAiAutofill',
            ].find((field) => validation.errors[field]);

            if (firstField) {
                event.currentTarget.elements.namedItem(firstField)?.focus();
            }
            return;
        }

        const result = onSave(validation.value);
        if (!result.ok) {
            setOperationError(
                result.message || Object.values(result.errors ?? {}).join(' '),
            );
        }
    }

    function handleReset() {
        if (!isDirty) return;
        if (
            !window.confirm('Відкинути введені зміни та відновити початкові поля?')
        ) {
            return;
        }
        setDraft({ ...initialValues });
        setTouched({});
        setAttempted(false);
        setOperationError('');
    }

    function handleCancel() {
        if (
            isDirty &&
            !window.confirm('Вийти та відкинути незбережені зміни?')
        ) {
            return;
        }
        onCancel();
    }

    return (
        <>
            <PageHeading title={title} />
            <Section id="draft-editor" title="Поля та підсумок">
                {selectedTemplate && (
                    <p>
                        Обраний шаблон «{selectedTemplate.title}»:{' '}
                        <TemplateStatusBadge available={selectedTemplate.available} />
                    </p>
                )}
                <div className="draft-workspace">
                    <DocumentDraftForm
                        idPrefix="draft-form"
                        templates={templates}
                        draft={draft}
                        errors={errors}
                        operationError={operationError}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        onSubmit={handleSubmit}
                        onReset={handleReset}
                        submitLabel={submitLabel}
                    />
                    <DocumentDraftSummary
                        templateTitle={selectedTemplate?.title ?? ''}
                        draft={draft}
                    />
                </div>
                <div className="form-actions draft-clear-action">
                    <AppButton variant="secondary" onClick={handleCancel}>
                        {cancelLabel}
                    </AppButton>
                    {onDelete && (
                        <AppButton variant="secondary" onClick={onDelete}>
                            Видалити документ
                        </AppButton>
                    )}
                </div>
            </Section>
        </>
    );
}
