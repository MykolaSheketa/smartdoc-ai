import useDocuments from '../../hooks/useDocuments.js';
import AppButton from '../ui/AppButton.jsx';

export default function DocumentsGate({ children }) {
    const { status, error, reload } = useDocuments();

    if (status === 'loading') {
        return (
            <section
                className="async-state-box"
                aria-busy="true"
                aria-label="Документи"
            >
                <p role="status">Завантаження документів…</p>
            </section>
        );
    }

    if (status === 'error') {
        return (
            <section className="async-state-box" aria-label="Помилка завантаження">
                <p role="alert" className="field-error">
                    {error}
                </p>
                <div className="form-actions">
                    <AppButton onClick={() => void reload()}>
                        Спробувати ще раз
                    </AppButton>
                </div>
            </section>
        );
    }

    return children;
}
