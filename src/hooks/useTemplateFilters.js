import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function useTemplateFilters(items) {
    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.get('q') ?? '';
    const availableOnly = searchParams.get('onlyAvailable') === '1';

    const visibleItems = useMemo(() => {
        const normalizedQuery = query.trim().toLocaleLowerCase('uk');
        return items.filter((item) => {
            const matchesQuery =
                item.title.toLocaleLowerCase('uk').includes(normalizedQuery) ||
                item.description.toLocaleLowerCase('uk').includes(normalizedQuery);
            return matchesQuery && (!availableOnly || item.available);
        });
    }, [items, query, availableOnly]);

    function setQuery(value) {
        const next = new URLSearchParams(searchParams);
        if (value === '') {
            next.delete('q');
        } else {
            next.set('q', value);
        }
        setSearchParams(next, { replace: true });
    }

    function setAvailableOnly(value) {
        const next = new URLSearchParams(searchParams);
        if (value) {
            next.set('onlyAvailable', '1');
        } else {
            next.delete('onlyAvailable');
        }
        setSearchParams(next);
    }

    function resetFilters() {
        const next = new URLSearchParams(searchParams);
        next.delete('q');
        next.delete('onlyAvailable');
        setSearchParams(next);
    }

    return {
        query,
        setQuery,
        availableOnly,
        setAvailableOnly,
        visibleItems,
        resetFilters,
    };
}
