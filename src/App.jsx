import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import DocumentsLayout from './components/layout/DocumentsLayout.jsx';
import TemplatesGate from './components/templates/TemplatesGate.jsx';
import DocumentsGate from './components/documents/DocumentsGate.jsx';

const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const CatalogContainer = lazy(() => import('./pages/CatalogContainer.jsx'));
const TemplateDetailsPage = lazy(() => import('./pages/TemplateDetailsPage.jsx'));
const DocumentsPage = lazy(() => import('./pages/DocumentsPage.jsx'));
const DraftCreatePage = lazy(() => import('./pages/DraftCreatePage.jsx'));
const DocumentDetailsPage = lazy(() => import('./pages/DocumentDetailsPage.jsx'));
const DraftEditPage = lazy(() => import('./pages/DraftEditPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

export default function App() {
    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route index element={<HomePage />} />
                <Route path="templates">
                    <Route
                        index
                        element={
                            <TemplatesGate>
                                <CatalogContainer />
                            </TemplatesGate>
                        }
                    />
                    <Route
                        path=":templateId"
                        element={
                            <TemplatesGate>
                                <TemplateDetailsPage />
                            </TemplatesGate>
                        }
                    />
                </Route>
                <Route path="drafts" element={<DocumentsLayout />}>
                    <Route index element={<DocumentsPage />} />
                    <Route path="new" element={<DraftCreatePage />} />
                    <Route path=":documentId" element={<DocumentDetailsPage />} />
                    <Route path=":documentId/edit" element={<DraftEditPage />} />
                </Route>
                <Route
                    path="editor/new"
                    element={
                        <TemplatesGate>
                            <DocumentsGate>
                                <DraftCreatePage />
                            </DocumentsGate>
                        </TemplatesGate>
                    }
                />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
