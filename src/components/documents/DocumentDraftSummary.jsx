import { getDocumentStatusLabel } from '../../domain/documentValidation.js';

export default function DocumentDraftSummary({ templateTitle, draft }) {
    const title = draft.title.trim();
    const counterparty = draft.counterparty.trim();
    const requisites = draft.requisites.trim();
    const note = draft.note.trim();

    return (
        <aside className="draft-summary" aria-labelledby="draft-summary-title">
            <h3 id="draft-summary-title">Поточна чернетка</h3>
            <dl>
                <dt>Шаблон документа</dt>
                <dd>{templateTitle || 'Ще не обрано'}</dd>
                <dt>Назва документа</dt>
                <dd>{title || 'Ще не вказано'}</dd>
                <dt>Замовник / контрагент</dt>
                <dd>{counterparty || 'Ще не вказано'}</dd>
                <dt>Вхідні реквізити</dt>
                <dd>{requisites || 'Ще не вказано'}</dd>
                <dt>Статус</dt>
                <dd>{getDocumentStatusLabel(draft.status)}</dd>
                <dt>Примітка</dt>
                <dd>{note || 'Немає'}</dd>
                <dt>ШІ-автозаповнення</dt>
                <dd>{draft.useAiAutofill ? 'Увімкнено' : 'Вимкнено'}</dd>
            </dl>
            <p className="draft-summary-note">
                Підсумок показує поточні введені значення до натискання кнопки збереження.
            </p>
        </aside>
    );
}
