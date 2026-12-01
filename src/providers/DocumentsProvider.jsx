import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DocumentsContext } from '../context/DocumentsContext.js';
import { documentsService } from '../services/documentsService.js';
import { errorMessage } from '../services/ServiceError.js';

export default function DocumentsProvider({ children }) {
    const [documents, setDocuments] = useState([]);
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [isMutating, setIsMutating] = useState(false);
    const [attempt, setAttempt] = useState(0);

    const activeRead = useRef(null);
    const readVersion = useRef(0);
    const mutationLock = useRef(false);
    const mounted = useRef(false);

    const reload = useCallback(() => {
        if (mutationLock.current) return;
        activeRead.current?.abort();
        setStatus('loading');
        setError('');
        setAttempt((value) => value + 1);
    }, []);

    useEffect(() => {
        mounted.current = true;
        const controller = new AbortController();
        activeRead.current = controller;
        const version = ++readVersion.current;

        async function load() {
            try {
                const records = await documentsService.getAll({
                    signal: controller.signal,
                });
                if (controller.signal.aborted || version !== readVersion.current) return;
                setDocuments(records);
                setStatus('success');
            } catch (cause) {
                if (controller.signal.aborted || version !== readVersion.current) return;
                setError(errorMessage(cause));
                setStatus('error');
            }
        }

        void load();

        return () => {
            mounted.current = false;
            controller.abort();
            readVersion.current += 1;
        };
    }, [attempt]);

    const mutate = useCallback(
        async (operation, apply, message) => {
            if (mutationLock.current || status !== 'success') {
                return {
                    ok: false,
                    message: 'Дочекайтеся завершення поточної операції.',
                };
            }

            mutationLock.current = true;
            setIsMutating(true);
            setNotice('');
            activeRead.current?.abort();
            readVersion.current += 1;

            try {
                const record = await operation();
                if (mounted.current) {
                    setDocuments((previous) => apply(previous, record));
                    setNotice(message);
                }
                return { ok: true, record };
            } catch (cause) {
                return {
                    ok: false,
                    message: errorMessage(cause),
                    errors: cause.errors,
                    code: cause.code,
                };
            } finally {
                mutationLock.current = false;
                if (mounted.current) {
                    setIsMutating(false);
                }
            }
        },
        [status],
    );

    const createDocument = useCallback(
        (input) =>
            mutate(
                () => documentsService.create(input),
                (previous, record) => [
                    ...previous.filter((entry) => entry.id !== record.id),
                    record,
                ],
                'Документ створено та збережено.',
            ),
        [mutate],
    );

    const updateDocument = useCallback(
        (id, input) =>
            mutate(
                () => documentsService.update(id, input),
                (previous, record) =>
                    previous.map((entry) => (entry.id === id ? record : entry)),
                'Зміни документа збережено.',
            ),
        [mutate],
    );

    const deleteDocument = useCallback(
        (id) =>
            mutate(
                () => documentsService.delete(id),
                (previous) => previous.filter((entry) => entry.id !== id),
                'Документ видалено.',
            ),
        [mutate],
    );

    const resetDocuments = useCallback(
        () =>
            mutate(
                () => documentsService.resetToDefaults(),
                (_previous, records) => records,
                'Колекцію документів скинуто до початкових даних.',
            ),
        [mutate],
    );

    const dismissNotice = useCallback(() => {
        setNotice('');
    }, []);

    const value = useMemo(
        () => ({
            documents,
            status,
            error,
            reload,
            isMutating,
            createDocument,
            updateDocument,
            deleteDocument,
            resetDocuments,
            notice,
            dismissNotice,
        }),
        [
            documents,
            status,
            error,
            reload,
            isMutating,
            createDocument,
            updateDocument,
            deleteDocument,
            resetDocuments,
            notice,
            dismissNotice,
        ],
    );

    return (
        <DocumentsContext.Provider value={value}>
            {children}
        </DocumentsContext.Provider>
    );
}
