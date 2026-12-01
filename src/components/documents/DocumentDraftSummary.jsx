export default function DocumentDraftSummary({ templateTitle, draft }) {
    const requisites = draft.requisites.trim();

    return (
        <aside className="draft-summary" aria-labelledby="draft-summary-title">
            <h3 id="draft-summary-title">Поточна чернетка</h3>
            <dl>
                <dt>Шаблон документа</dt>
                <dd>{templateTitle}</dd>
                <dt>Вхідні реквізити</dt>
                <dd>{requisites || 'Ще не вказано'}</dd>
                <dt>ШІ-автозаповнення</dt>
                <dd>{draft.useAiAutofill ? 'Увімкнено' : 'Вимкнено'}</dd>
            </dl>
            <p className="draft-summary-note">
                Цей підсумок відображає лише поточний стан у пам&apos;яті й не формує збережений документ.
            </p>
        </aside>
    );
}
