import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading.jsx';
import Section from '../components/ui/Section.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import DocumentFilters from '../components/documents/DocumentFilters.jsx';
import DocumentTable from '../components/documents/DocumentTable.jsx';
import useDocuments from '../hooks/useDocuments.js';
import useTemplates from '../hooks/useTemplates.js';
import useDocumentFilters from '../hooks/useDocumentFilters.js';
import useDeleteDocument from '../hooks/useDeleteDocument.js';
import { dataSourceMode } from '../services/documentsService.js';
import { failNextMockDocumentRequest } from '../services/mockDocumentService.js';

export default function DocumentsPage() {
    const { templates } = useTemplates();
    const { documents, reload, resetDocuments, isMutating } = useDocuments();
    const filters = useDocumentFilters(documents, templates);
    const deleteWithConfirmation = useDeleteDocument();
    const [error, setError] = useState('');

    const pageAlive = useRef(false);
    useEffect(() => {
        pageAlive.current = true;
        return () => {
            pageAlive.current = false;
        };
    }, []);

    async function handleDelete(doc) {
        if (isMutating) return;
        setError('');
        const result = await deleteWithConfirmation(doc);
        if (pageAlive.current && !result.ok && !result.cancelled) {
            setError(result.message);
        }
    }

    async function handleResetDefaults() {
        if (isMutating) return;
        const confirmed = window.confirm(
            'Скинути колекцію документів і незбережені чернетки до початкових даних?',
        );
        if (!confirmed) return;

        setError('');
        const result = await resetDocuments();
        if (pageAlive.current && !result.ok) {
            setError(result.message);
        }
    }

    return (
        <>
            <PageHeading title="Документи й чернетки" />
            <Section id="documents-list" title="Колекція документів">
                <div className="toolbar-actions">
                    <Link to="/drafts/new">Створити новий документ</Link>
                    <AppButton
                        variant="secondary"
                        disabled={isMutating}
                        onClick={() => void reload()}
                    >
                        Оновити дані
                    </AppButton>
                    <AppButton
                        variant="secondary"
                        disabled={isMutating}
                        onClick={() => void handleResetDefaults()}
                    >
                        Скинути до початкових даних
                    </AppButton>
                    {import.meta.env.DEV && dataSourceMode === 'mock' && (
                        <AppButton
                            variant="secondary"
                            disabled={isMutating}
                            onClick={() => {
                                failNextMockDocumentRequest('getAll');
                                void reload();
                            }}
                        >
                            Перевірити відмову читання (DEV)
                        </AppButton>
                    )}
                </div>

                <DocumentFilters
                    query={filters.query}
                    status={filters.status}
                    sort={filters.sort}
                    onQueryChange={filters.setQuery}
                    onStatusChange={filters.setStatus}
                    onSortChange={filters.setSort}
                    onReset={filters.resetFilters}
                />

                <p className="catalog-visible-count">
                    Показано: {filters.visibleDocuments.length} із {documents.length}
                </p>

                <p role="status" className="async-inline-status">
                    {isMutating ? 'Опрацювання зміни…' : ''}
                </p>

                {error && (
                    <p role="alert" className="field-error">
                        {error}
                    </p>
                )}

                {documents.length === 0 ? (
                    <EmptyState title="Документів ще немає.">
                        <p>
                            <Link to="/drafts/new">Створити перший документ</Link> або{' '}
                            <Link to="/templates">обрати шаблон у каталозі</Link>.
                        </p>
                    </EmptyState>
                ) : filters.visibleDocuments.length === 0 ? (
                    <EmptyState title="За цими умовами нічого не знайдено.">
                        <AppButton variant="secondary" onClick={filters.resetFilters}>
                            Показати всі документи
                        </AppButton>
                    </EmptyState>
                ) : (
                    <DocumentTable
                        documents={filters.visibleDocuments}
                        templates={templates}
                        onDelete={(doc) => void handleDelete(doc)}
                        isMutating={isMutating}
                    />
                )}
            </Section>
        </>
    );
}
