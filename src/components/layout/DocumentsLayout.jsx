import { NavLink, Outlet } from 'react-router-dom';
import DocumentNotice from '../documents/DocumentNotice.jsx';
import DocumentsGate from '../documents/DocumentsGate.jsx';
import TemplatesGate from '../templates/TemplatesGate.jsx';
import { dataSourceMode } from '../../services/documentsService.js';

export default function DocumentsLayout() {
    const storageDescription =
        dataSourceMode === 'api'
            ? 'Дані синхронізуються із зовнішнім REST API через сервісний адаптер.'
            : 'Дані зберігаються у localStorage браузера (версіоноване сховище) та переживають перезавантаження сторінки.';

    return (
        <>
            <nav aria-label="Навігація розділом документів" className="sub-nav">
                <ul className="nav-list">
                    <li>
                        <NavLink
                            to="."
                            end
                            className={({ isActive }) =>
                                isActive ? 'nav-link active' : 'nav-link'
                            }
                        >
                            Список документів
                        </NavLink>
                    </li>
                    <li>
                        <NavLink
                            to="new"
                            className={({ isActive }) =>
                                isActive ? 'nav-link active' : 'nav-link'
                            }
                        >
                            Новий документ
                        </NavLink>
                    </li>
                </ul>
            </nav>
            <p className="local-memory-note">{storageDescription}</p>
            <DocumentNotice />
            <TemplatesGate>
                <DocumentsGate>
                    <Outlet />
                </DocumentsGate>
            </TemplatesGate>
        </>
    );
}
