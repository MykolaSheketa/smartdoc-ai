import { useEffect, useRef, useState } from 'react';
import PageHeading from '../components/ui/PageHeading.jsx';
import Section from '../components/ui/Section.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import TemplateStatusBadge from '../components/templates/TemplateStatusBadge.jsx';
import DocumentDraftForm from '../components/documents/DocumentDraftForm.jsx';
import DocumentDraftSummary from '../components/documents/DocumentDraftSummary.jsx';
import { validateDocument } from '../domain/documentValidation.js';
import { dataSourceMode, documentsService } from '../services/documentsService.js';
import { failNextMockDocumentRequest } from '../services/mockDocumentService.js';
import { errorMessage } from '../services/ServiceError.js';
import {
    clearDraftFromStorage,
    loadDraftFromStorage,
    saveDraftToStorage,
} from '../services/storage.js';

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
    draftKey = '',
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

    const [draft, setDraft] = useState(() => {
        const stored = loadDraftFromStorage(draftKey);
        return stored ?? { ...initialValues };
    });
    const [touched, setTouched] = useState({});
    const [attempted, setAttempted] = useState(false);
    const [operationError, setOperationError] = useState('');
    const [autofillError, setAutofillError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAutofilling, setIsAutofilling] = useState(false);

    const submitting = useRef(false);
    const alive = useRef(false);
    const autofillController = useRef(null);
    const autofillVersion = useRef(0);

    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
            autofillController.current?.abort();
            autofillVersion.current += 1;
        };
    }, []);

    const isDirty =
        draft.templateId !== initialValues.templateId ||
        draft.title !== initialValues.title ||
        draft.counterparty !== initialValues.counterparty ||
        draft.requisites !== initialValues.requisites ||
        draft.status !== initialValues.status ||
        draft.note !== initialValues.note ||
        draft.useAiAutofill !== initialValues.useAiAutofill;

    useEffect(() => {
        if (!draftKey) return;
        if (isDirty) {
            saveDraftToStorage(draftKey, draft);
        } else {
            clearDraftFromStorage(draftKey);
        }
    }, [draftKey, draft, isDirty]);

    const validation = validateDocument(draft, templates);
    const errors = Object.fromEntries(
        Object.entries(validation.errors).filter(
            ([field]) => attempted || touched[field],
        ),
    );

    const selectedTemplate = templates.find((entry) => entry.id === draft.templateId);

    function handleChange(field, value) {
        setDraft((previous) => ({ ...previous, [field]: value }));
        setOperationError('');
        if (field === 'templateId' || field === 'requisites') {
            setAutofillError('');
        }
    }

    function handleBlur(field) {
        setTouched((previous) => ({ ...previous, [field]: true }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (submitting.current || isAutofilling) return;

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

        submitting.current = true;
        setIsSubmitting(true);

        try {
            const result = await onSave(validation.value);
            if (result.ok) {
                clearDraftFromStorage(draftKey);
            } else if (alive.current) {
                setOperationError(
                    result.errors
                        ? Object.values(result.errors).join(' ')
                        : result.message || 'Не вдалося зберегти документ.',
                );
            }
        } catch {
            if (alive.current) {
                setOperationError('Не вдалося завершити збереження.');
            }
        } finally {
            submitting.current = false;
            if (alive.current) {
                setIsSubmitting(false);
            }
        }
    }

    async function handleAutofill() {
        if (submitting.current || isAutofilling) return;

        autofillController.current?.abort();
        const controller = new AbortController();
        autofillController.current = controller;
        const version = ++autofillVersion.current;

        setAutofillError('');
        setOperationError('');
        setIsAutofilling(true);

        try {
            const result = await documentsService.autofillRequisites(
                {
                    templateId: draft.templateId,
                    title: draft.title,
                    counterparty: draft.counterparty,
                    requisites: draft.requisites,
                },
                { signal: controller.signal },
            );

            if (!alive.current || controller.signal.aborted || version !== autofillVersion.current) {
                return;
            }

            setDraft((previous) => ({
                ...previous,
                title: result.title,
                counterparty: result.counterparty,
                requisites: result.requisites,
                note: result.note,
                useAiAutofill: true,
            }));
        } catch (cause) {
            if (!alive.current || controller.signal.aborted || version !== autofillVersion.current) {
                return;
            }
            setAutofillError(errorMessage(cause));
        } finally {
            if (alive.current && version === autofillVersion.current) {
                setIsAutofilling(false);
            }
        }
    }

    function handleReset() {
        if (submitting.current || isAutofilling) return;
        if (!isDirty) return;
        if (
            !window.confirm('Відкинути введені зміни та відновити початкові поля?')
        ) {
            return;
        }
        clearDraftFromStorage(draftKey);
        setDraft({ ...initialValues });
        setTouched({});
        setAttempted(false);
        setOperationError('');
        setAutofillError('');
    }

    function handleCancel() {
        if (submitting.current || isAutofilling) return;
        if (
            isDirty &&
            !window.confirm('Вийти та відкинути незбережені зміни?')
        ) {
            return;
        }
        clearDraftFromStorage(draftKey);
        onCancel();
    }

    const isBusy = isSubmitting || isAutofilling;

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
                        autofillError={autofillError}
                        isSubmitting={isSubmitting}
                        isAutofilling={isAutofilling}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        onSubmit={(event) => void handleSubmit(event)}
                        onReset={handleReset}
                        onAutofill={() => void handleAutofill()}
                        submitLabel={submitLabel}
                    />
                    <DocumentDraftSummary
                        templateTitle={selectedTemplate?.title ?? ''}
                        draft={draft}
                    />
                </div>
                <div className="form-actions draft-clear-action">
                    <AppButton
                        variant="secondary"
                        disabled={isBusy}
                        onClick={handleCancel}
                    >
                        {cancelLabel}
                    </AppButton>
                    {onDelete && (
                        <AppButton
                            variant="secondary"
                            disabled={isBusy}
                            onClick={() => void onDelete()}
                        >
                            Видалити документ
                        </AppButton>
                    )}
                </div>

                {import.meta.env.DEV && dataSourceMode === 'mock' && (
                    <details className="dev-tools">
                        <summary>Навчальна перевірка відмов сервісу (DEV)</summary>
                        <div className="form-actions">
                            <AppButton
                                variant="secondary"
                                disabled={isBusy}
                                onClick={() => failNextMockDocumentRequest('autofill')}
                            >
                                Зімітувати відмову ШІ-автозаповнення
                            </AppButton>
                            <AppButton
                                variant="secondary"
                                disabled={isBusy}
                                onClick={() => failNextMockDocumentRequest('create')}
                            >
                                Зімітувати відмову створення
                            </AppButton>
                            <AppButton
                                variant="secondary"
                                disabled={isBusy}
                                onClick={() => failNextMockDocumentRequest('update')}
                            >
                                Зімітувати відмову оновлення
                            </AppButton>
                        </div>
                    </details>
                )}
            </Section>
        </>
    );
}
