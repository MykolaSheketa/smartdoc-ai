import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import CatalogContainer from './pages/CatalogContainer.jsx';
import TemplateDetailsPage from './pages/TemplateDetailsPage.jsx';
import DraftCreatePage from './pages/DraftCreatePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { templates } from './data/templates.js';

export default function App() {
    return (
        <Routes>
            <Route element={<AppLayout items={templates} />}>
                <Route index element={<HomePage />} />
                <Route path="templates">
                    <Route index element={<CatalogContainer items={templates} />} />
                    <Route
                        path=":templateId"
                        element={<TemplateDetailsPage items={templates} />}
                    />
                </Route>
                <Route
                    path="editor/new"
                    element={<DraftCreatePage items={templates} />}
                />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
