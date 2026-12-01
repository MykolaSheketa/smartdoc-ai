import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import AppButton from '../ui/AppButton.jsx';
import { getDocumentStatusLabel } from '../../domain/documentValidation.js';

function formatDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('uk-UA', {
        dateStyle: 'short',
        timeStyle: 'short',
    });
}

export default function DocumentTable({
    documents,
    templates,
    onDelete,
    isMutating = false,
}) {
    const templateMap = useMemo(
        () => new Map(templates.map((entry) => [entry.id, entry])),
        [templates],
    );

    return (
        <div className="table-scroll">
            <table className="documents-table">
                <caption>Документи та чернетки поточної локальної колекції</caption>
                <thead>
                    <tr>
                        <th scope="col">Документ і шаблон</th>
                        <th scope="col">Замовник</th>
                        <th scope="col">Статус</th>
                        <th scope="col">Оновлено</th>
                        <th scope="col">Дії</th>
                    </tr>
                </thead>
                <tbody>
                    {documents.map((doc) => {
                        const template = templateMap.get(doc.templateId);
                        const path = `/drafts/${encodeURIComponent(doc.id)}`;

                        return (
                            <tr key={doc.id}>
                                <td>
                                    <strong>{doc.title}</strong>
                                    <p className="table-subtext">
                                        Шаблон: {template?.title ?? 'Шаблон відсутній'}
                                    </p>
                                </td>
                                <td>{doc.counterparty}</td>
                                <td>
                                    <span>{getDocumentStatusLabel(doc.status)}</span>
                                    <p className="table-subtext">
                                        ШІ: {doc.useAiAutofill ? 'так' : 'ні'}
                                    </p>
                                </td>
                                <td>{formatDate(doc.updatedAt)}</td>
                                <td>
                                    <div className="table-actions">
                                        <Link to={path}>Переглянути</Link>
                                        <Link to={`${path}/edit`}>Редагувати</Link>
                                        <AppButton
                                            variant="secondary"
                                            disabled={isMutating}
                                            onClick={() => onDelete(doc)}
                                        >
                                            Видалити
                                        </AppButton>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
