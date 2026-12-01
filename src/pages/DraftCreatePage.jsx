import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import useTemplateSelection from '../hooks/useTemplateSelection.js';
import DocumentDraftPage from './DocumentDraftPage.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function DraftCreatePage({ items }) {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { selectedId, clearSelection } = useTemplateSelection();

    const templateId = searchParams.get('templateId') ?? location.state?.templateId ?? null;

    if (templateId === null) {
        const lastSelectionSearch = selectedId
            ? `?${new URLSearchParams({ templateId: selectedId })}`
            : null;

        return (
            <>
                <PageHeading title="Підготовка чернетки документа" />
                <EmptyState title="Спочатку оберіть шаблон документа.">
                    <p>
                        <Link to="/templates">Відкрити каталог шаблонів</Link>
                    </p>
                    {lastSelectionSearch && (
                        <p>
                            <Link to={lastSelectionSearch}>Використати останній вибір</Link>
                        </p>
                    )}
                </EmptyState>
            </>
        );
    }

    const item = items.find((entry) => entry.id === templateId);

    if (!item) {
        return (
            <NotFoundPage
                title="Шаблон для чернетки не знайдено"
                message="Шаблон із параметра templateId відсутній у локальному каталозі."
            />
        );
    }

    function handleCancel() {
        clearSelection();
        navigate('/templates', { replace: true });
    }

    return (
        <DocumentDraftPage
            key={`new-${item.id}`}
            title="Підготовка чернетки документа"
            item={item}
            onCancel={handleCancel}
            cancelLabel="Скасувати чернетку й очистити вибір"
        />
    );
}
