import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading.jsx';
import Section from '../components/ui/Section.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import DocumentFilters from '../components/documents/DocumentFilters.jsx';
import DocumentTable from '../components/documents/DocumentTable.jsx';
import useDocuments from '../hooks/useDocuments.js';
import useDocumentFilters from '../hooks/useDocumentFilters.js';
import useDeleteDocument from '../hooks/useDeleteDocument.js';

export default function DocumentsPage({ items }) {
    const { documents } = useDocuments();
    const filters = useDocumentFilters(documents, items);
    const deleteWithConfirmation = useDeleteDocument();
    const [error, setError] = useState('');

    function handleDelete(doc) {
        setError('');
        const result = deleteWithConfirmation(doc);
        if (!result.ok && !result.cancelled) {
            setError(result.message);
        }
    }

    return (
        <>
            <PageHeading title="Документи й чернетки" />
            <Section id="documents-list" title="Локальна колекція документів">
                <p>
                    <Link to="/drafts/new">Створити новий документ</Link>
                </p>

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
                        templates={items}
                        onDelete={handleDelete}
                    />
                )}
            </Section>
        </>
    );
}
