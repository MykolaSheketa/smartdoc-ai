import { NavLink, Outlet } from 'react-router-dom';
import DocumentNotice from '../documents/DocumentNotice.jsx';

export default function DocumentsLayout() {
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
            <p className="local-memory-note">
                Локальні дані зберігаються в пам&apos;яті сеансу до перезавантаження сторінки.
            </p>
            <DocumentNotice />
            <Outlet />
        </>
    );
}
