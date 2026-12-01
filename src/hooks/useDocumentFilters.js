import { useSearchParams } from 'react-router-dom';

export default function useDocumentFilters(documents, templates) {
    const [searchParams, setSearchParams] = useSearchParams();

    const query = searchParams.get('q') ?? '';
    const rawStatus = searchParams.get('status');
    const status = ['draft', 'ready'].includes(rawStatus) ? rawStatus : 'all';
    const rawSort = searchParams.get('sort');
    const sort = ['updated-asc', 'title'].includes(rawSort)
        ? rawSort
        : 'updated-desc';

    const templateTitles = new Map(templates.map((item) => [item.id, item.title]));
    const normalizedQuery = query.trim().toLocaleLowerCase('uk');

    const visibleDocuments = documents.filter((doc) => {
        const templateTitle = templateTitles.get(doc.templateId) ?? '';
        const searchable =
            `${doc.title} ${doc.counterparty} ${doc.requisites} ${templateTitle}`.toLocaleLowerCase(
                'uk',
            );
        const matchesStatus = status === 'all' || doc.status === status;

        return searchable.includes(normalizedQuery) && matchesStatus;
    });

    visibleDocuments.sort((a, b) => {
        if (sort === 'title') {
            return (
                a.title.localeCompare(b.title, 'uk') || a.id.localeCompare(b.id)
            );
        }

        const timeA = Date.parse(a.updatedAt) || 0;
        const timeB = Date.parse(b.updatedAt) || 0;
        const order = sort === 'updated-asc' ? timeA - timeB : timeB - timeA;
        return order || a.id.localeCompare(b.id);
    });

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
