import AppButton from '../ui/AppButton.jsx';
import FormField from '../ui/FormField.jsx';

export default function DocumentFilters({
    query,
    status,
    sort,
    onQueryChange,
    onStatusChange,
    onSortChange,
    onReset,
}) {
    return (
        <div className="catalog-filters">
            <FormField id="documents-query" label="Пошук у документах">
                <input
                    id="documents-query"
                    type="search"
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                />
            </FormField>

            <FormField id="documents-status" label="Статус документа">
                <select
                    id="documents-status"
                    value={status}
                    onChange={(event) => onStatusChange(event.target.value)}
                >
                    <option value="all">Усі документи</option>
                    <option value="draft">Чернетка</option>
                    <option value="ready">Готово до перевірки</option>
                </select>
            </FormField>

            <FormField id="documents-sort" label="Упорядкування">
                <select
                    id="documents-sort"
                    value={sort}
                    onChange={(event) => onSortChange(event.target.value)}
                >
                    <option value="updated-desc">Спочатку новіші</option>
                    <option value="updated-asc">Спочатку старіші</option>
                    <option value="title">За назвою (А–Я)</option>
                </select>
            </FormField>

            <AppButton variant="secondary" onClick={onReset}>
                Скинути умови
            </AppButton>
        </div>
    );
}
