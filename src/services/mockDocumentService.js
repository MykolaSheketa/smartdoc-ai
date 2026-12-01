import { documents as initialDocuments } from '../data/documents.js';
import { templates as initialTemplates } from '../data/templates.js';
import { ServiceError } from './ServiceError.js';
import {
    toAutofillResult,
    toDocumentInput,
    toDocumentList,
} from './documentContract.js';
import {
    clearAllDraftsFromStorage,
    readVersionedStorage,
    writeVersionedStorage,
} from './storage.js';

const STORAGE_KEY = 'smartdoc.documents.v1';
const STORAGE_VERSION = 1;
const failures = new Set();

export function failNextMockDocumentRequest(operation) {
    failures.add(operation);
}

function pause(signal, delayMs = 500) {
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

async function before(operation, signal, delayMs = 500) {
    await pause(signal, delayMs);
    if (failures.delete(operation)) {
        throw new ServiceError(
            'Навчальна відмова сервісу документів. Повторіть дію.',
            { code: 'MOCK_FAILURE' },
        );
    }
}

function seedDefaults() {
    const defaults = initialDocuments.map((doc) => ({ ...doc }));
    writeVersionedStorage(STORAGE_KEY, STORAGE_VERSION, defaults);
    return defaults;
}

function readDocuments() {
    const result = readVersionedStorage(STORAGE_KEY, STORAGE_VERSION);
    if (result.status === 'missing') {
        return seedDefaults();
    }

    if (result.status === 'corrupted') {
        console.warn(
            `Пошкоджені дані у localStorage (${STORAGE_KEY}); виконано fallback до початкових документів.`,
        );
        return seedDefaults();
    }

    try {
        return toDocumentList(result.data);
    } catch {
        console.warn(
            `Некоректна схема даних у localStorage (${STORAGE_KEY}); виконано fallback до початкових документів.`,
        );
        return seedDefaults();
    }
}

function writeDocuments(records) {
    const saved = writeVersionedStorage(STORAGE_KEY, STORAGE_VERSION, records);
    if (!saved) {
        throw new ServiceError('Не вдалося зберегти локальні дані у localStorage.', {
            code: 'STORAGE_WRITE',
        });
    }
}

function findRecord(records, id) {
    const record = records.find((entry) => entry.id === id);
    if (!record) {
        throw new ServiceError('Документ не знайдено.', { code: 'NOT_FOUND' });
    }
    return record;
}

function buildMockAutofill(payload) {
    const template = initialTemplates.find((entry) => entry.id === payload.templateId);
    if (!template) {
        throw new ServiceError(
            'Оберіть наявний шаблон документа перед запуском ШІ-автозаповнення.',
            { code: 'VALIDATION' },
        );
    }

    const rawText = typeof payload.requisites === 'string' ? payload.requisites.trim() : '';
    const rnokppMatch = rawText.match(/\b\d{10}\b/);
    const rnokpp = rnokppMatch ? rnokppMatch[0] : '3049182754';
    const existingCounterparty =
        typeof payload.counterparty === 'string' ? payload.counterparty.trim() : '';
    const counterparty = existingCounterparty || 'Шевченко Олександр Васильович';

    if (template.id === 'tpl-001') {
        return toAutofillResult({
            title:
                payload.title?.trim() ||
                `Договір оренди квартири (${counterparty.split(' ')[0]})`,
            counterparty,
            requisites:
                rawText.length >= 20
                    ? `${rawText}\n[ШІ-витяг]: РНОКПП ${rnokpp}, строк оренди 12 місяців, орендна плата узгоджена.`
                    : `Орендодавець: ФОП Мельник О.В., РНОКПП 2948103412. Орендар: ${counterparty}, РНОКПП ${rnokpp}. Об'єкт: квартира на вул. Незалежності, 45. Строк: 12 місяців.`,
            note:
                payload.note?.trim() ||
                'Реквізити сформовано імітацією локальної vision/LLM-моделі; перевірте паспортні дані.',
        });
    }

    if (template.id === 'tpl-002') {
        return toAutofillResult({
            title:
                payload.title?.trim() ||
                `Заява на відкриття ФОП (${counterparty.split(' ')[0]})`,
            counterparty,
            requisites:
                rawText.length >= 20
                    ? `${rawText}\n[ШІ-витяг]: РНОКПП ${rnokpp}, основний КВЕД 62.01, 3 група ЄП (5%).`
                    : `Заявник: ${counterparty}, РНОКПП ${rnokpp}. Основний КВЕД: 62.01 Комп'ютерне програмування. Система оподаткування: 3 група єдиного податку (5%).`,
            note:
                payload.note?.trim() ||
                'Перевірте код КВЕД та групу оподаткування перед поданням.',
        });
    }

    return toAutofillResult({
        title:
            payload.title?.trim() ||
            `${template.title} (${counterparty.split(' ')[0]})`,
        counterparty,
        requisites:
            rawText.length >= 20
                ? `${rawText}\n[ШІ-витяг]: Довіритель ${counterparty}, РНОКПП ${rnokpp}, повноваження перевірено.`
                : `Довіритель: ${counterparty}, РНОКПП ${rnokpp}. Предмет: представництво інтересів у державних органах та банківських установах строком на 1 рік.`,
        note:
            payload.note?.trim() ||
            'Зверніть увагу на актуальний статус шаблону перед фінальним оформленням.',
    });
}

export const mockDocumentService = {
    async getAll({ signal } = {}) {
        await before('getAll', signal);
        return readDocuments();
    },

    async getById(id, { signal } = {}) {
        await before('getById', signal);
        return findRecord(readDocuments(), id);
    },

    async create(input) {
        const value = toDocumentInput(input);
        await before('create');
        const records = readDocuments();
        const record = {
            ...value,
            id: `doc-${crypto.randomUUID()}`,
            updatedAt: new Date().toISOString(),
        };
        writeDocuments([...records, record]);
        return { ...record };
    },

    async update(id, input) {
        const value = toDocumentInput(input);
        await before('update');
        const records = readDocuments();
        findRecord(records, id);
        const record = {
            ...value,
            id,
            updatedAt: new Date().toISOString(),
        };
        writeDocuments(records.map((entry) => (entry.id === id ? record : entry)));
        return { ...record };
    },

    async delete(id) {
        await before('delete');
        const records = readDocuments();
        findRecord(records, id);
        writeDocuments(records.filter((entry) => entry.id !== id));
    },

    async autofillRequisites(payload, { signal } = {}) {
        await before('autofill', signal, 650);
        return buildMockAutofill(payload);
    },

    async resetToDefaults({ signal } = {}) {
        await before('reset', signal, 350);
        clearAllDraftsFromStorage();
        return seedDefaults();
    },
};
