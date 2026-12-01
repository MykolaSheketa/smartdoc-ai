import { templates as initialTemplates } from '../data/templates.js';
import { ServiceError } from './ServiceError.js';
import { readVersionedStorage, writeVersionedStorage } from './storage.js';

const STORAGE_KEY = 'smartdoc.templates.v1';
const STORAGE_VERSION = 1;
const failures = new Set();

export function failNextMockTemplateRequest(operation) {
    failures.add(operation);
}

function pause(signal, delayMs = 350) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(new DOMException('Aborted', 'AbortError'));
            return;
        }

        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort);
            resolve();
        }, delayMs);

        function onAbort() {
            clearTimeout(timer);
            signal?.removeEventListener('abort', onAbort);
            reject(new DOMException('Aborted', 'AbortError'));
        }

        signal?.addEventListener('abort', onAbort, { once: true });
    });
}

function toTemplate(value) {
    const valid =
        value !== null &&
        typeof value === 'object' &&
        typeof value.id === 'string' &&
        value.id.length > 0 &&
        typeof value.title === 'string' &&
        typeof value.category === 'string' &&
        typeof value.available === 'boolean' &&
        typeof value.description === 'string';

    if (!valid) {
        throw new ServiceError('Пошкоджений запис шаблону.', { code: 'BAD_DATA' });
    }

    return {
        id: value.id,
        title: value.title,
        category: value.category,
        available: value.available,
        description: value.description,
    };
}

function readTemplatesFromStorage() {
    const result = readVersionedStorage(STORAGE_KEY, STORAGE_VERSION);
    if (result.status === 'missing') {
        const seeded = initialTemplates.map((item) => ({ ...item }));
        writeVersionedStorage(STORAGE_KEY, STORAGE_VERSION, seeded);
        return seeded;
    }

    if (result.status === 'corrupted' || !Array.isArray(result.data)) {
        const fallback = initialTemplates.map((item) => ({ ...item }));
        writeVersionedStorage(STORAGE_KEY, STORAGE_VERSION, fallback);
        return fallback;
    }

    try {
        return result.data.map(toTemplate);
    } catch {
        const fallback = initialTemplates.map((item) => ({ ...item }));
        writeVersionedStorage(STORAGE_KEY, STORAGE_VERSION, fallback);
        return fallback;
    }
}

export const templatesService = {
    async getAll({ signal } = {}) {
        await pause(signal);
        if (failures.delete('getAll')) {
            throw new ServiceError(
                'Не вдалося завантажити каталог шаблонів. Спробуйте ще раз.',
                { code: 'MOCK_FAILURE' },
            );
        }
        return readTemplatesFromStorage();
    },

    async getById(id, { signal } = {}) {
        await pause(signal);
        if (failures.delete('getById')) {
            throw new ServiceError(
                'Не вдалося завантажити шаблон. Спробуйте ще раз.',
                { code: 'MOCK_FAILURE' },
            );
        }
        const list = readTemplatesFromStorage();
        const found = list.find((item) => item.id === id);
        if (!found) {
            throw new ServiceError('Шаблон не знайдено.', { code: 'NOT_FOUND' });
        }
        return found;
    },
};
