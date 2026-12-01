import Section from '../components/ui/Section.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import TemplateStatusBadge from '../components/templates/TemplateStatusBadge.jsx';
import DocumentDraftPreview from '../components/documents/DocumentDraftPreview.jsx';

export default function DocumentDraftPage({ item }) {
    return (
        <Section id="draft-preview" title="Підготовка чернетки документа">
            {item ? (
                <>
                    <p>
                        Приклад для шаблону «{item.title}»:{' '}
                        <TemplateStatusBadge available={item.available} />
                    </p>
                    <DocumentDraftPreview
                        idPrefix="draft-preview"
                        templateTitle={item.title}
                    />
                </>
            ) : (
                <EmptyState title="Немає шаблону для макета чернетки.">
                    <p>
                        <a href="#catalog">Переглянути каталог шаблонів</a>
                    </p>
                </EmptyState>
            )}
        </Section>
    );
}
