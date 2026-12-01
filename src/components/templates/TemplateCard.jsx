import { useState } from 'react';
import { Link } from 'react-router-dom';
import TemplateStatusBadge from './TemplateStatusBadge.jsx';
import AppButton from '../ui/AppButton.jsx';

export default function TemplateCard({ item, selected, onSelect }) {
    const [detailsOpen, setDetailsOpen] = useState(false);
    const descriptionId = `template-${item.id}-description`;

    return (
        <article className={`template-card${selected ? ' template-card-selected' : ''}`}>
            <h3>
                <Link to={`/templates/${encodeURIComponent(item.id)}`}>
                    {item.title}
                </Link>
            </h3>
            <p className="category">{item.category}</p>
            <p className="card-status">
                <TemplateStatusBadge available={item.available} />
            </p>
            <div className="card-actions">
                <AppButton
                    variant="secondary"
                    aria-expanded={detailsOpen}
                    aria-controls={descriptionId}
                    onClick={() => setDetailsOpen((previous) => !previous)}
                >
                    {detailsOpen ? 'Згорнути опис' : 'Показати опис'}
                </AppButton>
                <AppButton
                    aria-pressed={selected}
                    onClick={() => onSelect(item.id)}
                >
                    Вибрати «{item.title}»
                </AppButton>
            </div>
            <p id={descriptionId} className="description" hidden={!detailsOpen}>
                {item.description}
            </p>
            {selected && <p className="selection-note">Обрано для чернетки.</p>}
        </article>
    );
}
