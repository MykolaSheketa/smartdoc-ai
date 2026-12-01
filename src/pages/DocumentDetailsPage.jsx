import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading.jsx';
import Section from '../components/ui/Section.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import TemplateStatusBadge from '../components/templates/TemplateStatusBadge.jsx';
import useDocuments from '../hooks/useDocuments.js';
import useDeleteDocument from '../hooks/useDeleteDocument.js';
import { getDocumentStatusLabel } from '../domain/documentValidation.js';
import NotFoundPage from './NotFoundPage.jsx';

function formatDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('uk-UA', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
}

export default function DocumentDetailsPage({ items }) {
    const { documentId } = useParams();
    const navigate = useNavigate();
    const { documents } = useDocuments();
    const deleteWithConfirmation = useDeleteDocument();
    const [error, setError] = useState('');

    const doc = documents.find((entry) => entry.id === documentId);

    if (!doc) {
        return (
            <NotFoundPage
                title="Документ не знайдено"
                message="Запис відсутній у поточній локальній колекції або був видалений."
            />
        );
    }

    const template = items.find((entry) => entry.id === doc.templateId);

    function handleDelete() {
        setError('');
        const result = deleteWithConfirmation(doc);
        if (result.ok) {
            navigate('/drafts', { replace: true });
        } else if (!result.cancelled) {
            setError(result.message);
        }
    }

    return (
        <>
            <PageHeading title={doc.title} />
            <Section id="document-details" title="Відомості документа">
                {error && (
                    <p role="alert" className="field-error">
                        {error}
                    </p>
                )}
                <dl className="document-details-list">
                    <dt>Ідентифікатор</dt>
                    <dd>{doc.id}</dd>
                    <dt>Шаблон</dt>
                    <dd>
                        {template ? (
                            <>
                                {template.title}{' '}
                                <TemplateStatusBadge available={template.available} />
                            </>
                        ) : (
                            'Шаблон відсутній у каталозі'
                        )}
                    </dd>
                    <dt>Замовник / контрагент</dt>
                    <dd>{doc.counterparty}</dd>
                    <dt>Вхідні реквізити та текст</dt>
                    <dd>{doc.requisites}</dd>
                    <dt>Статус</dt>
                    <dd>{getDocumentStatusLabel(doc.status)}</dd>
                    <dt>Примітка</dt>
                    <dd>{doc.note || 'Немає'}</dd>
                    <dt>ШІ-автозаповнення</dt>
                    <dd>{doc.useAiAutofill ? 'Увімкнено' : 'Вимкнено'}</dd>
                    <dt>Останнє оновлення</dt>
                    <dd>{formatDate(doc.updatedAt)}</dd>
                </dl>

                <div className="details-actions">
                    <Link to={`/drafts/${encodeURIComponent(doc.id)}/edit`}>
                        Редагувати документ
                    </Link>
                    <AppButton variant="secondary" onClick={handleDelete}>
                        Видалити документ
                    </AppButton>
                    <Link to="/drafts">До всіх документів</Link>
                </div>
            </Section>
        </>
    );
}
