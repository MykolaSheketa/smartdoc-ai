import { useState } from 'react';

export default function useTemplateFilters(items) {
    const [query, setQuery] = useState('');
    const [availableOnly, setAvailableOnly] = useState(false);

    const normalizedQuery = query.trim().toLocaleLowerCase('uk');
    const visibleItems = items.filter((item) => {
        const matchesQuery =
            item.title.toLocaleLowerCase('uk').includes(normalizedQuery) ||
            item.description.toLocaleLowerCase('uk').includes(normalizedQuery);
        return matchesQuery && (!availableOnly || item.available);
    });

    function resetFilters() {
        setQuery('');
        setAvailableOnly(false);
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
