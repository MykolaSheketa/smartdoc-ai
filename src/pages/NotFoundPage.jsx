import { Link } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading.jsx';

export default function NotFoundPage({
    title = '404: сторінку не знайдено',
    message = 'Перевірте адресу або поверніться на головну чи до каталогу шаблонів.',
}) {
    return (
        <section className="not-found-section">
            <PageHeading title={title} />
            <p>{message}</p>
            <div className="page-links">
                <Link to="/">На головну</Link>
                <Link to="/templates">Відкрити каталог шаблонів</Link>
            </div>
        </section>
    );
}
