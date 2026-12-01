import useTemplates from '../../hooks/useTemplates.js';
import AppButton from '../ui/AppButton.jsx';

export default function TemplatesGate({ children }) {
    const { status, error, reload } = useTemplates();

    if (status === 'loading') {
        return (
            <section
                className="async-state-box"
                aria-busy="true"
                aria-label="Шаблони"
            >
                <p role="status">Завантаження каталогу шаблонів…</p>
            </section>
        );
    }

    if (status === 'error') {
        return (
            <section className="async-state-box" aria-label="Помилка завантаження шаблонів">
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
