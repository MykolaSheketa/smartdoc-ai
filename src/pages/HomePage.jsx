import { templates } from '../data/templates.js';
import TemplateCard from '../components/TemplateCard.jsx';

export default function HomePage() {
    return (
        <div className="home-page">
            <header className="hero-section">
                <h1>SmartDoc AI</h1>
                <p>Система безпечного автозаповнення документів за допомогою локального ШІ.</p>
            </header>

            <section className="catalog-section">
                <h2>Доступні шаблони</h2>
                {templates.length === 0 ? (
                    <p>Шаблони ще не додано.</p>
                ) : (
                    <div className="template-grid">
                        {templates.map((item) => (
                            <TemplateCard key={item.id} item={item} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}