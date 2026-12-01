import useDocuments from '../../hooks/useDocuments.js';
import AppButton from '../ui/AppButton.jsx';

export default function DocumentNotice() {
    const { notice, dismissNotice } = useDocuments();

    return (
        <div className="operation-notice">
            <p role="status">{notice}</p>
            {notice && (
                <AppButton variant="secondary" onClick={dismissNotice}>
                    Закрити повідомлення
                </AppButton>
            )}
        </div>
    );
}
