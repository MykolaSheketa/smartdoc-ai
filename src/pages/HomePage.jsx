import { Link } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading.jsx';
import Section from '../components/ui/Section.jsx';

export default function HomePage() {
    return (
        <>
            <PageHeading title="SmartDoc AI" />
            <Section id="about" title="Призначення та безпечна обробка даних">
                <p>
                    SmartDoc AI — система інтелектуального документообігу та безпечного
                    автозаповнення шаблонів документів за допомогою локального ШІ без
                    передавання персональних даних на сторонні сервіси.
                </p>
                <p>
                    Оберіть потрібний шаблон у каталозі, перегляньте умови його застосування та
                    підготуйте чернетку документа в межах поточного сеансу браузера.
                </p>
                <div className="page-links">
                    <Link to="/templates">Перейти до каталогу шаблонів</Link>
                    <Link to="/drafts">Переглянути документи й чернетки</Link>
                    <Link to="/drafts/new">Створити новий документ</Link>
                </div>
            </Section>
        </>
    );
}
