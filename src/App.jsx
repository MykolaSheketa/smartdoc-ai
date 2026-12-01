import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import DocumentsLayout from './components/layout/DocumentsLayout.jsx';
import TemplatesGate from './components/templates/TemplatesGate.jsx';
import DocumentsGate from './components/documents/DocumentsGate.jsx';
import HomePage from './pages/HomePage.jsx';
import CatalogContainer from './pages/CatalogContainer.jsx';
import TemplateDetailsPage from './pages/TemplateDetailsPage.jsx';
import DocumentsPage from './pages/DocumentsPage.jsx';
import DraftCreatePage from './pages/DraftCreatePage.jsx';
import DocumentDetailsPage from './pages/DocumentDetailsPage.jsx';
import DraftEditPage from './pages/DraftEditPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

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
