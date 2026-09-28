export default function TemplateCard({ item }) {
    const status = item.available ? 'Доступно для заповнення' : 'Тимчасово недоступно';
    const statusClass = item.available ? 'status available' : 'status';

    return (
        <article className="template-card">
            <h3>{item.title}</h3>
            <p className="category">{item.category}</p>
            <p className="description">{item.description}</p>
            <p className={statusClass}>{status}</p>
        </article>
    );
}