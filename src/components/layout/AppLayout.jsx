import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import SiteHeader from './SiteHeader.jsx';
import TemplatesProvider from '../../providers/TemplatesProvider.jsx';
import TemplateSelectionProvider from '../../providers/TemplateSelectionProvider.jsx';
import DocumentsProvider from '../../providers/DocumentsProvider.jsx';
import useTemplates from '../../hooks/useTemplates.js';

const navigationLinks = [
    { to: '/', label: 'Головна', end: true },
    { to: '/templates', label: 'Каталог шаблонів' },
    { to: '/drafts', label: 'Документи й чернетки' },
];

function AppProviders({ children }) {
    const { templates } = useTemplates();
    return (
        <TemplateSelectionProvider items={templates}>
            <DocumentsProvider>{children}</DocumentsProvider>
        </TemplateSelectionProvider>
    );
}

export default function AppLayout() {
    return (
        <>
            <a className="skip-link" href="#main-content">
                Перейти до вмісту
            </a>
            <SiteHeader title="SmartDoc AI" links={navigationLinks} />
            <main id="main-content" tabIndex={-1}>
                <TemplatesProvider>
                    <AppProviders>
                        <Suspense
                            fallback={
                                <section
                                    className="async-state-box"
                                    aria-busy="true"
                                    aria-label="Завантаження сторінки"
                                >
                                    <p role="status">Завантаження сторінки…</p>
                                </section>
                            }
                        >
                            <Outlet />
                        </Suspense>
                    </AppProviders>
                </TemplatesProvider>
            </main>
            <footer className="site-footer">
                SmartDoc AI. Навчальний проєкт: сервісний шар, localStorage та асинхронний документообіг.
            </footer>
        </>
    );
}
