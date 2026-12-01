import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import TemplateStatusBadge from '../components/templates/TemplateStatusBadge.jsx';
import useTemplateSelection from '../hooks/useTemplateSelection.js';
import useTemplates from '../hooks/useTemplates.js';
import NotFoundPage from './NotFoundPage.jsx';

export default function TemplateDetailsPage() {
    const { templateId } = useParams();
    const navigate = useNavigate();
    const { templates } = useTemplates();
    const { selectTemplate } = useTemplateSelection();
    const item = templates.find((entry) => entry.id === templateId);

    if (!item) {
        return (
            <NotFoundPage
                title="Шаблон не знайдено"
                message="У каталозі немає шаблону з таким ідентифікатором."
            />
        );
    }

    function handlePrepareDraft() {
        selectTemplate(item.id);
        const search = new URLSearchParams({ templateId: item.id });
        navigate(`/drafts/new?${search}`);
    }

    return (
        <section className="template-details">
            <PageHeading title={item.title} />
            <p className="category">{item.category}</p>
            <p className="description">{item.description}</p>
            <p className="card-status">
                <TemplateStatusBadge available={item.available} />
            </p>
            <div className="details-actions">
                <AppButton onClick={handlePrepareDraft}>
                    Обрати й підготувати чернетку
                </AppButton>
                <Link to="/templates">До каталогу без фільтрів</Link>
            </div>
        </section>
    );
}
