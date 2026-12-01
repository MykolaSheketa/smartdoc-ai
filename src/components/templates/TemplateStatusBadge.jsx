export default function TemplateStatusBadge({ available }) {
    const label = available ? 'Доступно для заповнення' : 'Тимчасово недоступно';
    const className = available ? 'status available' : 'status';

    return <span className={className}>{label}</span>;
}
