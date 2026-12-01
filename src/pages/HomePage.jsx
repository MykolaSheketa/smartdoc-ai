import { templates } from '../data/templates.js';
import Section from '../components/ui/Section.jsx';
import TemplateCatalogSummary from '../components/templates/TemplateCatalogSummary.jsx';
import TemplateList from '../components/templates/TemplateList.jsx';

export default function HomePage() {
    return (
        <>
            <Section id="about" title="Про застосунок">
                <p>
                    SmartDoc AI — система безпечного автозаповнення документів за допомогою
                    локального ШІ без передавання персональних даних на сторонні сервіси.
                </p>
                <p>
                    Перегляньте доступні шаблони документів нижче та ознайомтеся зі структурою
                    підготовки чернетки.
                </p>
            </Section>

            <Section id="catalog" title="Каталог шаблонів">
                <TemplateCatalogSummary total={templates.length} />
                <TemplateList items={templates} />
            </Section>
        </>
    );
}
