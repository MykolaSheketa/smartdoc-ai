import { templates as initialTemplates } from '../data/templates.js';
import { validateDocument } from '../domain/documentValidation.js';
import { ServiceError } from './ServiceError.js';

export function toDocumentInput(input, templates = initialTemplates) {
    const result = validateDocument(input, templates);
    if (!result.ok) {
        throw new ServiceError('Перевірте поля документа.', {
            code: 'VALIDATION',
            errors: result.errors,
        });
    }
    return result.value;
}

export function toDocument(value) {
    const valid =
        value !== null &&
        typeof value === 'object' &&
        typeof value.id === 'string' &&
        value.id.length > 0 &&
        typeof value.templateId === 'string' &&
        typeof value.title === 'string' &&
        typeof value.counterparty === 'string' &&
        typeof value.requisites === 'string' &&
        (value.status === 'draft' || value.status === 'ready') &&
        typeof value.useAiAutofill === 'boolean' &&
        (value.note === undefined || typeof value.note === 'string') &&
        typeof value.updatedAt === 'string';

    if (!valid) {
        throw new ServiceError('Джерело повернуло некоректний запис документа.', {
            code: 'BAD_DATA',
        });
    }

    return {
        id: value.id,
        templateId: value.templateId,
        title: value.title,
        counterparty: value.counterparty,
        requisites: value.requisites,
        status: value.status,
        useAiAutofill: value.useAiAutofill,
        note: value.note ?? '',
        updatedAt: value.updatedAt,
    };
}

export function toDocumentList(value) {
    if (!Array.isArray(value)) {
        throw new ServiceError('Джерело повернуло некоректний список документів.', {
            code: 'BAD_DATA',
        });
    }

    const records = value.map(toDocument);
    if (new Set(records.map((record) => record.id)).size !== records.length) {
        throw new ServiceError('Джерело повернуло повторні ідентифікатори документів.', {
            code: 'BAD_DATA',
        });
    }

    return records;
}

export function toAutofillResult(value) {
    const valid =
        value !== null &&
        typeof value === 'object' &&
        typeof value.title === 'string' &&
        typeof value.counterparty === 'string' &&
        typeof value.requisites === 'string' &&
        (value.note === undefined || typeof value.note === 'string');

    if (!valid) {
        throw new ServiceError('Сервіс автозаповнення повернув некоректні дані.', {
            code: 'BAD_DATA',
        });
    }

    return {
        title: value.title,
        counterparty: value.counterparty,
        requisites: value.requisites,
        note: value.note ?? '',
    };
}
