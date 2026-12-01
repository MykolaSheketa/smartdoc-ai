export const DOCUMENT_STATUS_OPTIONS = [
    { value: 'draft', label: 'Чернетка' },
    { value: 'ready', label: 'Готово до перевірки' },
];

const VALID_STATUSES = new Set(DOCUMENT_STATUS_OPTIONS.map((option) => option.value));

export function getDocumentStatusLabel(status) {
    return (
        DOCUMENT_STATUS_OPTIONS.find((option) => option.value === status)?.label ??
        'Невідомий статус'
    );
}

export function validateDocument(input, templates) {
    const errors = {};
    const templateId = typeof input.templateId === 'string' ? input.templateId : '';
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    const counterparty =
        typeof input.counterparty === 'string' ? input.counterparty.trim() : '';
    const requisites =
        typeof input.requisites === 'string' ? input.requisites.trim() : '';
    const status = typeof input.status === 'string' ? input.status : '';
    const note = typeof input.note === 'string' ? input.note.trim() : '';

    if (!templates.some((item) => item.id === templateId)) {
        errors.templateId = 'Оберіть наявний шаблон документа з каталогу.';
    }

    if (title.length === 0) {
        errors.title = 'Укажіть назву документа.';
    } else if (title.length < 5 || title.length > 120) {
        errors.title =
            'Назва документа має містити від 5 до 120 символів без крайніх пробілів.';
    }

    if (counterparty.length === 0) {
        errors.counterparty = 'Укажіть дані замовника або контрагента.';
    } else if (counterparty.length < 3 || counterparty.length > 120) {
        errors.counterparty =
            'Дані замовника мають містити від 3 до 120 символів без крайніх пробілів.';
    }

    if (requisites.length === 0) {
        errors.requisites = 'Укажіть вхідні реквізити та текст документа.';
    } else if (requisites.length < 10 || requisites.length > 1000) {
        errors.requisites =
            'Реквізити та текст мають містити від 10 до 1000 символів без крайніх пробілів.';
    }

    if (!VALID_STATUSES.has(status)) {
        errors.status = 'Оберіть коректний статус документа.';
    } else if (
        status === 'ready' &&
        !errors.requisites &&
        requisites.length < 20
    ) {
        errors.requisites =
            'Для статусу «Готово до перевірки» реквізити мають містити щонайменше 20 символів.';
    }

    if (note.length > 300) {
        errors.note =
            'Примітка може містити не більше 300 символів без крайніх пробілів.';
    }

    if (typeof input.useAiAutofill !== 'boolean') {
        errors.useAiAutofill = 'Ознака ШІ-автозаповнення має бути логічним значенням.';
    }

    if (Object.keys(errors).length > 0) {
        return { ok: false, errors };
    }

    return {
        ok: true,
        errors: {},
        value: {
            templateId,
            title,
            counterparty,
            requisites,
            status,
            note,
            useAiAutofill: input.useAiAutofill,
        },
    };
}
