import AppLayout from './components/layout/AppLayout.jsx';
import TemplateSelectionProvider from './providers/TemplateSelectionProvider.jsx';
import CatalogContainer from './pages/CatalogContainer.jsx';
import DocumentDraftContainer from './pages/DocumentDraftContainer.jsx';
import { templates } from './data/templates.js';

const navigationLinks = [
    { href: '#about', label: 'Про застосунок' },
    { href: '#catalog', label: 'Каталог шаблонів' },
    { href: '#draft-preview', label: 'Підготовка документа' },
];

export default function App() {
    return (
        <AppLayout title="SmartDoc AI" links={navigationLinks}>
            <TemplateSelectionProvider items={templates}>
                <CatalogContainer items={templates} />
                <DocumentDraftContainer />
            </TemplateSelectionProvider>
        </AppLayout>
    );
}
