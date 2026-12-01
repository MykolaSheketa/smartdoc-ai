import AppButton from '../ui/AppButton.jsx';
import FormField from '../ui/FormField.jsx';

export default function DocumentDraftPreview({ idPrefix, templateTitle }) {
    const titleId = `${idPrefix}-title`;
    const requisitesId = `${idPrefix}-requisites`;
    const noticeId = `${idPrefix}-notice`;

    return (
        <form
            className="draft-form"
            aria-label="Макет форми підготовки документа"
            aria-describedby={noticeId}
            onSubmit={(event) => event.preventDefault()}
        >
            <p id={noticeId} className="draft-notice">
                Це лише макет структури полів для підготовки документа. Введені дані ще не
                зберігаються і не надсилаються.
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
                    defaultValue=""
                    aria-describedby={`${requisitesId}-hint`}
                />
            </FormField>

            <div className="form-actions">
                <AppButton type="reset" variant="secondary">
                    Очистити текст
                </AppButton>
                <AppButton disabled>Збереження буде доступне пізніше</AppButton>
            </div>
        </form>
    );
}
