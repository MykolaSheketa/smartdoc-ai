import TemplateStatusBadge from './TemplateStatusBadge.jsx';

export default function TemplateCard({ item }) {
    return (
        <article className="template-card">
            <h3>{item.title}</h3>
            <p className="category">{item.category}</p>
            <p className="description">{item.description}</p>
            <p className="card-status">
                <TemplateStatusBadge available={item.available} />
            </p>
        </article>
    );
}
