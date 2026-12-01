import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TemplatesContext } from '../context/TemplatesContext.js';
import { templatesService } from '../services/templatesService.js';
import { errorMessage } from '../services/ServiceError.js';

export default function TemplatesProvider({ children }) {
    const [templates, setTemplates] = useState([]);
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    const activeRead = useRef(null);
    const readVersion = useRef(0);

    const reload = useCallback(() => {
        activeRead.current?.abort();
        setStatus('loading');
        setError('');
        setAttempt((value) => value + 1);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        activeRead.current = controller;
        const version = ++readVersion.current;

        async function load() {
            try {
                const records = await templatesService.getAll({
                    signal: controller.signal,
                });
                if (controller.signal.aborted || version !== readVersion.current) return;
                setTemplates(records);
                setStatus('success');
            } catch (cause) {
                if (controller.signal.aborted || version !== readVersion.current) return;
                setError(errorMessage(cause));
                setStatus('error');
            }
        }

        void load();

        return () => {
            controller.abort();
            readVersion.current += 1;
        };
    }, [attempt]);

    const value = useMemo(
        () => ({
            templates,
            status,
            error,
            reload,
        }),
        [templates, status, error, reload],
    );

    return (
        <TemplatesContext.Provider value={value}>
            {children}
        </TemplatesContext.Provider>
    );
}
