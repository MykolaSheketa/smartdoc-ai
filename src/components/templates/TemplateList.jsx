import EmptyState from '../ui/EmptyState.jsx';
import TemplateCard from './TemplateCard.jsx';

export default function TemplateList({
    items,
    selectedId,
    onSelect,
    emptyTitle = 'Шаблони ще не додано.',
}) {
    if (items.length === 0) {
        return (
            <EmptyState title={emptyTitle}>
                <p>Перевірте параметри пошуку або скиньте фільтри, щоб побачити доступні шаблони.</p>
            </EmptyState>
        );
    }

    return (
        <ul className="template-grid">
            {items.map((item) => (
                <li key={item.id}>
                    <TemplateCard
                        item={item}
                        selected={item.id === selectedId}
                        onSelect={onSelect}
                    />
                </li>
            ))}
        </ul>
    );
}
