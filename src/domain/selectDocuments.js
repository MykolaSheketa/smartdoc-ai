export function selectDocuments(documents, templates, { query, status, sort }) {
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

    return visibleDocuments.sort((a, b) => {
        if (sort === 'title') {
            return a.title.localeCompare(b.title, 'uk') || a.id.localeCompare(b.id);
        }

        const timeA = Date.parse(a.updatedAt) || 0;
        const timeB = Date.parse(b.updatedAt) || 0;
        const order = sort === 'updated-asc' ? timeA - timeB : timeB - timeA;
        return order || a.id.localeCompare(b.id);
    });
}
