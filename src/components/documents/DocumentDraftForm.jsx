import AppButton from '../ui/AppButton.jsx';
import FormField from '../ui/FormField.jsx';
import { DOCUMENT_STATUS_OPTIONS } from '../../domain/documentValidation.js';

export default function DocumentDraftForm({
    idPrefix,
    templates,
    draft,
    errors,
    operationError,
    autofillError,
    isSubmitting = false,
    isAutofilling = false,
    onChange,
    onBlur,
    onSubmit,
    onReset,
    onAutofill,
    submitLabel,
}) {
    const templateFieldId = `${idPrefix}-template`;
    const titleFieldId = `${idPrefix}-title`;
    const counterpartyFieldId = `${idPrefix}-counterparty`;
    const requisitesFieldId = `${idPrefix}-requisites`;
    const statusFieldId = `${idPrefix}-status`;
    const noteFieldId = `${idPrefix}-note`;
    const aiFieldId = `${idPrefix}-ai`;
    const noticeId = `${idPrefix}-notice`;

    const hasErrors = Object.keys(errors).length > 0;
    const isBusy = isSubmitting || isAutofilling;

    function describedBy(id, error) {
        return `${id}-hint${error ? ` ${id}-error` : ''}`;
    }

    return (
        <form
            noValidate
            className="draft-form"
            aria-label="Форма документа"
            aria-describedby={noticeId}
            aria-busy={isBusy}
            onSubmit={onSubmit}
        >
            <p id={noticeId} className="draft-notice">
                Збережені зміни записуються через асинхронний сервіс (у режимі mock — у
                localStorage). Незбережена чернетка автоматично зберігається в localStorage до
                моменту збереження або скасування.
            </p>

            {hasErrors && (
                <p role="alert" className="field-error">
                    Виправте позначені поля.
                </p>
            )}
            {operationError && (
                <p role="alert" className="field-error">
                    {operationError}
                </p>
            )}

            <fieldset disabled={isBusy} className="draft-fieldset">
                <legend>Дані документа</legend>

                <FormField
                    id={templateFieldId}
                    label="Шаблон документа (обов'язково)"
                    hint="Оберіть шаблон із каталогу SmartDoc AI."
                    error={errors.templateId}
                >
                    <select
                        id={templateFieldId}
                        name="templateId"
                        required
                        value={draft.templateId}
                        onChange={(event) => onChange('templateId', event.target.value)}
                        onBlur={() => onBlur('templateId')}
                        aria-invalid={Boolean(errors.templateId)}
                        aria-describedby={describedBy(templateFieldId, errors.templateId)}
                    >
                        <option value="">— Оберіть шаблон —</option>
                        {templates.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.title}
                                {item.available ? '' : ' (тимчасово недоступний)'}
                            </option>
                        ))}
                    </select>
                </FormField>

                <div className="autofill-panel">
                    <div className="form-actions">
                        <AppButton variant="secondary" onClick={onAutofill}>
                            {isAutofilling
                                ? 'Виконується автозаповнення…'
                                : 'Автозаповнити реквізити (ШІ)'}
                        </AppButton>
                    </div>
                    <p className="field-hint">
                        Імітація локальної vision/LLM-моделі: витягує та структурує реквізити за
                        обраним шаблоном і введеним текстом.
                    </p>
                    {autofillError && (
                        <div className="autofill-error-box">
                            <p role="alert" className="field-error">
                                {autofillError}
                            </p>
                            <AppButton variant="secondary" onClick={onAutofill}>
                                Повторити автозаповнення
                            </AppButton>
                        </div>
                    )}
                </div>

                <FormField
                    id={titleFieldId}
                    label="Назва документа (обов'язково)"
                    hint="Від 5 до 120 символів без крайніх пробілів."
                    error={errors.title}
                >
                    <input
                        id={titleFieldId}
                        name="title"
                        type="text"
                        required
                        value={draft.title}
                        onChange={(event) => onChange('title', event.target.value)}
                        onBlur={() => onBlur('title')}
                        aria-invalid={Boolean(errors.title)}
                        aria-describedby={describedBy(titleFieldId, errors.title)}
                    />
                </FormField>

                <FormField
                    id={counterpartyFieldId}
                    label="Замовник / контрагент (обов'язково)"
                    hint="ПІБ фізичної особи або назва ФОП/компанії (від 3 до 120 символів)."
                    error={errors.counterparty}
                >
                    <input
                        id={counterpartyFieldId}
                        name="counterparty"
                        type="text"
                        required
                        value={draft.counterparty}
                        onChange={(event) => onChange('counterparty', event.target.value)}
                        onBlur={() => onBlur('counterparty')}
                        aria-invalid={Boolean(errors.counterparty)}
                        aria-describedby={describedBy(
                            counterpartyFieldId,
                            errors.counterparty,
                        )}
                    />
                </FormField>

                <FormField
                    id={requisitesFieldId}
                    label="Вхідні реквізити та текст документа (обов'язково)"
                    hint="Від 10 до 1000 символів (для статусу «Готово до перевірки» — щонайменше 20 символів)."
                    error={errors.requisites}
                >
                    <textarea
                        id={requisitesFieldId}
                        name="requisites"
                        rows={4}
                        required
                        value={draft.requisites}
                        onChange={(event) => onChange('requisites', event.target.value)}
                        onBlur={() => onBlur('requisites')}
                        aria-invalid={Boolean(errors.requisites)}
                        aria-describedby={describedBy(requisitesFieldId, errors.requisites)}
                    />
                </FormField>

                <FormField
                    id={statusFieldId}
                    label="Статус документа"
                    hint="Оберіть етап підготовки документа."
                    error={errors.status}
                >
                    <select
                        id={statusFieldId}
                        name="status"
                        value={draft.status}
                        onChange={(event) => onChange('status', event.target.value)}
                        onBlur={() => onBlur('status')}
                        aria-invalid={Boolean(errors.status)}
                        aria-describedby={describedBy(statusFieldId, errors.status)}
                    >
                        {DOCUMENT_STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </FormField>

                <FormField
                    id={noteFieldId}
                    label="Примітка (необов'язково)"
                    hint="Додаткові нотатки або уточнення до 300 символів."
                    error={errors.note}
                >
                    <textarea
                        id={noteFieldId}
                        name="note"
                        rows={2}
                        value={draft.note}
                        onChange={(event) => onChange('note', event.target.value)}
                        onBlur={() => onBlur('note')}
                        aria-invalid={Boolean(errors.note)}
                        aria-describedby={describedBy(noteFieldId, errors.note)}
                    />
                </FormField>

                <div>
                    <label className="checkbox-field" htmlFor={aiFieldId}>
                        <input
                            id={aiFieldId}
                            name="useAiAutofill"
                            type="checkbox"
                            checked={draft.useAiAutofill}
                            onChange={(event) =>
                                onChange('useAiAutofill', event.target.checked)
                            }
                            onBlur={() => onBlur('useAiAutofill')}
                            aria-invalid={Boolean(errors.useAiAutofill)}
                            aria-describedby={describedBy(aiFieldId, errors.useAiAutofill)}
                        />
                        Потрібне ШІ-автозаповнення реквізитів
                    </label>
                    <p id={`${aiFieldId}-hint`} className="field-hint">
                        Позначає, чи буде використано локальне автозаповнення для цього документа.
                    </p>
                    {errors.useAiAutofill && (
                        <p id={`${aiFieldId}-error`} className="field-error">
                            {errors.useAiAutofill}
                        </p>
                    )}
                </div>

                <div className="form-actions">
                    <AppButton type="submit">
                        {isSubmitting ? 'Збереження…' : submitLabel}
                    </AppButton>
                    <AppButton variant="secondary" onClick={onReset}>
                        Відновити початкові поля
                    </AppButton>
                </div>
            </fieldset>

            <p role="status" className="async-inline-status">
                {isSubmitting
                    ? 'Збереження документа…'
                    : isAutofilling
                      ? 'Виконується локальне ШІ-автозаповнення…'
                      : ''}
            </p>
        </form>
    );
}
