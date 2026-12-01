import AppLayout from './components/layout/AppLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import DocumentDraftPage from './pages/DocumentDraftPage.jsx';
import { templates } from './data/templates.js';

const navigationLinks = [
    { href: '#about', label: 'Про застосунок' },
    { href: '#catalog', label: 'Каталог шаблонів' },
    { href: '#draft-preview', label: 'Підготовка документа' },
];

export default function App() {
    const exampleTemplate = templates[0];

    return (
        <AppLayout title="SmartDoc AI" links={navigationLinks}>
            <HomePage />
            <DocumentDraftPage item={exampleTemplate} />
        </AppLayout>
    );
}
