import { Outlet } from 'react-router-dom';
import SiteHeader from './SiteHeader.jsx';
import TemplateSelectionProvider from '../../providers/TemplateSelectionProvider.jsx';
import DocumentsProvider from '../../providers/DocumentsProvider.jsx';

const navigationLinks = [
    { to: '/', label: 'Головна', end: true },
    { to: '/templates', label: 'Каталог шаблонів' },
    { to: '/drafts', label: 'Документи й чернетки' },
];

export default function AppLayout({ items }) {
    return (
        <>
            <a className="skip-link" href="#main-content">
                Перейти до вмісту
            </a>
            <SiteHeader title="SmartDoc AI" links={navigationLinks} />
            <main id="main-content" tabIndex={-1}>
                <TemplateSelectionProvider items={items}>
                    <DocumentsProvider items={items}>
                        <Outlet />
                    </DocumentsProvider>
                </TemplateSelectionProvider>
            </main>
            <footer className="site-footer">
                SmartDoc AI. Навчальний проєкт: каталог шаблонів і локальний документообіг.
            </footer>
        </>
    );
}
