import EmptyState from '../ui/EmptyState.jsx';
import TemplateCard from './TemplateCard.jsx';

export default function TemplateList({ items }) {
    if (items.length === 0) {
        return (
            <EmptyState title="Шаблони ще не додано.">
                <p>Після наповнення каталогу тут з&apos;являться картки шаблонів документів.</p>
            </EmptyState>
        );
    }

    return (
        <ul className="template-grid">
            {items.map((item) => (
                <li key={item.id}>
                    <TemplateCard item={item} />
                </li>
            ))}
        </ul>
    );
}
