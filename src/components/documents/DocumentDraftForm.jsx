import AppButton from '../ui/AppButton.jsx';
import FormField from '../ui/FormField.jsx';

export default function DocumentDraftForm({
    idPrefix,
    templateTitle,
    draft,
    onRequisitesChange,
    onUseAiAutofillChange,
    onReset,
}) {
    const titleId = `${idPrefix}-title`;
    const requisitesId = `${idPrefix}-requisites`;
    const noticeId = `${idPrefix}-notice`;

    return (
        <form
            className="draft-form"
            aria-label="Чернетка документа"
            aria-describedby={noticeId}
            onSubmit={(event) => event.preventDefault()}
        >
            <p id={noticeId} className="draft-notice">
                Чернетка існує лише в пам&apos;яті до зміни шаблону, скасування вибору або
                перезавантаження сторінки. Дані не зберігаються.
            </p>

            <FormField id={titleId} label="Обраний шаблон">
                <input
                    id={titleId}
                    name="templateTitle"
                    value={templateTitle}
                    readOnly
                />
            </FormField>

            <FormField
                id={requisitesId}
                label="Вхідні реквізити та текст для заповнення"
                hint="Введіть дані сторін або нотатки (наприклад, ПІБ, серія та номер документа, дата)."
            >
                <textarea
                    id={requisitesId}
                    name="requisites"
                    rows={4}
                    value={draft.requisites}
                    onChange={(event) => onRequisitesChange(event.target.value)}
                    aria-describedby={`${requisitesId}-hint`}
                />
            </FormField>

            <label className="checkbox-field">
                <input
                    name="useAiAutofill"
                    type="checkbox"
                    checked={draft.useAiAutofill}
                    onChange={(event) => onUseAiAutofillChange(event.target.checked)}
                />
                Потрібне ШІ-автозаповнення реквізитів
            </label>

            <div className="form-actions">
                <AppButton variant="secondary" onClick={onReset}>
                    Очистити поля
                </AppButton>
                <AppButton disabled>Збереження буде доступне пізніше</AppButton>
            </div>
        </form>
    );
}
