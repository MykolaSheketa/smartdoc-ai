import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { selectDocuments } from '../domain/selectDocuments.js';

export default function useDocumentFilters(documents, templates) {
    const [searchParams, setSearchParams] = useSearchParams();

    const query = searchParams.get('q') ?? '';
    const rawStatus = searchParams.get('status');
    const status = ['draft', 'ready'].includes(rawStatus) ? rawStatus : 'all';
    const rawSort = searchParams.get('sort');
    const sort = ['updated-asc', 'title'].includes(rawSort)
        ? rawSort
        : 'updated-desc';

    const visibleDocuments = useMemo(
        () => selectDocuments(documents, templates, { query, status, sort }),
        [documents, templates, query, status, sort],
    );

    function setParameter(name, value, defaultValue, replace = false) {
        const next = new URLSearchParams(searchParams);
        if (value === defaultValue) next.delete(name);
        else next.set(name, value);
        setSearchParams(next, { replace });
    }

    function resetFilters() {
        const next = new URLSearchParams(searchParams);
        next.delete('q');
        next.delete('status');
        next.delete('sort');
        setSearchParams(next);
    }

    return {
        query,
        status,
        sort,
        visibleDocuments,
        setQuery: (value) => setParameter('q', value, '', true),
        setStatus: (value) => setParameter('status', value, 'all'),
        setSort: (value) => setParameter('sort', value, 'updated-desc'),
        resetFilters,
    };
}
